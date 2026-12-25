<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Workbench\App\Models\Site;

/** What staff do with the plan of a customer: tests/Staff/GateTest.php is about who may. */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->travelTo(CarbonImmutable::parse('2027-01-10 09:00', 'Asia/Jakarta'));
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 3]]);
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    array_map(fn (string $name): Site => site($name, $this->bakery), ['One', 'Two', 'Three']);
    $this->actingAs(staff('Rina', 'saas.customers.view', 'saas.customers.overrides', 'saas.customers.plan', 'saas.customers.status', 'saas.customers.dates', 'saas.customers.grace'));
    $this->page = "/admin/saas/customers/{$this->olga->id}";
    $this->studio = product(['sites' => 10], ['monthly_price' => 100, 'yearly_price' => 1000]);
    /** Sends it as the page does, with the plan as it is now. */
    $this->send = fn (string $what, array $form) => $this->post("{$this->page}/plan/{$what}", ['version' => Subscription::version(Subscription::query()->first()), 'reason' => 'A favour', ...$form]);
    $this->give = fn (array $form = []) => ($this->send)('plan', ['product' => $this->studio->id, 'interval' => 'month', 'forever' => false, ...$form]);
    $this->impact = fn (string $what, array $form): array => $this->postJson("{$this->page}/plan/{$what}/impact", $form)->assertOk()->json();
    /** Status, last day, last day of grace, and how many sites are in use. */
    $this->now = fn (): ?array => ($plan = Subscription::query()->first()) === null ? null : [
        $plan->status->value,
        $plan->ends_at === null ? null : Calendar::day($plan->ends_at),
        $plan->grace_ends_at === null ? null : Calendar::day($plan->grace_ends_at),
        Site::query()->whereNull('inactive_reason')->count(),
    ];
    $this->last = fn (): array => [($line = Activity::query()->latest('id')->firstOrFail())->action, $line->subject_label, $line->properties['values'], $line->note()];
});

describe('a plan by hand', function () {
    it('gives one for a period, then another, and writes down before and after', function () {
        ($this->give)()->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['active', '2027-02-10', null, 3])
            ->and(Saas::for($this->olga)->limit('sites'))->toBe(10)
            ->and(($this->last)())->toEqual(['changed the plan of', 'Olga', [
                'plan' => ['from' => 'none', 'to' => "Studio (#{$this->studio->id}), by the month"], 'status' => ['from' => 'none', 'to' => 'active'],
                'end' => ['from' => 'none', 'to' => '2027-02-10'], 'includes' => ['from' => 'none', 'to' => 'sites: 10'],
            ], 'A favour']);

        $big = product(['sites' => null, 'custom_domain' => 1], ['name' => 'Big']);
        ($this->give)(['product' => $big->id, 'interval' => 'year', 'forever' => true])->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['active', null, null, 3])
            ->and([Saas::for($this->olga)->limit('sites'), Saas::for($this->olga)->allows('custom_domain')])->toBe([null, true])
            ->and(($this->last)()[2])->toEqual([
                'plan' => ['from' => "Studio (#{$this->studio->id}), by the month", 'to' => "Big (#{$big->id}), by the year"], 'end' => ['from' => '2027-02-10', 'to' => 'none'],
                'includes' => ['from' => 'sites: 10', 'to' => 'custom_domain: on, sites: unlimited'],
            ]);
    });

    it('gives only what is sold, for a period that has a price', function (array $form, string $field) {
        product([], ['name' => 'Old', 'active' => false]);
        $this->studio->forceFill(['yearly_price' => null])->save();
        $form = array_map(fn (mixed $value) => $value === 'old' ? $this->studio->id + 1 : $value, $form);
        ($this->give)($form)->assertSessionHasErrors($field);
        expect(($this->now)())->toBeNull();
    })->with([
        'retired' => [['product' => 'old'], 'product'], 'not there' => [['product' => 999], 'product'], 'no plan' => [['product' => null], 'product'], 'text' => [['product' => '1'], 'product'],
        'a period without a price' => [['interval' => 'year'], 'interval'], 'another period' => [['interval' => 'week'], 'interval'], 'no period' => [['interval' => null], 'interval'],
        'no answer about the end' => [['forever' => null], 'forever'],
    ]);

    it('says what becomes inactive, and does it only when that was seen', function () {
        $small = product(['sites' => 1], ['name' => 'Small']);
        $form = ['product' => $small->id, 'interval' => 'month', 'forever' => false];
        expect(($this->impact)('plan', $form))->toBe(['sites' => 2]);
        foreach ([[], ['confirmed' => null], ['confirmed' => ['sites' => 1]], ['confirmed' => 'yes']] as $seen) {
            ($this->give)([...$form, ...$seen])->assertSessionHasErrors('confirmed');
        }
        expect(($this->now)())->toBeNull()->and(Activity::query()->where('subject_type', 'customer')->exists())->toBeFalse();

        ($this->give)([...$form, 'confirmed' => ['sites' => 2]])->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['active', '2027-02-10', null, 1]);
    });

    it('takes nothing out of use where staff set a limit', function () {
        override($this->olga, 'sites', 5);
        $none = product(['sites' => 0], ['name' => 'None']);
        $form = ['product' => $none->id, 'interval' => 'month', 'forever' => false];
        expect(($this->impact)('plan', $form))->toBe([]);
        ($this->give)($form)->assertSessionHasNoErrors();
        expect(($this->now)()[3])->toBe(3);
    });

    it('changes nothing when the plan is not what was seen any more', function (string $what, array $form) {
        $form = $form ?: ['product' => $this->studio->id, 'interval' => 'year', 'forever' => false];
        ($this->give)()->assertSessionHasNoErrors();
        $seen = Subscription::version(Subscription::query()->sole());
        $this->travel(1)->minutes();
        ($this->send)('dates', ['until' => '2027-05-01'])->assertSessionHasNoErrors();
        $before = [($this->now)(), Activity::query()->count()];

        foreach ([$seen, 'none', null, ['x']] as $version) {
            ($this->send)($what, [...$form, 'version' => $version])->assertSessionHasErrors('confirmed');
        }
        expect([($this->now)(), Activity::query()->count()])->toBe($before);
        ($this->send)($what, $form)->assertSessionHasNoErrors();
    })->with(['plan' => ['plan', []], 'status' => ['status', ['to' => 'ended']], 'dates' => ['dates', ['until' => '2027-03-01']]]);

    it('is not saved again when nothing is different', function () {
        ($this->give)(['forever' => true])->assertSessionHasNoErrors();
        ($this->give)(['forever' => true])->assertSessionHasErrors('to');
        ($this->send)('dates', ['until' => null])->assertSessionHasErrors('to');
        // The product is another one now, and that is a difference.
        $this->studio->forceFill(['includes' => ['sites' => 20]])->save();
        ($this->give)(['forever' => true])->assertSessionHasNoErrors();
        expect(($this->last)()[2])->toEqual(['includes' => ['from' => 'sites: 10', 'to' => 'sites: 20']]);
    });
});

