<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Staff\Products;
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
        ...array_map($rows, ['saas_workspaces', 'saas_members', 'saas_overrides', 'saas_products', 'saas_subscriptions', 'saas_invoices', 'saas_payments', 'sites']),
        (new AccessSettings)->toArray(),
        (new PlanSettings)->toArray(),
        (new BillingSettings)->toArray(),
        Activity::query()->whereIn('subject_type', ['customer', 'workspace', 'sites', 'settings', 'plan', 'payment', 'invoice'])->count(),
    ];
}

/** Each change, right in every way: its permission, address and form. */
function change(string $name): array
{
    $workspace = Workspace::query()->firstWhere('slug', 'bakery');
    $site = Site::query()->firstWhere('name', 'Bread');

    $plan = function (string $what, array $form) use ($workspace): array {
        $now = $what === 'plan' ? null : plan($workspace->owner, ['sites' => 3]);

        return ["saas.customers.{$what}", 'post', SAAS."customers/{$workspace->owner_id}/plan/{$what}", [...$form, 'version' => Subscription::version($now?->refresh()), 'reason' => 'A favour']];
    };

    $sells = function (Closure $make): array {
        rules(['plans' => true]);
        billing();

        return $make();
    };

    return match ($name) {
        'a plan' => $plan('plan', ['product' => product(['sites' => 9])->id, 'interval' => 'month', 'forever' => false]),
        'a status' => $plan('status', ['to' => 'ended']),
        'a date' => $plan('dates', ['until' => now()->addDays(60)->toDateString()]),
        'the days of grace' => ['saas.customers.grace', 'post', SAAS."customers/{$workspace->owner_id}/limits", ['key' => 'grace_days', 'to' => 'number', 'value' => 30, 'until' => null, 'reason' => 'A favour']],
        'a limit' => ['saas.customers.overrides', 'post', SAAS."customers/{$workspace->owner_id}/limits", ['key' => 'sites', 'to' => 'number', 'value' => 9, 'until' => null, 'reason' => 'A favour']],
        'a feature' => ['saas.customers.overrides', 'post', SAAS."customers/{$workspace->owner_id}/limits", ['key' => 'custom_domain', 'to' => 'on', 'until' => null, 'reason' => 'A favour']],
        'a workspace' => ['saas.workspaces.update', 'post', SAAS."workspaces/{$workspace->id}/switch", ['on' => false, 'reason' => 'Spam']],
        'an entity' => ['saas.workspaces.update', 'post', SAAS."workspaces/{$workspace->id}/sites/{$site->id}/switch", ['on' => false, 'reason' => 'Spam']],
        'the owner' => ['saas.workspaces.transfer', 'post', SAAS."workspaces/{$workspace->id}/transfer", ['email' => 'ben@example.com', 'reason' => 'Sold']],
        'the settings' => ['saas.settings.access', 'put', '/admin/settings/access', accessForm(['limits' => ['sites' => ['value' => 9]]])],
        'the plan rules' => ['saas.settings.plans', 'put', '/admin/settings/plans', rulesForm(['graceDays' => 30])],
        'billing' => ['saas.settings.billing', 'put', '/admin/settings/billing', billingForm(['taxRate' => '11'])],
        'an invoice' => $sells(fn (): array => ['saas.invoices.create', 'post', SAAS."customers/{$workspace->owner_id}/invoices", ['product' => product([], ['monthly_price' => 100])->id, 'interval' => 'month', 'version' => Subscription::version(null), 'reason' => 'A favour']]),
        'a verified transfer' => $sells(fn (): array => ['saas.invoices.paid', 'post', SAAS.'invoices/'.invoice($workspace->owner)->id.'/paid', ['reason' => 'Bank statement', 'amount' => 100_000, 'currency' => 'IDR']]),
        'a void invoice' => $sells(fn (): array => ['saas.invoices.void', 'post', SAAS.'invoices/'.invoice($workspace->owner)->id.'/void', ['reason' => 'A mistake']]),
        'a refund' => $sells(function () use ($workspace): array {
            SettlePayment::run($id = payment($workspace->owner)->id);

            return ['saas.payments.refund', 'post', SAAS."payments/{$id}/refund", ['amount' => 100_000, 'refunded' => 0, 'end' => false, 'reason' => 'A favour']];
        }),
    };
}

