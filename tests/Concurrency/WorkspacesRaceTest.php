<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Workbench\App\Models\Site;

beforeEach(function () {
    $this->person = fn (string $name) => user($name, ['email' => $name.'@race.example.com']);
    $this->olga = ($this->person)('olga');
    $this->mira = ($this->person)('mira');
    $this->bakery = workspaces()->create($this->olga, 'Race bakery');
});

it('accepts an invitation once, though it is sent four times', function () {
    $token = workspaces()->invite($this->olga, $this->bakery, $this->mira->email)->plainToken;

    $results = $this->race('saas_workspaces', $this->bakery->id, array_fill(0, 4, fn () => workspaces()->accept($this->mira, $token)));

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

it('keeps one owner when the workspace is taken over while it is offered to someone else', function () {
    $adi = ($this->person)('adi');
    [$first, $second] = [admit($this->mira, $this->bakery), admit($adi, $this->bakery)];
    workspaces()->offer($this->olga, $this->bakery, $first);

    $results = $this->race('saas_workspaces', $this->bakery->id, [
        fn () => workspaces()->takeOver($this->mira, $this->bakery),
        fn () => workspaces()->offer($this->olga, $this->bakery, $second),
    ]);

    expect($results)->toBeIn([['ok', AuthorizationException::class], [ModelNotFoundException::class, 'ok']])
        ->and($this->bakery->refresh()->owner_id)->toBe($results[0] === 'ok' ? $this->mira->id : $this->olga->id)
        ->and($this->bakery->members()->where('user_id', $this->bakery->owner_id)->count())->toBe(0)
        ->and($this->bakery->members()->count())->toBe(2);
});

it('leaves no invitation of an admin who is removed at the same moment', function () {
    $row = admit($this->mira, $this->bakery, Role::Admin);

    $results = $this->race('saas_workspaces', $this->bakery->id, [
        fn () => workspaces()->remove($this->olga, $this->bakery, $row),
        fn () => workspaces()->invite($this->mira, $this->bakery, 'friend@race.example.com'),
    ]);

    expect($results[0])->toBe('ok')
        ->and($this->bakery->roleOf($this->mira))->toBeNull()
        ->and($results[1])->toBeIn(['ok', ModelNotFoundException::class])
        // What they sent just before goes with them.
        ->and($this->bakery->members()->count())->toBe(0);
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

it('has fifty open invitations at most, though more are sent at once', function () {
    DB::table('saas_members')->insert(array_map(fn (int $i): array => ['workspace_id' => $this->bakery->id, 'email' => "open{$i}@race.example.com", 'role' => 'member', 'invited_by' => $this->olga->id, 'created_at' => now()], range(1, Workspaces::OPEN_INVITATIONS - 1)));

    $results = $this->race('saas_workspaces', $this->bakery->id, array_map(fn (int $i) => fn () => workspaces()->invite($this->olga, $this->bakery, "new{$i}@race.example.com"), range(1, 4)));

    expect(array_count_values($results))->toEqual(['ok' => 1, ValidationException::class => 3])
        ->and($this->bakery->members()->whereNull('user_id')->count())->toBe(Workspaces::OPEN_INVITATIONS);
});

it('either hands the workspace over or lets the member go, never both', function (Closure $go) {
    override($this->olga, 'workspaces', 9);
    override($this->mira, 'workspaces', 9);
    foreach (range(1, 4) as $round) {
        $bakery = workspaces()->create($this->olga, "Race bakery {$round}");
        $row = admit($this->mira, $bakery);
        workspaces()->offer($this->olga, $bakery, $row);

        $requests = [fn () => workspaces()->takeOver($this->mira, $bakery), fn () => $go->call($this, $bakery, $row)];
        [$taken, $gone] = $this->race('saas_workspaces', $bakery->id, $requests);

        // Exactly one owner, who isn't a member too, and the other in the place that belongs to it.
        expect([$taken === 'ok', $gone === 'ok'])->toBeIn([[true, false], [false, true]])
            ->and($bakery->refresh()->owner_id)->toBe($taken === 'ok' ? $this->mira->id : $this->olga->id)
            ->and($bakery->members()->where('user_id', $bakery->owner_id)->exists())->toBeFalse()
            ->and($bakery->roleOf($taken === 'ok' ? $this->olga : $this->mira))->toBe($taken === 'ok' ? Role::Admin : null);
    }
})->with([
    'they leave' => [fn ($bakery) => workspaces()->leave($this->mira, $bakery)],
    'they are removed' => [fn ($bakery, $row) => workspaces()->remove($this->olga, $bakery, $row)],
]);

it('takes a workspace over once, and not when the offer is withdrawn first', function () {
    override($this->mira, 'workspaces', 5);
    $row = admit($this->mira, $this->bakery);
    workspaces()->offer($this->olga, $this->bakery, $row);
    $take = fn () => workspaces()->takeOver($this->mira, $this->bakery);

    $results = $this->race('saas_workspaces', $this->bakery->id, [$take, $take, fn () => workspaces()->withdrawOffer($this->olga, $this->bakery)]);

    $taken = count(array_filter(array_slice($results, 0, 2), fn (string $result): bool => $result === 'ok'));
    expect($taken)->toBe($results[2] === 'ok' ? 0 : 1)
        ->and($this->bakery->refresh()->owner_id)->toBe($taken === 1 ? $this->mira->id : $this->olga->id);
});
