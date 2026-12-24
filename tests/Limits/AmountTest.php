<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Page;
use Spatie\Permission\Models\Permission;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Limits\ReconcileOwners;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Workbench\App\Models\Site;

/** So much of something a month: what an app or a package declares with Saas::amount(). */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->travelTo(CarbonImmutable::parse('2027-01-10 09:00', 'Asia/Jakarta'));
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 3]]);
    /** What everybody used, by owner, and what was asked. */
    [$this->used, $this->asked] = [[], []];
    $this->declare = fn () => Saas::amount('exports', 'Exports', used: function (int $owner, CarbonImmutable $since): int {
        $this->asked[] = [$owner, $since->toIso8601String()];

        return $this->used[$owner] ?? 0;
    });
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->customer = "/admin/saas/customers/{$this->olga->id}";
    $this->asStaff = fn () => $this->actingAs($this->rina ??= staff('Rina', 'saas.customers.view', 'saas.customers.overrides', 'saas.customers.plan', 'saas.customers.status', 'saas.settings.access',
        'saas.products.view', 'saas.products.create', 'saas.products.update', 'saas.payments.view', 'saas.payments.refund'));
    $this->asOlga = fn () => $this->actingAs($this->olga->fresh(), 'account');
    $this->values = fn (): array => Activity::query()->latest('id')->firstOrFail()->properties['values'];
});

describe('an amount', function () {
    beforeEach(fn () => ($this->declare)());

    it('is 0 until somebody says so, also in a plan from before', function () {
        $has = fn (): array => [Saas::for($this->olga)->limit('exports'), Saas::for($this->olga)->remaining('exports')];
        expect($has())->toBe([0, 0]);
        plan($this->olga, ['sites' => 9]);
        expect($has())->toBe([0, 0]);

        settings(['freeLimits' => ['exports' => 5]]);
        expect($has())->toBe([5, 5]); // the plan says nothing about it
        plan($this->olga, ['exports' => 100]);
        expect($has())->toBe([100, 100]);
        override($this->olga, 'exports', 7);
        expect($has())->toBe([7, 7]);
        override($this->olga, 'exports', null);
        expect($has())->toBe([null, null]);
        override($this->olga, 'exports', 0);
        expect($has())->toBe([0, 0]);
    });

    it('counts what its owner used, and never leaves less than nothing', function () {
        override($this->olga, 'exports', 10);
        $this->used = [$this->olga->id => 4];
        $plan = Saas::for($this->olga);
        expect([$plan->used('exports'), $plan->remaining('exports'), Saas::for(user('Ben'))->used('exports')])->toBe([4, 6, 0]);
        $this->used = [$this->olga->id => 40];
        expect($plan->remaining('exports'))->toBe(0);
        $this->used = [$this->olga->id => -3];
        expect($plan->used('exports'))->toBe(0);
        // Nobody owns nothing, and nobody is asked about it.
        $this->asked = [];
        expect([Saas::for(null)->limit('exports'), Saas::for(null)->used('exports'), Saas::for(null)->remaining('exports')])->toBe([0, 0, 0])->and($this->asked)->toBe([]);
    });

    it('takes a number that the database gives as text', function () {
        Saas::amount('mails', null, fn (int $owner) => '12');
        expect(Saas::for($this->olga)->used('mails'))->toBe(12)->and(Saas::amounts()['mails']->label)->toBe('Mails');
    });

    it('begins again with each calendar month, where the business is', function (string $now, string $since) {
        $this->travelTo(CarbonImmutable::parse($now, 'Asia/Jakarta'));
        Saas::for($this->olga)->used('exports');
        expect($this->asked)->toBe([[$this->olga->id, $since]]);
    })->with([
        ['2027-01-31 23:59:59', '2026-12-31T17:00:00+00:00'], ['2027-02-01 00:00:00', '2027-01-31T17:00:00+00:00'], ['2027-02-28 12:00:00', '2027-01-31T17:00:00+00:00'],
    ]);

    it('has no limit in single tenant, and what was used is still known', function () {
        $this->used = [$this->olga->id => 4];
        config(['sunrice-saas.multi_tenant' => false]);
        $plan = Saas::for($this->olga);
        expect([$plan->limit('exports'), $plan->remaining('exports'), $plan->used('exports')])->toBe([null, null, 4]);
    });

    it('is all of what the owner has and used, also in a call held to one workspace', function () {
        override($this->olga, 'exports', 10);
        $this->used = [$this->olga->id => 4];
        $plan = Saas::for($this->olga);
        expect(Saas::only($this->bakery, ['sites' => [1]], fn (): array => [$plan->limit('exports'), $plan->used('exports'), $plan->remaining('exports')]))->toBe([10, 4, 6]);
    });

    it('shares its keys with everything else that is declared', function () {
        $used = fn (): int => 0;
        foreach (['sites', 'custom_domain', 'workspaces', 'grace_days', 'exports'] as $key) {
            expect(fn () => Saas::amount($key, null, $used))->toThrow(InvalidArgumentException::class, 'is taken');
        }
        expect(fn () => Saas::feature('exports'))->toThrow(InvalidArgumentException::class, 'is taken')
            ->and(fn () => Saas::entity('exports', Site::class))->toThrow(InvalidArgumentException::class, 'is taken');
    });

    it('makes a plan more or less than another', function () {
        expect(Allowance::isMore(['exports' => 10], []))->toBeTrue()
            ->and(Allowance::isMore([], ['exports' => 10]))->toBeFalse()
            ->and(Allowance::isMore(['exports' => null], ['exports' => 10]))->toBeTrue()
            ->and(Allowance::isMore([], ['exports' => 0]))->toBeFalse();
    });
});