dataset('changes', ['a plan', 'a status', 'a date', 'the days of grace', 'a limit', 'a feature', 'a workspace', 'an entity', 'the owner', 'the settings', 'the plan rules', 'billing', 'an invoice', 'a verified transfer', 'a void invoice', 'a refund']);

it('makes a change with its own permission and a reason, and nothing more', function (string $change) {
    [$permission, $method, $url, $form] = change($change);
    $before = everything();

    $this->actingAs(staff('Rina', $permission))->{$method}($url, $form)->assertSessionHasNoErrors()->assertRedirect();

    $line = Activity::query()->latest('id')->first();
    expect(everything())->not->toBe($before)
        ->and($line->user_name)->toBe('Rina')
        ->and($line->note())->toBe($form['reason'])
        ->and($line->properties['values'])->not->toBeEmpty()
        ->and(array_merge(...array_map(array_values(...), array_values($line->properties['values']))))->each->toBeString()->not->toBeEmpty();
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
        'saas.customers.grace' => [
            fn (StaffChanges $changes, $staff) => $changes->override($staff, $this->olga, change('the days of grace')[3]),
            fn (StaffChanges $changes, $staff) => $changes->overrideImpact($staff, $this->olga, change('the days of grace')[3]),
        ],
        ...array_map(fn (array $of): array => [
            fn (StaffChanges $changes, $staff) => $changes->plan($staff, $this->olga, $of[0], $of[1][3]),
            fn (StaffChanges $changes, $staff) => $changes->planImpact($staff, $this->olga, $of[0], $of[1][3]),
        ], ['saas.customers.plan' => ['plan', change('a plan')], 'saas.customers.status' => ['status', change('a status')], 'saas.customers.dates' => ['dates', change('a date')]]),
        'saas.products.create' => [fn ($changes, $staff) => app(Products::class)->save($staff, null, productForm())],
        'saas.products.update' => [
            fn ($changes, $staff) => app(Products::class)->save($staff, Product::query()->firstOrFail(), productForm()),
            fn ($changes, $staff) => app(Products::class)->order($staff, ['ids' => []]),
        ],
        'saas.products.delete' => [fn ($changes, $staff) => app(Products::class)->delete($staff, Product::query()->firstOrFail())],
        'saas.workspaces.update' => [fn (StaffChanges $changes, $staff) => $changes->switch($staff, $this->bakery, false, ['reason' => 'Spam'])],
        'saas.workspaces.transfer' => [
            fn (StaffChanges $changes, $staff) => $changes->transfer($staff, $this->bakery, change('the owner')[3]),
            fn (StaffChanges $changes, $staff) => $changes->transferImpact($staff, $this->bakery, change('the owner')[3]),
        ],
        'saas.settings.access' => [
            fn (StaffChanges $changes, $staff) => $changes->access($staff, change('the settings')[3]),
            fn (StaffChanges $changes, $staff) => $changes->accessImpact($staff, change('the settings')[3]),
        ],
        'saas.settings.plans' => [fn (StaffChanges $changes, $staff) => $changes->planRules($staff, change('the plan rules')[3])],
        'saas.settings.billing' => [fn (StaffChanges $changes, $staff) => $changes->billing($staff, change('billing')[3])],
        'saas.payments.refund' => [
            fn (StaffChanges $changes, $staff) => $changes->refund($staff, new Payment, []),
            fn (StaffChanges $changes, $staff) => $changes->refundImpact($staff, new Payment, []),
        ],
        'saas.invoices.create' => [fn (StaffChanges $changes, $staff) => $changes->invoice($staff, $this->olga, [])],
        'saas.invoices.paid' => [fn (StaffChanges $changes, $staff) => $changes->markPaid($staff, new Invoice, [])],
        'saas.invoices.void' => [fn (StaffChanges $changes, $staff) => $changes->voidInvoice($staff, new Invoice, [])],
        'saas.payments.review' => [fn (StaffChanges $changes, $staff) => $changes->payment($staff, new Payment, true, [])],
    ];
    $before = everything();
    expect(array_values(array_diff($all, array_keys($calls))))->toEqualCanonicalizing(['saas.customers.view', 'saas.workspaces.view', 'saas.products.view', 'saas.invoices.view', 'saas.payments.view']);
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
    $version = Subscription::version(plan($rina, ['sites' => 1])->refresh());
    $before = everything();
    $this->actingAs($rina);

    $plan = SAAS."customers/{$rina->id}/plan";
    $form = ['version' => $version, 'reason' => 'I need it'];
    $this->post("{$plan}/plan", [...$form, 'product' => Product::query()->sole()->id, 'interval' => 'year', 'forever' => true])->assertSessionHasErrors('reason');
    $this->post("{$plan}/dates", [...$form, 'until' => null])->assertSessionHasErrors('reason');
    $this->post("{$plan}/status", [...$form, 'to' => 'ended'])->assertSessionHasErrors('reason');
    $this->post($hers, ['key' => 'grace_days', 'to' => 'number', 'value' => 365, 'until' => null, 'reason' => 'I need it'])->assertSessionHasErrors('reason');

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
    $rina = staff('Rina', 'saas.customers.overrides', 'notifications.manage');
    $form = ['key' => 'sites', 'to' => 'unlimited', 'until' => null, 'reason' => 'I need it'];
    $this->actingAs($sari);
    $this->post(SAAS."customers/{$sari->id}/limits", $form)->assertNotFound(); // staff without a workspace is no customer
    workspaces()->create($sari, 'Own');
    $this->post(SAAS."customers/{$sari->id}/limits", $form)->assertSessionHasErrors('reason');

    $this->post("/admin/users/{$rina->id}/actions/impersonate")->assertSessionHasNoErrors();
    expect(auth()->id())->toBe($rina->id);
    $this->postJson('/admin/email-notifications', ['action' => 'preview'])->assertForbidden();
    $this->post(SAAS."customers/{$sari->id}/limits", $form)->assertSessionHasErrors('reason');
    expect(DB::table('saas_overrides')->count())->toBe(0);
});

