<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\Renewals;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Mail\InvoiceMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Readiness;

/** Nobody can pay while billing is off, so what they paid doesn't end either (SPEC 10.1). */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']);
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    $this->tick = function (string ...$moments): void {
        foreach ($moments as $moment) {
            ($this->at)($moment);
            $this->artisan('saas:tick')->assertSuccessful();
        }
    };
    ($this->at)('2027-04-01 09:00');
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    billing();
    $this->ana = user('Ana');
    $this->studio = product(['sites' => 5], ['monthly_price' => 90_000]);
    $this->free = product(['sites' => 2], ['name' => 'Basic', 'monthly_price' => 0]);
    $this->plan = fn (): Subscription => Subscription::query()->firstWhere('user_id', $this->ana->id);
    $this->has = fn (): array => [($plan = ($this->plan)())->status->value, Calendar::day($plan->end())];
    $this->pay = fn (?Invoice $invoice = null): bool => SettlePayment::run(Transfers::last($invoice ?? Invoice::query()->where('status', InvoiceStatus::Open)->sole())->id);
    SettlePayment::run(Transfers::begin(Invoices::issue($this->ana->id, $this->studio->id, Interval::Month))->id); // until 1 May
    $this->rina = staff('Rina', 'saas.customers.view', 'saas.settings.billing');
    $this->turn = fn (bool $on) => $this->actingAs($this->rina, 'web')->put('/admin/settings/billing', billingForm(['billing' => $on]))->assertSessionHasNoErrors();
});

it('keeps a plan that was paid while nobody can pay, without a mail, and shows staff who has one', function () {
    $gift = Subscriptions::start(user('Ben')->id, $this->studio, Interval::Month);
    $this->actingAs($this->rina)->get('/admin/settings/billing')->assertInertia(fn (Page $page) => $page->where('held', 1));
    ($this->turn)(false);
    Notification::fake();
    ($this->tick)('2027-04-25 09:00');
    expect(notice($this->rina))->toBeNull();
    ($this->tick)('2027-05-02 00:05', '2027-05-10 09:00', '2027-06-20 09:00');

    expect(($this->has)())->toBe(['active', '2027-05-01'])->and(Saas::for($this->ana)->limit('sites'))->toBe(5)
        ->and($gift->refresh()->status)->toBe(SubscriptionStatus::Ended) // Nobody paid for that one.
        ->and(Invoice::query()->count())->toBe(1);
    Notification::assertNothingSent();
    expect(notice($this->rina))->toBe('1 paid plan is over and doesn\'t end, because nobody can pay for the next period.');
    $this->get('/admin/saas/customers?show=held')->assertInertia(fn (Page $page) => $page->where('customers.total', 1)->where('customers.rows.0.name', 'Ana')->where('holds', true));
    $this->get("/admin/saas/customers/{$this->ana->id}")->assertInertia(fn (Page $page) => $page->where('plan.then', 'held'));
    $this->actingAs($this->ana, 'account')->get('/app/plan')->assertOk()->assertInertia(fn (Page $page) => $page->where('plan.then', 'held')->where('plan.over', false));
});

it('gives days of grace from the day it is on again, with a fresh invoice', function () {
    ($this->tick)('2027-04-25 09:00');
    $old = Invoice::query()->where('status', InvoiceStatus::Open)->sole();
    ($this->turn)(false);
    ($this->tick)('2027-05-02 00:05', '2027-05-20 08:00');
    expect($old->refresh()->status)->toBe(InvoiceStatus::Open);
    Notification::fake();
    ($this->turn)(true);
    ($this->tick)('2027-05-20 08:05');

    $new = Invoice::query()->where('status', InvoiceStatus::Open)->sole();
    expect($old->refresh()->status)->toBe(InvoiceStatus::Void)->and($new->renews)->toBeTrue()->and(Calendar::day($new->due_at))->toBe('2027-05-27')
        ->and(($this->has)())->toBe(['grace', '2027-05-27'])->and(Saas::for($this->ana)->limit('sites'))->toBe(5);
    Notification::assertSentToTimes($this->ana, InvoiceMail::class, 1);
    expect((fn (): int => $this->about)->call(Notification::sent($this->ana, InvoiceMail::class)->sole()))->toBe(Renewals::GRACE);
    // The days since the end are days they had, so the period that they pay for has them too.
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-06-01']);
});

it('ends after that grace when they do not pay', function () {
    ($this->turn)(false);
    ($this->tick)('2027-05-02 00:05', '2027-05-20 08:00');
    ($this->turn)(true);
    ($this->tick)('2027-05-20 08:05', '2027-05-27 23:55', '2027-05-28 00:05');
    expect(($this->plan)()->status)->toBe(SubscriptionStatus::Ended);
});

