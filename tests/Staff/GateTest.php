<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Staff\StaffPermission;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;

/*
 * Who may see and change what, asked over HTTP as a browser does: each
 * change with everything right but one thing.
 */

const SAAS = '/admin/saas/';

beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 3]]);
    $this->olga = user('Olga');
    $this->ben = user('Ben');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->site = site('Bread', $this->bakery);
});

/** Everything staff could change. */
function everything(): array
{
    $rows = fn (string $table): array => DB::table($table)->orderBy('id')->get()->map(fn (object $row): array => (array) $row)->all();

    return [
        ...array_map($rows, ['saas_workspaces', 'saas_members', 'saas_overrides', 'saas_products', 'saas_subscriptions', 'sites']),
        (new AccessSettings)->toArray(),
        Activity::query()->whereIn('subject_type', ['customer', 'workspace', 'sites', 'settings'])->count(),
    ];
}

/** Each change, right in every way: its permission, address and form. */
function change(string $name): array
{
    $workspace = Workspace::query()->firstWhere('slug', 'bakery');
    $site = Site::query()->firstWhere('name', 'Bread');

    return match ($name) {
        'a limit' => ['saas.customers.overrides', 'post', SAAS."customers/{$workspace->owner_id}/limits", ['key' => 'sites', 'to' => 'number', 'value' => 9, 'until' => null, 'reason' => 'A favour']],
        'a feature' => ['saas.customers.overrides', 'post', SAAS."customers/{$workspace->owner_id}/limits", ['key' => 'custom_domain', 'to' => 'on', 'until' => null, 'reason' => 'A favour']],
        'a workspace' => ['saas.workspaces.update', 'post', SAAS."workspaces/{$workspace->id}/switch", ['on' => false, 'reason' => 'Spam']],
        'an entity' => ['saas.workspaces.update', 'post', SAAS."workspaces/{$workspace->id}/sites/{$site->id}/switch", ['on' => false, 'reason' => 'Spam']],
        'the owner' => ['saas.workspaces.transfer', 'post', SAAS."workspaces/{$workspace->id}/transfer", ['email' => 'ben@example.com', 'reason' => 'Sold']],
        'the settings' => ['saas.settings.access', 'put', '/admin/settings/access', accessForm(['limits' => ['sites' => ['value' => 9]]])],
    };
}

dataset('changes', ['a limit', 'a feature', 'a workspace', 'an entity', 'the owner', 'the settings']);

it('makes a change with its own permission and a reason, and nothing more', function (string $change) {
    [$permission, $method, $url, $form] = change($change);
    $before = everything();

    $this->actingAs(staff('Rina', $permission))->{$method}($url, $form)->assertSessionHasNoErrors()->assertRedirect();

    $line = Activity::query()->latest('id')->first();
    expect(everything())->not->toBe($before)
        ->and($line->user_name)->toBe('Rina')
        ->and($line->note())->toBe($form['reason'])
        ->and($line->properties['values'])->toHaveCount(1)
        ->and(array_values($line->properties['values'])[0])->each->toBeString()->not->toBeEmpty();
})->with('changes');

it('changes nothing without its own permission, whatever else someone may do', function (string $change) {
    [$permission, $method, $url, $form] = change($change);
    $others = array_diff([...array_column(StaffPermission::cases(), 'value'), 'sunrice.users.update', 'sunrice.settings.site', 'sunrice.activity.view'], [$permission]);
    $rina = staff('Rina', ...$others);
    $before = everything();

    $this->actingAs($rina)->{$method}($url, $form)->assertForbidden();
    $this->actingAs($rina)->{$method.'Json'}($url, $form)->assertForbidden();
    expect(everything())->toBe($before);
})->with('changes');

it('asks for the permission itself, whichever code calls it', function () {
    $all = array_map(fn (StaffPermission $permission): string => $permission->value, StaffPermission::cases());
    $calls = [
        'saas.customers.overrides' => [
            fn (StaffChanges $changes, $staff) => $changes->override($staff, $this->olga, change('a limit')[3]),
            fn (StaffChanges $changes, $staff) => $changes->overrideImpact($staff, $this->olga, change('a limit')[3]),
        ],
        'saas.workspaces.update' => [fn (StaffChanges $changes, $staff) => $changes->switch($staff, $this->bakery, false, ['reason' => 'Spam'])],
        'saas.workspaces.transfer' => [
            fn (StaffChanges $changes, $staff) => $changes->transfer($staff, $this->bakery, change('the owner')[3]),
            fn (StaffChanges $changes, $staff) => $changes->transferImpact($staff, $this->bakery, change('the owner')[3]),
        ],
        'saas.settings.access' => [
            fn (StaffChanges $changes, $staff) => $changes->access($staff, change('the settings')[3]),
            fn (StaffChanges $changes, $staff) => $changes->accessImpact($staff, change('the settings')[3]),
        ],
    ];
    $before = everything();
    foreach ($calls as $permission => $changes) {
        $staff = staff("Without {$permission}", ...array_diff($all, [$permission]));
        foreach ($changes as $change) {
            expect(fn () => $change(app(StaffChanges::class), $staff))->toThrow(AuthorizationException::class)
                ->and(fn () => $change(app(StaffChanges::class), null))->toThrow(AuthorizationException::class);
        }
    }
    expect(everything())->toBe($before);
});