/** Each change of what is sold: its permission, address and form. */
function productChange(string $name): array
{
    [$one, $two] = [product(['sites' => 5], ['name' => 'One', 'sort' => 1]), product([], ['name' => 'Two', 'sort' => 2])];

    return match ($name) {
        'a new one' => ['saas.products.create', 'post', SAAS.'products', productForm()],
        'an edit' => ['saas.products.update', 'put', SAAS."products/{$one->id}", productForm(['version' => Products::form($one->refresh())['version']])],
        'the order' => ['saas.products.update', 'put', SAAS.'products/order', ['ids' => [$two->id, $one->id]]],
        'a delete' => ['saas.products.delete', 'delete', SAAS."products/{$one->id}", []],
    };
}

it('changes what is sold with its own permission, which opens nothing else, and with a line in the log', function (string $change) {
    [$permission, $method, $url, $form] = productChange($change);
    $before = everything();
    $this->{$method}($url, $form)->assertRedirect('/admin/login');
    $this->actingAs($this->olga)->{$method.'Json'}($url, $form)->assertForbidden();
    $others = array_diff([...array_column(StaffPermission::cases(), 'value'), 'sunrice.users.update'], [$permission]);
    $this->actingAs(staff('Rina', ...$others))->{$method.'Json'}($url, $form)->assertForbidden();

    $this->actingAs(staff('Nina', $permission));
    Activity::creating(fn () => throw new RuntimeException('The disk is full.'));
    try {
        $this->{$method}($url, $form)->assertServerError();
    } finally {
        Activity::flushEventListeners();
    }
    expect(everything())->toBe($before);

    $this->{$method}($url, $form)->assertSessionHasNoErrors()->assertRedirect();
    $line = Activity::query()->latest('id')->first();
    expect(everything())->not->toBe($before)->and($line->user_name)->toBe('Nina')->and($line->subject_type)->toBe('plan')->and($line->properties['values'])->not->toBeEmpty();
})->with(['a new one', 'an edit', 'the order', 'a delete']);

