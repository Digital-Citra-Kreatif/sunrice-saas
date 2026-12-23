<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Permission;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Staff\StaffChanges;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->person = fn (string $name): User => user($name, ['email' => "{$name}@race.example.com"]);
    $this->olga = ($this->person)('olga');
    override($this->olga, 'sites', 100);
    override($this->olga, 'workspaces', 3);
    $this->bakery = workspaces()->create($this->olga, 'Race bakery');
    $this->rina = staff('Rina', 'saas.customers.overrides', 'saas.workspaces.update', 'saas.workspaces.transfer');
    $this->rina->forceFill(['email' => 'rina@race.example.com'])->save();
    $this->actingAs($this->rina); // whom the log names
    $this->create = fn ($workspace, string $name) => fn () => DB::transaction(fn () => Site::query()->create(['name' => $name, 'workspace_id' => $workspace->id]));
});

afterEach(function () {
    if (isset($this->rina)) {
        DB::table('sunrice_activity')->where('user_id', $this->rina->id)->delete();
    }
});

it('makes the changes of ten colleagues one after the other, each from what the one before left', function () {
    $results = $this->race('users', $this->olga->id, array_map(fn (int $value) => fn () => app(StaffChanges::class)->override($this->rina, $this->olga, [
        'key' => 'sites', 'to' => 'number', 'value' => $value, 'until' => null, 'reason' => 'A race',
    ]), range(1, 10)));

    $lines = DB::table('sunrice_activity')->where('user_id', $this->rina->id)->orderBy('id')->pluck('properties')->map(fn (string $line): array => json_decode($line, true)['values']['sites'])->values();
    expect(array_count_values($results))->toBe(['ok' => 10])
        ->and($lines->pluck('from')->slice(1)->values()->all())->toBe($lines->pluck('to')->slice(0, -1)->values()->all())
        ->and($lines->last()['to'])->toBe(Saas::for($this->olga)->limit('sites').' without an end')
        ->and(DB::table('saas_overrides')->where('user_id', $this->olga->id)->where('key', 'sites')->count())->toBe(1);
});

it('takes no more out of use than was shown, though the customer adds more at that moment', function () {
    ($this->create)($this->bakery, 'First')();

    $results = $this->race('users', $this->olga->id, [
        ...array_map(fn (int $i) => ($this->create)($this->bakery, "S{$i}"), range(1, 10)),
        fn () => app(StaffChanges::class)->override($this->rina, $this->olga, ['key' => 'sites', 'to' => 'number', 'value' => 1, 'until' => null, 'reason' => 'A race', 'confirmed' => []]),
    ]);

    // Either it was first and nobody could add more, or it was refused.
    expect(DB::table('sites')->where('workspace_id', $this->bakery->id)->whereNotNull('inactive_reason')->count())->toBe(0)
        ->and(array_diff($results, ['ok', LimitReached::class, ValidationException::class]))->toBe([]);
});

it('takes no more from a new owner than was shown, though they add something while the workspace is handed to them', function () {
    ($this->create)($this->bakery, 'Bread')();
    $adi = ($this->person)('adi');
    override($adi, 'sites', 2);
    override($adi, 'workspaces', 3);
    $his = workspaces()->create($adi, 'Race his');
    ($this->create)($his, 'First')();
    $changes = app(StaffChanges::class);
    expect($changes->transferImpact($this->rina, $this->bakery, ['email' => $adi->email]))->toBe([]);

    // The transfer waits for the owner until now, who is locked. Meanwhile the other one fills their last place.
    $results = $this->race('users', $this->olga->id, [
        fn () => $changes->transfer($this->rina, $this->bakery, ['email' => $adi->email, 'reason' => 'A race', 'confirmed' => []]),
        function () use ($his): void {
            usleep(50_000);
            DB::table('sites')->insert(['name' => 'Second', 'workspace_id' => $his->id]);
        },
    ]);

    // Refused, or done before the other could write. In both, nobody lost what they were not told about.
    expect($results[0])->toBeIn(['ok', ValidationException::class])->and($results[1])->toBe('ok')
        ->and(DB::table('saas_workspaces')->where('id', $this->bakery->id)->value('owner_id'))->toBe($results[0] === 'ok' ? $adi->id : $this->olga->id)
        ->and(DB::table('sites')->whereIn('workspace_id', [$this->bakery->id, $his->id])->whereNotNull('inactive_reason')->count())->toBe(0);
});

it('saves the Access settings of one of ten colleagues who save the same page at once', function () {
    config(['cache.default' => 'file', 'cache.stores.file.path' => $path = sys_get_temp_dir().'/saas-race-'.Str::random(8)]);
    $stored = DB::table('sunrice_settings')->where('key', AccessSettings::key());
    $before = $stored->clone()->first();
    $this->rina->givePermissionTo(Permission::findOrCreate('saas.settings.access'));

    try {
        $results = $this->race('users', $this->olga->id, array_map(fn (int $value) => fn () => app(StaffChanges::class)->access($this->rina, accessForm([
            'limits' => ['workspaces' => ['value' => 100], 'sites' => ['value' => 100 + $value]],
        ])), range(1, 10)));

        expect(array_count_values($results))->toEqual(['ok' => 1, ValidationException::class => 9])
            ->and(DB::table('sunrice_activity')->where('user_id', $this->rina->id)->count())->toBe(1);
    } finally {
        $before === null ? $stored->delete() : $stored->update(['values' => $before->values]);
        File::deleteDirectory($path);
    }
});

it('stays off when staff switch it off while the customer switches it on', function () {
    ($this->create)($this->bakery, 'Bread')();
    $bread = Site::query()->where('workspace_id', $this->bakery->id)->sole();
    inactive($bread, 'choice');

    $results = $this->race('users', $this->olga->id, [
        fn () => app(StaffChanges::class)->switch($this->rina, $bread, false, ['reason' => 'A race']),
        ...array_fill(0, 5, fn () => DB::transaction(fn () => app(Activation::class)->switchOn($this->olga, Site::query()->findOrFail($bread->id)))),
    ]);

    expect($results[0])->toBe('ok')->and($bread->refresh()->inactive_reason)->toBe('staff')
        ->and(array_diff($results, ['ok', AuthorizationException::class, ValidationException::class]))->toBe([]);
});