it('changes nothing for a customer, for the owner themselves, or for nobody', function (string $change) {
    [$permission, $method, $url, $form] = change($change);
    $before = everything();

    $this->{$method}($url, $form)->assertRedirect('/admin/login');
    // Has the permission, but may not open the panel.
    Permission::findOrCreate($permission);
    foreach ([$this->olga, $this->ben->givePermissionTo($permission)] as $customer) {
        expect($this->actingAs($customer)->{$method.'Json'}($url, $form)->status())->toBe(403);
    }
    expect(everything())->toBe($before);
})->with('changes');

it('changes nothing without a reason', function (string $change, mixed $reason) {
    [$permission, $method, $url, $form] = change($change);
    $before = everything();

    $this->actingAs(staff('Rina', $permission))->{$method}($url, [...$form, 'reason' => $reason])->assertSessionHasErrors('reason');
    $this->{$method}($url, array_diff_key($form, ['reason' => 1]))->assertSessionHasErrors('reason');
    expect(everything())->toBe($before);
})->with('changes')->with([
    'null' => [null], 'empty' => [''], 'spaces' => ["  \n\t "], 'invisible' => ["\u{200B}\u{00A0}\u{2060}"], 'dots' => ['...'], 'a list' => [['because']], 'too long' => [str_repeat('a', 251)],
]);

it('makes no change that it cannot write in the log', function (string $change) {
    [$permission, $method, $url, $form] = change($change);
    $before = everything();
    Activity::creating(fn () => throw new RuntimeException('The disk is full.'));

    try {
        $this->actingAs(staff('Rina', $permission))->{$method}($url, $form)->assertServerError();
    } finally {
        Activity::flushEventListeners();
    }
    expect(everything())->toBe($before);
})->with('changes');

it('gives nobody more through their own change', function () {
    $rina = staff('Rina', ...array_column(StaffPermission::cases(), 'value'));
    $own = workspaces()->create($rina, 'Own');
    $site = site('Mine', $own);
    $hers = SAAS."customers/{$rina->id}/limits";
    inactive($own, 'staff');
    inactive($site, 'staff');
    $before = everything();
    $this->actingAs($rina);

    foreach (['number', 'unlimited'] as $to) {
        $this->post($hers, ['key' => 'sites', 'to' => $to, 'value' => 99, 'until' => null, 'reason' => 'I need it'])->assertSessionHasErrors('reason');
    }
    $this->post($hers, ['key' => 'custom_domain', 'to' => 'on', 'until' => null, 'reason' => 'I need it'])->assertSessionHasErrors('reason');
    $this->post(SAAS."workspaces/{$own->id}/switch", ['on' => true, 'reason' => 'I need it'])->assertSessionHasErrors('reason');
    $this->post(SAAS."workspaces/{$own->id}/sites/{$site->id}/switch", ['on' => true, 'reason' => 'I need it'])->assertSessionHasErrors('reason');
    $this->post(SAAS."workspaces/{$this->bakery->id}/transfer", ['email' => 'RINA@example.com', 'reason' => 'I need it'])->assertSessionHasErrors('reason');
    expect(everything())->toBe($before);
});

it('makes no exception for a super admin, or for someone who uses the panel as a colleague', function () {
    $this->artisan('migrate')->assertSuccessful();
    $sari = user('Sari')->assignRole('super-admin');
    $rina = staff('Rina', 'saas.customers.overrides');
    $form = ['key' => 'sites', 'to' => 'unlimited', 'until' => null, 'reason' => 'I need it'];
    $this->actingAs($sari);
    $this->post(SAAS."customers/{$sari->id}/limits", $form)->assertNotFound(); // staff without a workspace is no customer
    workspaces()->create($sari, 'Own');
    $this->post(SAAS."customers/{$sari->id}/limits", $form)->assertSessionHasErrors('reason');

    $this->post("/admin/users/{$rina->id}/actions/impersonate")->assertSessionHasNoErrors();
    expect(auth()->id())->toBe($rina->id);
    $this->post(SAAS."customers/{$sari->id}/limits", $form)->assertSessionHasErrors('reason');
    expect(DB::table('saas_overrides')->count())->toBe(0);
});