describe('an invoice that is still open', function () {
    beforeEach(function () {
        Notification::fake();
        Storage::fake('local');
        billing();
        $this->open = fn (): ?array => $this->get($this->page)->inertiaProps('open');
    });

    it('is void once they have a plan without an end, and so is its payment', function (string $what) {
        $what === 'dates' && ($this->give)()->assertSessionHasNoErrors();
        $payment = payment($this->olga);
        expect(($this->open)())->toBe(['number' => $payment->invoice->number, 'plan' => 'Studio', 'waits' => false]);
        ($what === 'dates' ? ($this->send)('dates', ['until' => null]) : ($this->give)(['forever' => true]))->assertSessionHasNoErrors();

        expect([$payment->invoice->refresh()->status, $payment->refresh()->status])->toBe([InvoiceStatus::Void, PaymentStatus::Failed])->and(($this->open)())->toBeNull()
            ->and(($this->last)())->toEqual(['voided', $payment->invoice->number, ['status' => ['from' => 'to be paid', 'to' => 'void']], 'A favour']);
    })->with(['plan', 'dates']);

    it('stays when they get a plan with an end, or when a proof waits', function (bool $proof) {
        $payment = payment($this->olga, proof: $proof ? picture() : null);
        ($this->give)(['forever' => $proof])->assertSessionHasNoErrors();

        expect($payment->invoice->refresh()->status)->toBe(InvoiceStatus::Open)->and(($this->open)()['waits'])->toBe($proof)->and(($this->last)()[0])->toBe('changed the plan of')
            ->and(SettlePayment::run($payment->id))->toBeTrue()->and(Subscription::query()->sole()->invoice_id)->toBe($payment->invoice_id);
    })->with(['a plan with an end' => false, 'a proof' => true]);
});