it('shows a page only with its own permission', function (string $permission, string $url, string $page) {
    $url = strtr($url, ['{product}' => (string) product()->id, '{olga}' => (string) $this->olga->id, '{bakery}' => (string) $this->bakery->id]);
    $this->get($url)->assertRedirect('/admin/login');
    $this->actingAs($this->olga)->get($url)->assertForbidden();
    $others = array_diff(array_column(StaffPermission::cases(), 'value'), [$permission]);
    expect($this->actingAs(staff('Rina', ...$others))->get($url)->assertForbidden()->getContent())->not->toContain('Bakery')->not->toContain('olga@example.com');

    $this->actingAs(staff('Nina', $permission))->get($url)->assertOk()->assertInertia(fn ($inertia) => $inertia->component($page));
})->with([
    ['saas.customers.view', SAAS.'customers', 'Saas/Customers/Index'],
    ['saas.customers.view', SAAS.'customers/{olga}', 'Saas/Customers/Show'],
    ['saas.products.view', SAAS.'products', 'Saas/Products/Index'],
    ['saas.products.create', SAAS.'products/create', 'Saas/Products/Edit'],
    ['saas.products.update', SAAS.'products/{product}/edit', 'Saas/Products/Edit'],
    ['saas.workspaces.view', SAAS.'workspaces', 'Saas/Workspaces/Index'],
    ['saas.workspaces.view', SAAS.'workspaces/{bakery}', 'Saas/Workspaces/Show'],
    ['saas.invoices.view', SAAS.'invoices', 'Saas/Invoices/Index'],
    ['saas.payments.view', SAAS.'payments', 'Saas/Payments/Index'],
    ['saas.settings.access', '/admin/settings/access', 'Saas/Access'],
    ['saas.settings.plans', '/admin/settings/plans', 'Saas/PlanRules'],
    ['saas.settings.billing', '/admin/settings/billing', 'Saas/Billing'],
]);

it('answers what a change would do only to who may make it, and changes nothing', function () {
    $product = product(['sites' => 0]);
    $asks = [
        'saas.customers.plan' => [SAAS."customers/{$this->olga->id}/plan/plan", ['product' => $product->id, 'interval' => 'month', 'forever' => false]],
        'saas.customers.grace' => [SAAS."customers/{$this->olga->id}/limits", ['key' => 'grace_days', 'to' => 'number', 'value' => 0, 'until' => null]],
        'saas.customers.overrides' => [SAAS."customers/{$this->olga->id}/limits/impact", ['key' => 'sites', 'to' => 'number', 'value' => 0, 'until' => null]],
        'saas.workspaces.transfer' => [SAAS."workspaces/{$this->bakery->id}/transfer/impact", ['email' => 'ben@example.com']],
        'saas.settings.access' => [SAAS.'access/impact', accessForm(['limits' => ['sites' => ['value' => 0]]])],
    ];
    $asks['saas.customers.plan'][0] .= '/impact';
    $asks['saas.customers.grace'][0] .= '/impact';
    $before = everything();
    foreach ($asks as $permission => [$url, $form]) {
        $this->actingAs($this->olga)->postJson($url, $form)->assertForbidden();
        $others = array_diff(array_column(StaffPermission::cases(), 'value'), [$permission]);
        $this->actingAs(staff("Not {$permission}", ...$others))->postJson($url, $form)->assertForbidden();
        $answer = $this->actingAs(staff("Has {$permission}", $permission))->postJson($url, $form)->assertOk()->json();
        expect($answer)->toBe(in_array($permission, ['saas.workspaces.transfer', 'saas.customers.grace'], true) ? [] : ['sites' => 1]);
    }
    expect(everything())->toBe($before);
});