it('never takes anything out of use, whatever becomes of it', function () {
    ($this->declare)();
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 3, 'exports' => 100]]);
    foreach (['One', 'Two', 'Three'] as $name) {
        site($name, $this->bakery);
    }
    $this->used = [$this->olga->id => 5000];
    ($this->asStaff)();
    Queue::fake();
    $this->put('/admin/settings/access', accessForm(['limits' => ['exports' => ['to' => 'number', 'value' => 0]], 'confirmed' => ['exports' => 1]]))->assertSessionHasNoErrors();
    Queue::assertNotPushed(ReconcileOwners::class); // Nobody has more or less in use by it.
    $this->post("{$this->customer}/limits", ['key' => 'exports', 'to' => 'number', 'value' => 3, 'until' => null, 'reason' => 'A favour'])->assertSessionHasNoErrors();
    Reconcile::owner($this->olga->id);
    $this->artisan('saas:tick')->assertSuccessful();

    expect(Site::query()->whereNull('inactive_reason')->count())->toBe(3)->and($this->bakery->refresh()->isActive())->toBeTrue()->and($this->asked)->toBe([]);
});

describe('staff', function () {
    beforeEach(function () {
        rules(['plans' => true]);
        ($this->declare)();
        ($this->asStaff)();
    });

    it('put it in a plan', function () {
        $this->get('/admin/saas/products/create')->assertInertia(fn (Page $page) => $page
            ->where('product.includes', fn ($includes) => $includes->firstWhere('key', 'exports') === ['key' => 'exports', 'label' => 'Exports', 'feature' => false, 'to' => 'default', 'value' => null, 'everyone' => 0, 'monthly' => true]));
        $this->post('/admin/saas/products', productForm())->assertSessionHasErrors('includes.exports.to');
        $this->post('/admin/saas/products', productForm(['includes' => ['exports' => ['to' => 'on']]]))->assertSessionHasErrors('includes.exports.to');
        $this->post('/admin/saas/products', productForm(['includes' => ['exports' => ['to' => 'number', 'value' => 800]]]))->assertSessionHasNoErrors();

        expect(Product::query()->sole()->includes)->toEqual(['sites' => 9, 'custom_domain' => 1, 'exports' => 800])
            ->and(($this->values)()['includes']['to'])->toBe('custom_domain: on, exports: 800 per month, sites: 9');
        $this->get('/admin/saas/products')->assertInertia(fn (Page $page) => $page->where('products.0.includes', fn ($includes) => $includes->contains(['label' => 'Exports', 'feature' => false, 'value' => 800, 'monthly' => true])
            && $includes->contains(['label' => 'Sites', 'feature' => false, 'value' => 9])));
    });

    it('choose what everyone has, and see who gets less', function () {
        [$ben, $cleo, $dina] = array_map(fn (string $name) => tap(user($name), fn ($user) => workspaces()->create($user, "{$name}'s")), ['Ben', 'Cleo', 'Dina']);
        plan($ben, ['exports' => 50]);
        plan($cleo, ['sites' => 9]);
        override($dina, 'exports', 1);
        $this->get('/admin/settings/access')->assertInertia(fn (Page $page) => $page->where('limits', fn ($limits) => $limits->last() === ['key' => 'exports', 'label' => 'Exports', 'value' => 0, 'open' => null, 'monthly' => true]));
        $form = fn (array $to, array $more = []): array => accessForm(['limits' => ['exports' => $to], ...$more]);
        $this->put('/admin/settings/access', accessForm())->assertSessionHasErrors('limits.exports.to');
        $this->put('/admin/settings/access', $form(['to' => 'number', 'value' => 0]))->assertSessionHasErrors('reason'); // Nothing was changed.
        $this->put('/admin/settings/access', $form(['to' => 'unlimited']))->assertSessionHasNoErrors();
        expect(($this->values)())->toEqual(['free exports' => ['from' => '0 per month', 'to' => 'unlimited']])->and((new AccessSettings)->freeLimits['exports'])->toBeNull();

        // Olga and Cleo go by it. Ben has it from a plan, and Dina from staff.
        $this->postJson('/admin/saas/access/impact', $form(['to' => 'number', 'value' => 20]))->assertExactJson(['exports' => 2]);
        $this->put('/admin/settings/access', $form(['to' => 'number', 'value' => 20]))->assertSessionHasErrors('confirmed');
        $this->put('/admin/settings/access', $form(['to' => 'number', 'value' => 20], ['confirmed' => ['exports' => 2]]))->assertSessionHasNoErrors();
        expect(($this->values)())->toEqual(['free exports' => ['from' => 'unlimited', 'to' => '20 per month']])->and(Saas::for($cleo)->limit('exports'))->toBe(20);
        $this->postJson('/admin/saas/access/impact', $form(['to' => 'number', 'value' => 30]))->assertExactJson([]);
    });

    it('give one customer more or less, and see it on their page', function () {
        $this->used = [$this->olga->id => 12];
        plan($this->olga, ['exports' => 100]);
        $row = fn (): array => collect($this->get($this->customer)->assertOk()->inertiaProps('limits'))->firstWhere('key', 'exports');
        expect($row())->toEqual(['key' => 'exports', 'label' => 'Exports', 'limit' => 100, 'free' => 100, 'total' => 12, 'inUse' => 12, 'own' => null, 'plan' => 'Studio', 'monthly' => true]);

        $send = fn (array $form, string $to = '') => $this->postJson($this->customer.'/limits'.$to, ['key' => 'exports', 'to' => 'number', 'until' => null, 'reason' => 'A favour', ...$form]);
        $send(['value' => 500], '/impact')->assertExactJson([]);
        $send(['value' => 500])->assertRedirect();
        expect(($this->values)())->toEqual(['exports' => ['from' => 'the default', 'to' => '500 per month without an end']])->and($row())->toMatchArray(['limit' => 500, 'free' => 100]);

        $send(['value' => 30], '/impact')->assertExactJson(['exports' => 470]);
        $send(['value' => 30, 'confirmed' => ['exports' => 469]])->assertJsonValidationErrors('confirmed');
        $send(['value' => 30, 'confirmed' => ['exports' => 470]])->assertRedirect();
        $send(['to' => 'unlimited'])->assertRedirect();
        $send(['to' => 'default'], '/impact')->assertExactJson(['exports' => Allowance::UNLIMITED]);
        $send(['to' => 'default'])->assertJsonValidationErrors('confirmed');
        $send(['to' => 'default', 'confirmed' => ['exports' => Allowance::UNLIMITED]])->assertRedirect();
        expect(($this->values)())->toEqual(['exports' => ['from' => 'unlimited without an end', 'to' => 'the default']])->and(Saas::for($this->olga)->limit('exports'))->toBe(100);
        $send(['to' => 'on'])->assertJsonValidationErrors('to');
    });

    it('see what a smaller plan takes away before they give it', function () {
        plan($this->olga, ['exports' => 100, 'sites' => 3]);
        $small = product(['exports' => 20, 'sites' => 1], ['name' => 'Small', 'monthly_price' => 1]);
        array_map(fn (string $name): Site => site($name, $this->bakery), ['One', 'Two']);
        $send = fn (string $what, array $form, string $to = '') => $this->postJson("{$this->customer}/plan/{$what}{$to}", ['version' => Subscription::version(Subscription::of($this->olga->id)), 'reason' => 'As agreed', ...$form]);
        $form = ['product' => $small->id, 'interval' => 'month', 'forever' => false];
        $send('plan', $form, '/impact')->assertExactJson(['sites' => 1, 'exports' => 80]);
        $send('plan', [...$form, 'confirmed' => ['sites' => 1]])->assertJsonValidationErrors('confirmed');
        expect(Saas::for($this->olga)->limit('exports'))->toBe(100);
        $send('plan', [...$form, 'confirmed' => ['sites' => 1, 'exports' => 80]])->assertRedirect();
        expect(($this->values)()['includes'])->toEqual(['from' => 'exports: 100 per month, sites: 3', 'to' => 'exports: 20 per month, sites: 1'])->and(Saas::for($this->olga)->limit('exports'))->toBe(20);

        $send('status', ['to' => 'ended'], '/impact')->assertExactJson(['exports' => 20]); // Without a plan they may have three sites.
        // What staff gave stays, whatever the plan.
        override($this->olga, 'exports', 7);
        $send('status', ['to' => 'ended'], '/impact')->assertExactJson([]);
        $send('status', ['to' => 'ended'])->assertRedirect();
        expect(Saas::for($this->olga)->limit('exports'))->toBe(7);
    });

    it('see it before a refund ends the plan', function () {
        billing();
        $payment = Transfers::begin(Invoices::issue($this->olga->id, product(['exports' => 100], ['monthly_price' => 100])->id, Interval::Month, []));
        Transfers::submit($payment->invoice, picture());
        $this->rina->givePermissionTo(Permission::findOrCreate('saas.payments.review'));
        $this->post("/admin/saas/payments/{$payment->id}/approve", ['reason' => 'It is there', 'confirmed' => []])->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->limit('exports'))->toBe(100);

        $page = $this->get("/admin/saas/payments/{$payment->id}")->assertOk();
        expect($page->inertiaProps('labels.exports'))->toBe('Exports')->and($page->inertiaProps('amounts'))->toBe(['exports']);
        $this->postJson("/admin/saas/payments/{$payment->id}/refund/impact", ['end' => true])->assertExactJson(['exports' => 100]);
        $form = ['amount' => 100, 'refunded' => 0, 'end' => true, 'reason' => 'As agreed'];
        $this->post("/admin/saas/payments/{$payment->id}/refund", $form)->assertSessionHasErrors('confirmed');
        $this->post("/admin/saas/payments/{$payment->id}/refund", [...$form, 'confirmed' => ['exports' => 100]])->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->limit('exports'))->toBe(0);
    });
});

