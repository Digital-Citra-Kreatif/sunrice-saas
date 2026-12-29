<?php

declare(strict_types=1);

use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route as Routes;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Role;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;
use Workbench\App\Models\User;

/** What staff, visitors and the server can notice of the running app. */
function appearance(User $superAdmin): array
{
    $panel = app(Panel::class);

    return [
        'routes' => array_map(fn (Route $route): array => [
            $route->methods(), $route->uri(), $route->getName(), $route->getActionName(), $route->gatherMiddleware(), $route->defaults, $route->wheres,
        ], Routes::getRoutes()->getRoutes()),
        'permissions' => array_keys($panel->getPermissions()),
        'navigation' => $panel->navigationFor($superAdmin),
        'settings' => $panel->settingsNavigation($superAdmin),
        'schedule' => array_map(fn (Event $event): array => [$event->expression, $event->command, $event->description], app(Schedule::class)->events()),
        'commands' => array_keys(Artisan::all()),
        'migrations' => app('migrator')->paths(),
    ];
}

/** Every permission, role and grant as the database has them, ids included. */
function grants(): array
{
    return array_map(
        fn (string $table): array => DB::table($table)->get()->map(fn (object $row): array => (array) $row)->all(),
        ['permissions' => 'permissions', 'roles' => 'roles', 'given' => 'role_has_permissions', 'held' => 'model_has_roles'],
    );
}

function superAdmin(): User
{
    return user('Sari')->assignRole('super-admin');
}

it('changes nothing in an app in single tenant', function () {
    $sari = superAdmin();

    $this->deploy(installed: false);
    $without = appearance($sari);

    $this->deploy(multiTenant: false);

    $with = appearance($sari);

    // The nine empty tables, the two shared notification tables, and the commands, are the only difference.
    expect(array_values(array_diff($with['migrations'], $without['migrations'])))->toHaveCount(2)
        ->and(DB::table('sn_rules')->count())->toBe(0)
        ->and(DB::table('sn_deliveries')->count())->toBe(0)
        ->and(array_values(array_filter(Schema::getTableListing(Schema::getCurrentSchemaListing(), schemaQualified: false), fn (string $table): bool => str_starts_with($table, 'saas_'))))->toEqualCanonicalizing(['saas_invoice_details', 'saas_invoices', 'saas_members', 'saas_overrides', 'saas_payments', 'saas_products', 'saas_sequences', 'saas_subscriptions', 'saas_workspaces'])
        ->and(array_sum(array_map(fn (string $table): int => DB::table($table)->count(), ['saas_invoice_details', 'saas_invoices', 'saas_members', 'saas_overrides', 'saas_payments', 'saas_products', 'saas_sequences', 'saas_subscriptions', 'saas_workspaces'])))->toBe(0);
    expect(array_values(array_diff($with['commands'], $without['commands'])))->toBe(['saas:on', 'saas:off', 'saas:tick', 'saas:midtrans']);
    unset($with['migrations'], $without['migrations'], $with['commands'], $without['commands']);

    expect($without['routes'])->not->toBeEmpty()
        ->and($without['permissions'])->not->toBeEmpty()
        ->and($without['navigation'])->not->toBeEmpty()
        ->and($without['schedule'])->not->toBeEmpty()
        ->and($with)->toBe($without);
});

it('adds the staff permissions in multi-tenant only', function () {
    expect(app(Panel::class)->hasPlugin('saas'))->toBeFalse();

    $this->deploy(multiTenant: true);

    expect(app(Panel::class)->hasPlugin('saas'))->toBeTrue()
        ->and(app(Panel::class)->getPermissions())->toHaveKey('saas.workspaces.view');
});

it('keeps permissions and the roles that hold them when the mode goes off and on', function () {
    $this->deploy(multiTenant: true);
    $this->artisan('migrate')->assertSuccessful(); // every deploy migrates, and Sunrice Admin then syncs the permissions
    superAdmin();
    Role::create(['name' => 'support'])->givePermissionTo('saas.workspaces.view');
    user('Ana')->assignRole('support');
    $before = grants();

    foreach ([false, true, false, true] as $multiTenant) {
        $this->deploy($multiTenant);
        $this->artisan('migrate')->assertSuccessful();

        expect(grants())->toBe($before);
    }

    expect(User::query()->firstWhere('email', 'ana@example.com')->can('saas.workspaces.view'))->toBeTrue();
});

it('keeps them when staff edit the role in single tenant', function () {
    $this->deploy(multiTenant: true);
    $this->artisan('migrate')->assertSuccessful();
    $role = Role::create(['name' => 'support'])->givePermissionTo('saas.workspaces.view');

    $this->deploy(multiTenant: false);
    $this->actingAs(superAdmin())
        ->put("/admin/roles/{$role->id}", ['name' => 'helpdesk', 'permissions' => ['sunrice.access']])
        ->assertSessionHasNoErrors();

    $role = Role::query()->findOrFail($role->id);
    expect($role->name)->toBe('helpdesk')
        ->and($role->permissions->pluck('name')->sort()->values()->all())->toBe(['saas.workspaces.view', 'sunrice.access']);
});

it('is multi-tenant only on a clear yes', function (mixed $value, bool $multiTenant) {
    config(['sunrice-saas.multi_tenant' => $value]);

    expect(Saas::multiTenant())->toBe($multiTenant);
})->with([
    [true, true], ['true', true], ['1', true], [1, true], ['on', true], ['yes', true],
    [false, false], ['false', false], ['0', false], ['off', false], ['no', false], ['', false], [null, false], ['maybe', false], [[], false],
]);

it('takes the mode from the environment, single tenant when it is not there', function () {
    $mode = fn (): mixed => (require __DIR__.'/../../config/sunrice-saas.php')['multi_tenant'];
    expect($mode())->toBeFalse();

    $_SERVER['SUNRICE_MULTI_TENANT'] = 'true';
    try {
        expect($mode())->toBeTrue();
    } finally {
        unset($_SERVER['SUNRICE_MULTI_TENANT']);
    }
});
