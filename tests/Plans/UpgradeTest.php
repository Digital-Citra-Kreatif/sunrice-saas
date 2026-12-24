<?php

declare(strict_types=1);

use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Sunrice\Admin\Settings\SettingsStore;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Limits\ReconcileOwners;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\User;

/*
 * An app with customers on 0.1 that installs this version and migrates. In a
 * database of its own, in memory: MySQL ends the transaction of the test when
 * a table is made.
 */
beforeEach(function () {
    [$this->made, $this->usual] = [self::$migrations, DB::getDefaultConnection()];
    config(['database.connections.old' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '', 'foreign_key_constraints' => true]]);
    DB::setDefaultConnection('old');
    $files = array_merge(...array_map(fn (string $path): array => glob("{$path}/*.php"), app('migrator')->paths()));
    $this->artisan('migrate', ['--realpath' => true, '--path' => array_values(array_filter($files, fn (string $file): bool => ! str_contains($file, 'saas_products') && ! str_contains($file, 'paused_at')))])->assertSuccessful();
    expect(Schema::hasTable('saas_products'))->toBeFalse();
});

afterEach(function () {
    self::$migrations = $this->made;
    DB::setDefaultConnection($this->usual);
    DB::purge('old');
});

/** Customers as 0.1 has them: name => the limit for sites, where it comes from, how many sites, and how many of those are in use. */
const CUSTOMERS = [
    'Default' => [2, null, 1, 1],
    'Over the default' => [2, null, 4, 2],
    'More' => [5, ['value' => 5], 4, 4],
    'Less' => [1, ['value' => 1], 3, 1],
    'None' => [0, ['value' => 0], 2, 0],
    'Unlimited' => [null, ['value' => null], 6, 6],
    'Until next year' => [4, ['value' => 4, 'expires_at' => '2028-01-01 00:00:00'], 4, 4],
    'Until last year' => [2, ['value' => 9, 'expires_at' => '2026-01-01 00:00:00'], 3, 2],
];

it('leaves everybody what they had', function () {
    $this->travelTo('2027-03-01 12:00');
    settings(['freeLimits' => ['workspaces' => 1, 'sites' => 2], 'freeFeatures' => []]);
    foreach (CUSTOMERS as $name => [, $override, $sites, $inUse]) {
        $id = user($name)->id;
        $workspace = DB::table('saas_workspaces')->insertGetId(['owner_id' => $id, 'name' => $name, 'slug' => "w{$id}", 'created_at' => now(), 'updated_at' => now()]);
        foreach (range(1, $sites) as $i) {
            DB::table('sites')->insert(['name' => "Site {$i}", 'workspace_id' => $workspace, 'inactive_reason' => $i > $inUse ? 'limit' : null, 'created_at' => now()]);
        }
        $override === null || DB::table('saas_overrides')->insert(['user_id' => $id, 'key' => 'sites', 'reason' => 'Before', ...$override]);
    }
    DB::table('saas_overrides')->insert(['user_id' => User::query()->firstWhere('name', 'More')->id, 'key' => 'custom_domain', 'value' => 1, 'reason' => 'Before']);
    $rows = fn (): array => array_map(fn (string $table): array => DB::table($table)->orderBy('id')->get()->map(fn (object $row): array => array_diff_key((array) $row, ['paused_at' => 1]))->all(), ['users', 'saas_workspaces', 'saas_members', 'saas_overrides', 'sites', 'sunrice_settings']);
    $before = $rows();
    expect(Readiness::missing())->toBe(['saas_products', 'saas_subscriptions', 'saas_overrides.paused_at']);

    // The code is there before the tables are. Asked by hand: SQLite takes a name it doesn't know for a text.
    $asked = [];
    DB::listen(function (QueryExecuted $query) use (&$asked): void {
        $asked[] = $query->sql;
    });
    $assertAll = function (): void {
        foreach (CUSTOMERS as $name => [$limit]) {
            $plan = Saas::for(User::query()->firstWhere('name', $name));
            expect([$plan->limit('sites'), $plan->limit('workspaces'), $plan->allows('custom_domain')])->toBe([$limit, 1, $name === 'More'], $name);
        }
    };
    $assertAll();
    $place = fn (string $name): Workspace => Workspace::query()->firstWhere('name', $name);
    DB::beginTransaction();
    expect(site('One more', $place('More'))->refresh()->isActive())->toBeTrue()
        ->and(fn () => site('One too many', $place('Until last year')))->toThrow(LimitReached::class);
    DB::rollBack();
    $new = array_filter($asked, fn (string $sql): bool => preg_match('/from "saas_(products|subscriptions)"|"paused_at"/', $sql) === 1);
    $looked = array_filter($asked, fn (string $sql): bool => str_contains($sql, 'pragma_table'));
    expect($new)->toBe([])->and($looked)->toHaveCount(1)->and($rows())->toBe($before);

    $this->artisan('migrate')->assertSuccessful();
    app(SettingsStore::class)->forget();
    app()->forgetScopedInstances(); // as a worker does before its next job

    $assertAll();
    $more = User::query()->firstWhere('name', 'Default');
    plan($more, ['sites' => 8]);
    expect(Saas::for($more)->limit('sites'))->toBe(8);
    DB::table('saas_subscriptions')->delete();
    DB::table('saas_products')->delete();
    expect(Readiness::isReady())->toBeTrue()->and($rows())->toBe($before);

    ReconcileOwners::dispatch(); // as after the next change of the settings
    expect($rows())->toBe($before)
        ->and(DB::table('saas_products')->count() + DB::table('saas_subscriptions')->count())->toBe(0)
        ->and(DB::table('saas_overrides')->whereNotNull('paused_at')->count())->toBe(0);
});