it('shows until when they paid, and only days that are left', function () {
    billing();
    $days = fn (): array => array_values(array_intersect_key($this->get($this->page)->inertiaProps('plan'), ['paid' => 1, 'nextPaid' => 1]));
    ($this->give)();
    expect($days())->toBe([null, null]); // By hand is not paid.

    SettlePayment::run(payment($this->olga)->id);
    expect($days())->toBe(['2027-02-10', null]);
    $plan = Subscription::query()->sole();
    $next = Invoices::issue($this->olga->id, $plan->product_id, Interval::Month, [], $plan);
    SettlePayment::run(Transfers::begin($next)->id);
    expect($days())->toBe(['2027-02-10', '2027-03-10']);

    ($this->send)('dates', ['until' => '2027-04-30'])->assertSessionHasNoErrors(); // More time is a gift.
    expect($days()[0])->toBe('2027-02-10');
    ($this->send)('dates', ['until' => '2027-01-20'])->assertSessionHasNoErrors();
    expect($days()[0])->toBe('2027-01-20');
    $this->travelTo(CarbonImmutable::parse('2027-01-20 09:00', 'Asia/Jakarta'));
    expect($days()[0])->toBeNull();
});

it('goes to another plan with the same name', function () {
    ($this->give)(['forever' => true])->assertSessionHasNoErrors();
    $other = product(['sites' => 10], ['monthly_price' => 200]);
    ($this->give)(['product' => $other->id, 'forever' => true])->assertSessionHasNoErrors();
    expect(Subscription::query()->sole()->product_id)->toBe($other->id)->and(array_keys(($this->last)()[2]))->toBe(['plan']);
});

describe('its status', function () {
    it('ends at once, and says first what goes out of use', function () {
        settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
        ($this->give)()->assertSessionHasNoErrors();
        expect(($this->impact)('status', ['to' => 'ended']))->toBe(['sites' => 2]);
        ($this->send)('status', ['to' => 'ended', 'confirmed' => ['sites' => 1]])->assertSessionHasErrors('confirmed');
        expect(($this->now)())->toBe(['active', '2027-02-10', null, 3]);

        ($this->send)('status', ['to' => 'ended', 'confirmed' => ['sites' => 2]])->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['ended', '2027-02-10', null, 1])
            ->and(($this->last)()[2])->toEqual(['status' => ['from' => 'active', 'to' => 'ended']]);

        // And back: a new period from now, as the product is now.
        $this->studio->forceFill(['includes' => ['sites' => 2]])->save();
        $this->travel(5)->days();
        ($this->send)('status', ['to' => 'active'])->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['active', '2027-02-15', null, 2]);
    });

    it('goes from grace to the period that follows, and shows what the plan of now takes', function () {
        ($this->give)()->assertSessionHasNoErrors();
        $this->travelTo(CarbonImmutable::parse('2027-02-12 09:00', 'Asia/Jakarta'));
        Subscriptions::expire($this->olga->id);
        expect(($this->now)())->toBe(['grace', '2027-02-10', '2027-02-19', 3]);

        $this->studio->forceFill(['includes' => ['sites' => 1]])->save();
        expect(($this->impact)('status', ['to' => 'active']))->toBe(['sites' => 2]);
        ($this->send)('status', ['to' => 'active'])->assertSessionHasErrors('confirmed');
        ($this->send)('status', ['to' => 'active', 'confirmed' => ['sites' => 2]])->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['active', '2027-03-10', null, 1]);
    });

    it('goes from a trial to a period from now', function () {
        ($this->give)()->assertSessionHasNoErrors();
        Subscription::query()->update(['status' => 'trialing', 'ends_at' => '2027-01-20 00:00:00']);
        ($this->send)('status', ['to' => 'active'])->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['active', '2027-02-10', null, 3]);
    });

    it('is only what the dates cannot say, and only of a plan', function () {
        ($this->send)('status', ['to' => 'active'])->assertSessionHasErrors('to');
        ($this->send)('status', ['to' => 'ended'])->assertSessionHasErrors('to');
        ($this->give)()->assertSessionHasNoErrors();
        foreach (['active', 'grace', 'trialing', 'paused', null, ['ended']] as $to) {
            ($this->send)('status', ['to' => $to])->assertSessionHasErrors('to');
        }
        expect(($this->now)())->toBe(['active', '2027-02-10', null, 3]);
    });
});