it('starts at the payment when the whole period went by meanwhile', function () {
    ($this->turn)(false);
    ($this->tick)('2027-05-02 00:05', '2027-07-20 08:00');
    ($this->turn)(true);
    ($this->tick)('2027-07-20 08:05');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-08-20']);
});

it('holds one that is in grace too', function () {
    ($this->tick)('2027-05-02 00:05');
    expect(($this->has)())->toBe(['grace', '2027-05-09']);
    ($this->turn)(false);
    ($this->tick)('2027-05-10 00:05', '2027-05-20 08:00');
    expect(($this->plan)()->status)->toBe(SubscriptionStatus::Grace)->and(Saas::for($this->ana)->limit('sites'))->toBe(5);
    ($this->turn)(true);
    ($this->tick)('2027-05-20 08:05');
    expect(($this->has)())->toBe(['grace', '2027-05-27']);
    // And once more: that is not held against them either.
    ($this->turn)(false);
    ($this->tick)('2027-05-28 00:05', '2027-06-01 08:00');
    ($this->turn)(true);
    ($this->tick)('2027-06-01 08:05');
    expect(($this->has)())->toBe(['grace', '2027-06-08']);
    ($this->tick)('2027-06-09 00:05');
    expect(($this->plan)()->status)->toBe(SubscriptionStatus::Ended);
});

it('holds nothing that ends or goes on by itself', function (Closure $did, array $expected) {
    $did($this);
    ($this->turn)(false);
    ($this->tick)('2027-05-01 23:55', '2027-05-02 00:05');
    expect([($this->plan)()->status->value, Saas::for($this->ana)->limit('sites')])->toBe($expected)
        ->and($this->actingAs($this->rina, 'web')->get('/admin/saas/customers?show=held')->viewData('page')['props']['customers']['total'])->toBe(0);
})->with([
    'cancelled' => [fn ($test) => Subscriptions::next($test->ana->id, cancel: true), ['ended', 1]],
    'paid for the next period' => [function ($test): void {
        SettlePayment::run(Transfers::begin(Invoices::issue($test->ana->id, $test->studio->id, Interval::Month, renews: ($test->plan)()))->id);
    }, ['active', 5]],
    'a free plan comes next' => [fn ($test) => ($test->plan)()->forceFill(['next_product_id' => $test->free->id])->save(), ['active', 2]],
]);

it('lets who has one take a free plan, and staff end it', function () {
    ($this->turn)(false);
    ($this->tick)('2027-05-02 00:05', '2027-05-20 08:00');
    $sue = staff('Sue', 'saas.customers.view', 'saas.customers.status');
    $version = Subscription::version(($this->plan)());
    $this->actingAs($sue, 'web')->post("/admin/saas/customers/{$this->ana->id}/plan/status", ['to' => 'ended', 'version' => $version, 'confirmed' => [], 'reason' => 'They asked'])->assertSessionHasNoErrors();
    expect(($this->plan)()->status)->toBe(SubscriptionStatus::Ended)->and(notice($this->rina))->toBeNull();
});

it('still takes the money that was under way', function () {
    ($this->tick)('2027-04-25 09:00');
    ($this->turn)(false);
    ($this->tick)('2027-05-02 00:05');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-06-01'])->and(Payment::query()->count())->toBe(2);
});

it('asks nothing about columns that aren\'t there yet', function () {
    billing(['billing' => false]);
    app()->instance(Readiness::INVOICES, false); // Before `migrate`.
    $asked = [];
    DB::listen(function (QueryExecuted $query) use (&$asked): void {
        $asked[] = $query->sql;
    });
    $this->actingAs($this->rina)->get('/admin')->assertOk();
    $this->get('/admin/saas/customers?show=held')->assertOk();
    expect(array_filter($asked, fn (string $sql): bool => str_contains($sql, 'invoice')))->toBe([]);
});

it('holds a plan in the same way when billing is on without a way to pay', function () {
    ($this->tick)('2027-04-25 09:00');
    billing(['bankTransfer' => false]);
    app()->forgetScopedInstances();
    ($this->tick)('2027-05-02 00:05', '2027-05-20 08:00');
    expect(($this->has)())->toBe(['active', '2027-05-01'])->and(Saas::for($this->ana)->limit('sites'))->toBe(5)
        ->and(notice($this->rina))->toBe('1 paid plan is over and doesn\'t end, because nobody can pay for the next period.');
    Notification::fake();
    billing();
    app()->forgetScopedInstances();
    ($this->tick)('2027-05-20 08:05');
    expect(($this->has)())->toBe(['grace', '2027-05-27']);
    Notification::assertSentToTimes($this->ana, InvoiceMail::class, 1);
});