it('shows a page only with its own permission', function (string $permission, string $url, string $page) {
    $url = strtr($url, ['{olga}' => (string) $this->olga->id, '{bakery}' => (string) $this->bakery->id]);
    $this->get($url)->assertRedirect('/admin/login');
    $this->actingAs($this->olga)->get($url)->assertForbidden();
    $others = array_diff(array_column(StaffPermission::cases(), 'value'), [$permission]);
    expect($this->actingAs(staff('Rina', ...$others))->get($url)->assertForbidden()->getContent())->not->toContain('Bakery')->not->toContain('olga@example.com');

    $this->actingAs(staff('Nina', $permission))->get($url)->assertOk()->assertInertia(fn ($inertia) => $inertia->component($page));
})->with([
    ['saas.customers.view', SAAS.'customers', 'Saas/Customers/Index'],
    ['saas.customers.view', SAAS.'customers/{olga}', 'Saas/Customers/Show'],
    ['saas.workspaces.view', SAAS.'workspaces', 'Saas/Workspaces/Index'],
    ['saas.workspaces.view', SAAS.'workspaces/{bakery}', 'Saas/Workspaces/Show'],
    ['saas.settings.access', '/admin/settings/access', 'Saas/Access'],
]);

it('answers what a change would do only to who may make it, and changes nothing', function () {
    $before = everything();
    $asks = [
        'saas.customers.overrides' => [SAAS."customers/{$this->olga->id}/limits/impact", ['key' => 'sites', 'to' => 'number', 'value' => 0, 'until' => null]],
        'saas.workspaces.transfer' => [SAAS."workspaces/{$this->bakery->id}/transfer/impact", ['email' => 'ben@example.com']],
        'saas.settings.access' => [SAAS.'access/impact', accessForm(['limits' => ['sites' => ['value' => 0]]])],
    ];
    foreach ($asks as $permission => [$url, $form]) {
        $this->actingAs($this->olga)->postJson($url, $form)->assertForbidden();
        $others = array_diff(array_column(StaffPermission::cases(), 'value'), [$permission]);
        $this->actingAs(staff("Not {$permission}", ...$others))->postJson($url, $form)->assertForbidden();
        $answer = $this->actingAs(staff("Has {$permission}", $permission))->postJson($url, $form)->assertOk()->json();
        expect($answer)->toBe($permission === 'saas.workspaces.transfer' ? [] : ['sites' => 1]);
    }
    expect(everything())->toBe($before);
});

it('shows a customer\'s workspaces only to who may see workspaces', function () {
    $url = SAAS."customers/{$this->olga->id}";
    $this->actingAs(staff('Rina', 'saas.customers.view'))->get($url)->assertDontSee('Bakery')
        ->assertInertia(fn ($page) => $page->where('workspaces', null)->where('may.override', false));
    $this->actingAs(staff('Nina', 'saas.customers.view', 'saas.workspaces.view'))->get($url)
        ->assertInertia(fn ($page) => $page->where('workspaces.rows.0.name', 'Bakery'));
});

it('gives the permissions to no role but the super admin\'s', function () {
    $this->artisan('migrate')->assertSuccessful();
    $this->artisan('sunrice:roles')->assertSuccessful();

    $held = DB::table('role_has_permissions')->join('permissions', 'permissions.id', '=', 'permission_id')->where('permissions.name', 'like', 'saas.%')->count();
    $sari = user('Sari')->assignRole('super-admin');
    $ana = user('Ana')->assignRole('administrator');
    expect($held)->toBe(0)
        ->and(DB::table('permissions')->where('name', 'like', 'saas.%')->count())->toBe(count(StaffPermission::cases()))
        ->and($ana->can('sunrice.users.view'))->toBeTrue();
    foreach (StaffPermission::cases() as $permission) {
        expect([$sari->can($permission->value), $ana->can($permission->value)])->toBe([true, false])
            ->and(app(Panel::class)->isPrivilegedPermission($permission->value))->toBeTrue();
    }
});

it('has no way for an AI agent to change the Access settings', function () {
    expect(app(Panel::class)->settingsForAgents())->not->toHaveKey('access')
        ->and(app(Panel::class)->getSettings())->not->toHaveKey('saas');
});

it('has none of it in single tenant', function () {
    $sari = user('Sari')->assignRole(Role::findOrCreate('super-admin'));
    $changes = array_map(change(...), ['a limit', 'a workspace', 'an entity', 'the owner', 'the settings']);
    $this->deploy(multiTenant: false);
    $this->actingAs($sari);

    foreach ($changes as [, $method, $url, $form]) {
        $this->{$method}($url, $form)->assertNotFound();
    }
    foreach (['customers', 'workspaces'] as $page) {
        $this->get(SAAS.$page)->assertNotFound();
    }
    $this->get('/admin/settings/access')->assertNotFound();
    DB::enableQueryLog();
    $this->get('/admin/settings/site');
    $this->get('/admin');
    expect(collect(DB::getQueryLog())->pluck('query')->filter(fn (string $sql): bool => str_contains($sql, 'saas_'))->all())->toBe([])
        ->and(app(Panel::class)->settingsNavigation($sari))->not->toContain(['key' => 'access', 'label' => 'Access', 'url' => 'settings/access']);
});