describe('its dates', function () {
    it('moves the end of a period, and the last day counts in full where the staff are', function () {
        ($this->give)()->assertSessionHasNoErrors();
        expect(($this->impact)('dates', ['until' => '2027-01-31']))->toBe([]);
        ($this->send)('dates', ['until' => '2027-01-31'])->assertSessionHasNoErrors();
        expect(($this->last)()[2])->toEqual(['end' => ['from' => '2027-02-10', 'to' => '2027-01-31']])
            ->and(Subscription::query()->sole()->ends_at?->utc()->toDateTimeString())->toBe('2027-01-31 16:59:59');

        ($this->send)('dates', ['until' => null])->assertSessionHasNoErrors();
        expect(($this->now)()[1])->toBeNull();
    });

    it('moves the end of grace that is running, and not the period before it', function () {
        ($this->give)()->assertSessionHasNoErrors();
        $this->travelTo(CarbonImmutable::parse('2027-02-12 09:00', 'Asia/Jakarta'));
        Subscriptions::expire($this->olga->id);
        ($this->send)('dates', ['until' => null])->assertSessionHasErrors('until');
        ($this->send)('dates', ['until' => '2027-03-20'])->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['grace', '2027-02-10', '2027-03-20', 3])
            ->and(($this->last)()[2])->toEqual(['end of grace' => ['from' => '2027-02-19', 'to' => '2027-03-20']]);
    });

    it('needs a day that can be one, and a plan that has an end', function () {
        ($this->send)('dates', ['until' => '2027-03-01'])->assertSessionHasErrors('to');
        ($this->give)()->assertSessionHasNoErrors();
        foreach (['2027-01-09', 'soon', '2099-01-01', ['2027-03-01']] as $until) {
            ($this->send)('dates', ['until' => $until])->assertSessionHasErrors('until');
        }
        ($this->send)('dates', [])->assertSessionHasErrors('until');
        Subscription::query()->update(['status' => 'trialing']);
        ($this->send)('dates', ['until' => null])->assertSessionHasErrors('until');
        Subscription::query()->update(['status' => 'ended']);
        ($this->send)('dates', ['until' => '2027-03-01'])->assertSessionHasErrors('to');
        expect(($this->now)()[1])->toBe('2027-02-10');
    });
});

it('gives one person other days of grace, that count when grace begins', function () {
    $form = ['key' => 'grace_days', 'to' => 'number', 'value' => 30, 'until' => null, 'reason' => 'They are travelling'];
    ($this->give)()->assertSessionHasNoErrors();
    foreach ([['to' => 'unlimited'], ['to' => 'on'], ['value' => 366], ['value' => -1], ['value' => null]] as $wrong) {
        $this->post("{$this->page}/limits", [...$form, ...$wrong])->assertSessionHasErrors();
    }
    $this->post("{$this->page}/limits", $form)->assertSessionHasNoErrors();
    expect(($this->last)())->toEqual(['changed the limits of', 'Olga', ['grace_days' => ['from' => 'the default', 'to' => '30 without an end']], 'They are travelling']);
    $this->get($this->page)->assertInertia(fn ($page) => $page->where('grace.days', 30)->where('grace.everyone', 7)->where('grace.own.reason', 'They are travelling'));
    // It is no limit of theirs, for the list of customers with one.
    $this->get('/admin/saas/customers?show=own')->assertInertia(fn ($page) => $page->where('customers.total', 0));
    $this->get('/admin/saas/customers')->assertInertia(fn ($page) => $page->where('customers.rows.0.own', false)->where('customers.rows.0.plan', 'Studio'));

    $this->travelTo(CarbonImmutable::parse('2027-02-11 09:00', 'Asia/Jakarta'));
    Subscriptions::expire($this->olga->id);
    expect(($this->now)()[2])->toBe('2027-03-13');
    $this->post("{$this->page}/limits", [...$form, 'to' => 'default'])->assertSessionHasNoErrors();
    expect(DB::table('saas_overrides')->count())->toBe(0)->and(($this->now)()[2])->toBe('2027-03-13');
});

it('says which plan a number comes from, while the plan runs', function () {
    $this->studio->forceFill(['includes' => ['sites' => 10, 'custom_domain' => 1]])->save();
    ($this->give)()->assertSessionHasNoErrors();
    override($this->olga, 'sites', 4);
    $this->get($this->page)->assertInertia(fn ($page) => $page
        ->where('plan', ['name' => 'Studio', 'interval' => 'month', 'status' => 'active', 'end' => '2027-02-10', 'graceEnd' => null, 'next' => $this->studio->id, 'nextInterval' => 'month', 'chosen' => null, 'then' => 'grace', 'cancelled' => false, 'paid' => null, 'nextPaid' => null])
        ->where('limits.0.plan', null)->where('limits.1.plan', 'Studio')->where('limits.1.limit', 4)->where('limits.1.free', 10)
        ->where('features.0.plan', 'Studio')->where('features.0.free', true)->where('features.0.off', false));

    Subscription::query()->update(['status' => SubscriptionStatus::Ended]);
    $this->get($this->page)->assertInertia(fn ($page) => $page->where('plan.status', 'ended')->where('limits.1.plan', null)->where('limits.1.free', 3)->where('features.0.plan', null)->where('features.0.free', false));
    $this->get('/admin/saas/customers')->assertInertia(fn ($page) => $page->where('customers.rows.0.plan', 'Studio')->where('customers.rows.0.status', 'ended'));
});