it('answers what an end or another date would do only to who may make it', function () {
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 0]]);
    plan($this->olga, ['sites' => 3]);
    foreach (['status' => [['to' => 'ended'], ['sites' => 1]], 'dates' => [['until' => null], []]] as $what => [$form, $impact]) {
        $url = SAAS."customers/{$this->olga->id}/plan/{$what}/impact";
        $others = array_diff(array_column(StaffPermission::cases(), 'value'), ["saas.customers.{$what}"]);
        $this->actingAs(staff("Not {$what}", ...$others))->postJson($url, $form)->assertForbidden();
        expect($this->actingAs(staff("Has {$what}", "saas.customers.{$what}"))->postJson($url, $form)->assertOk()->json())->toBe($impact);
    }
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
        ->and($ana->can('sunrice.users.view'))->toBeTrue()
        ->and($ana->can('notifications.manage'))->toBeFalse()
        ->and($sari->can('notifications.manage'))->toBeTrue();
    foreach (StaffPermission::cases() as $permission) {
        expect([$sari->can($permission->value), $ana->can($permission->value)])->toBe([true, false])
            ->and(app(Panel::class)->isPrivilegedPermission($permission->value))->toBeTrue();
    }
});

it('has no way for an AI agent to change the Access settings', function () {
    expect(app(Panel::class)->settingsForAgents())->not->toHaveKey('access')->not->toHaveKey('plans')
        ->and(app(Panel::class)->getSettings())->not->toHaveKey('saas');
});

it('has none of it in single tenant', function () {
    $sari = user('Sari')->assignRole(Role::findOrCreate('super-admin'));
    $changes = array_map(change(...), ['a plan', 'a status', 'a date', 'a limit', 'a workspace', 'an entity', 'the owner', 'the settings', 'the plan rules']);
    $this->deploy(multiTenant: false);
    $this->actingAs($sari);

    foreach ($changes as [, $method, $url, $form]) {
        $this->{$method}($url, $form)->assertNotFound();
    }
    foreach (['customers', 'workspaces', 'products', 'products/create'] as $page) {
        $this->get(SAAS.$page)->assertNotFound();
    }
    $this->get('/admin/settings/access')->assertNotFound();
    $this->get('/admin/settings/plans')->assertNotFound();
    DB::enableQueryLog();
    $this->get('/admin/settings/site');
    $this->get('/admin');
    expect(collect(DB::getQueryLog())->pluck('query')->filter(fn (string $sql): bool => str_contains($sql, 'saas_'))->all())->toBe([])
        ->and(app(Panel::class)->settingsNavigation($sari))->not->toContain(['key' => 'access', 'label' => 'Access', 'url' => 'settings/access']);
});

it('takes an old plan bookmark to the edit form only for staff who can edit', function () {
    $url = SAAS.'products/'.product()->id;
    $this->actingAs($this->olga, 'account')->get($url)->assertRedirect('/admin/login');
    $this->get('/app/saas/products/1')->assertNotFound();
    $this->actingAs(staff('Reader', 'saas.products.view'), 'web')->get($url)->assertForbidden();
    $this->get(SAAS.'products/9999')->assertForbidden();
    $this->actingAs(staff('Editor', 'saas.products.update'))->get($url)->assertRedirect($url.'/edit');
    $this->get($url.'/edit')->assertOk();
});