describe('a customer', function () {
    beforeEach(function () {
        ($this->declare)();
        rules(['plans' => true]);
        $this->studio = product(['exports' => 100], ['monthly_price' => 100]);
        $this->basic = product(['exports' => 10], ['name' => 'Basic', 'monthly_price' => 0]);
        ($this->asOlga)();
    });

    it('sees what they used of it this month', function () {
        $this->used = [$this->olga->id => 12];
        Subscriptions::start($this->olga->id, $this->studio, Interval::Month);
        $this->get('/app/usage')->assertInertia(fn (Page $page) => $page->has('usage', 2)->where('amounts', [['key' => 'exports', 'label' => 'Exports', 'limit' => 100, 'used' => 12, 'again' => '2027-02-01']]));
    });

    it('sees it in their plan and in the others, and what they lose', function () {
        Subscriptions::start($this->olga->id, $this->studio, Interval::Month);
        $said = fn (?int $value): array => ['label' => 'Exports', 'feature' => false, 'value' => $value, 'monthly' => true];
        $page = $this->get('/app/plan')->assertOk();
        expect($page->inertiaProps('has'))->toContain($said(100))->and($page->inertiaProps('products.0.includes'))->toContain($said(100))->and($page->inertiaProps('products.1.includes'))->toContain($said(10))
            ->and($page->inertiaProps('amounts'))->toBe(['exports'])->and($page->inertiaProps('labels.exports'))->toBe('Exports')->and($page->inertiaProps('lost'))->toEqual(['exports' => 100]);

        $this->postJson('/app/plan/next/impact', ['product' => $this->basic->id, 'interval' => 'month'])->assertExactJson(['exports' => 90]);
        $this->postJson('/app/plan/cancel/impact')->assertExactJson(['exports' => 100]);
    });

    it('confirms what they lose at once', function () {
        settings(['freeLimits' => ['exports' => 60]]);
        $take = fn (array $confirmed = []) => $this->post('/app/plan/start', ['version' => Subscription::version(null), 'product' => $this->basic->id, 'interval' => 'month', 'confirmed' => $confirmed]);
        $take()->assertSessionHasErrors('confirmed');
        $take(['exports' => 49])->assertSessionHasErrors('confirmed');
        expect(Saas::for($this->olga)->limit('exports'))->toBe(60);
        $take(['exports' => 50])->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->limit('exports'))->toBe(10);
    });

    it('can take more of it as a bigger plan, and less only for later', function () {
        billing();
        Subscriptions::start($this->olga->id, product(['exports' => 50], ['name' => 'Mine', 'monthly_price' => 50, 'sort' => -1]), Interval::Month);
        $offers = fn (string $name): array => array_column(collect($this->get('/app/plan')->inertiaProps('products'))->firstWhere('name', $name)['options'], 'what');
        expect([$offers('Studio'), $offers('Basic')])->toBe([['buy'], ['next']]);
    });
});

it('changes no page of an app without one, and asks the database no more', function () {
    plan($this->olga, ['sites' => 9]);
    rules(['plans' => true]);
    ($this->asStaff)();
    $pages = [];
    foreach (['/admin/saas/products', '/admin/saas/products/create', '/admin/settings/access', $this->customer] as $url) {
        $pages[] = $this->get($url)->assertOk()->original->getData()['page']['props'];
    }
    ($this->asOlga)();
    foreach (['/app/usage', '/app/plan'] as $url) {
        $page = $this->get($url)->assertOk()->original->getData()['page']['props'];
        expect($page['amounts'])->toBe([]);
        $pages[] = $page;
    }
    expect(json_encode($pages))->not->toContain('"monthly":true');

    DB::enableQueryLog();
    [$plan, $then] = [new Allowance($this->olga->id), ['sites' => 1]];
    expect(Allowance::less($plan->amounts(), $then))->toBe([])->and(DB::getQueryLog())->toBe([]);
});
