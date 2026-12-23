<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;

beforeEach(function () {
    $this->person = fn (string $name) => user($name, ['email' => $name.'@race.example.com']);
    $this->olga = ($this->person)('olga');
    $this->mira = ($this->person)('mira');
    $this->bakery = workspaces()->create($this->olga, 'Race bakery');
});

it('accepts an invitation once, though it is sent four times', function () {
    $id = workspaces()->invite($this->olga, $this->bakery, $this->mira->email)->id;

    $results = $this->race('saas_workspaces', $this->bakery->id, array_fill(0, 4, fn () => workspaces()->accept($this->mira, $id)));

    expect(array_count_values($results))->toEqual(['ok' => 1, ModelNotFoundException::class => 3])
        ->and($this->bakery->members()->where('user_id', $this->mira->id)->count())->toBe(1);
});

it('keeps one invitation for an address that four people invite', function () {
    $people = [$this->olga, $this->mira, ($this->person)('adi'), ($this->person)('budi')];
    foreach (array_slice($people, 1) as $admin) {
        admit($admin, $this->bakery, Role::Admin);
    }

    $results = $this->race('saas_workspaces', $this->bakery->id, array_map(fn ($who) => fn () => workspaces()->invite($who, $this->bakery, 'New@race.example.com'), $people));

    expect($results)->toBe(['ok', 'ok', 'ok', 'ok'])->and($this->bakery->members()->whereNull('user_id')->count())->toBe(1);
});

it('keeps one owner when the workspace is handed to two people', function () {
    $adi = ($this->person)('adi');
    [$first, $second] = [admit($this->mira, $this->bakery), admit($adi, $this->bakery)];

    $results = $this->race('saas_workspaces', $this->bakery->id, [
        fn () => workspaces()->transfer($this->olga, $this->bakery, $first),
        fn () => workspaces()->transfer($this->olga, $this->bakery, $second),
    ]);

    expect(array_count_values($results))->toEqual(['ok' => 1, AuthorizationException::class => 1])
        ->and($this->bakery->refresh()->members()->where('user_id', $this->bakery->owner_id)->count())->toBe(0)
        ->and($this->bakery->members()->count())->toBe(2)
        ->and($this->bakery->roleOf($this->olga))->toBe(Role::Admin);
});

it('stops an admin who is removed at the same moment, or lets them finish first', function () {
    $row = admit($this->mira, $this->bakery, Role::Admin);

    $results = $this->race('saas_workspaces', $this->bakery->id, [
        fn () => workspaces()->remove($this->olga, $this->bakery, $row),
        fn () => workspaces()->invite($this->mira, $this->bakery, 'friend@race.example.com'),
    ]);

    expect($results[0])->toBe('ok')
        ->and($this->bakery->roleOf($this->mira))->toBeNull()
        ->and($this->bakery->members()->count())->toBe($results[1] === 'ok' ? 1 : 0)
        ->and($results[1])->toBeIn(['ok', ModelNotFoundException::class]);
});

it('gives simultaneous workspaces of one name different addresses', function () {
    override($this->olga, 'workspaces', 5);
    $results = $this->race('users', $this->olga->id, array_fill(0, 4, fn () => workspaces()->create($this->olga, 'Same race')));

    expect($results)->toBe(['ok', 'ok', 'ok', 'ok'])
        ->and(Workspace::query()->where('name', 'Same race')->distinct()->count('slug'))->toBe(4);
});

it('decides on what is true now, inside a transaction that read before the change', function (Closure $change, Closure $who) {
    $row = admit($this->mira, $this->bakery, Role::Admin);

    DB::transaction(function () use ($change, $who, $row): void {
        // From this read on, MySQL shows the transaction the same state.
        expect($this->bakery->roleOf($who->call($this)))->not->toBeNull();
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        $change->call($this, DB::connection('second'), $row);

        expect(fn () => workspaces()->invite($who->call($this), $this->bakery, 'friend@race.example.com'))->toThrow(ModelNotFoundException::class);
    });
})->with([
    'an admin removed' => [fn ($db, $row) => $db->table('saas_members')->where('id', $row)->delete(), fn () => $this->mira],
    'an owner replaced' => [function ($db, $row) {
        $db->table('saas_members')->where('id', $row)->delete();
        $db->table('saas_workspaces')->where('id', $this->bakery->id)->update(['owner_id' => $this->mira->id]);
    }, fn () => $this->olga],
    'an address no longer verified' => [fn ($db) => $db->table('users')->where('id', $this->mira->id)->update(['email_verified_at' => null]), fn () => $this->mira],
]);

it('lets nobody add something with a role that ends while they do', function (Closure $change, int $status) {
    override($this->olga, 'sites', null);
    $row = admit($this->mira, $this->bakery, Role::Admin);
    Site::saving(function () use ($change, $row): void {
        // MySQL shows the request what was true at its first read, and this is after it.
        expect($this->bakery->roleOf($this->mira))->toBe(Role::Admin);
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        $change(DB::connection('second')->table('saas_members')->where('id', $row));
    });

    $this->actingAs($this->mira, 'account')->post('/app/sites', ['name' => 'Late'])->assertStatus($status);
    expect(DB::table('sites')->where('workspace_id', $this->bakery->id)->count())->toBe(0);
})->with([
    'removed' => [fn ($row) => $row->delete(), 404],
    'lowered' => [fn ($row) => $row->update(['role' => 'member']), 403],
]);

it('never deletes a workspace that somebody adds something to at the same moment', function () {
    override($this->olga, 'sites', null);
    override($this->olga, 'workspaces', 2);
    foreach (range(1, 4) as $round) {
        $bakery = workspaces()->create($this->olga, "Race bakery {$round}");
        $add = fn () => DB::transaction(fn () => site('New', $bakery));
        $results = $this->race('users', $this->olga->id, [$add, fn () => workspaces()->delete($this->olga, $bakery), $add]);

        $left = DB::table('sites')->where('workspace_id', $bakery->id)->count();
        expect($left)->toBe(count(array_filter([$results[0], $results[2]], fn (string $result): bool => $result === 'ok')))
            ->and(Workspace::query()->whereKey($bakery->id)->exists())->toBe($left > 0)
            ->and($results[1])->toBe($left > 0 ? ValidationException::class : 'ok');
        DB::table('sites')->where('workspace_id', $bakery->id)->delete();
        Workspace::query()->whereKey($bakery->id)->delete();
    }
});
