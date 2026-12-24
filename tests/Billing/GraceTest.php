<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Staff\StaffChanges;

/** Days of grace that nobody paid for come off what they buy within thirty days, and only two rejected proofs hold a plan (SPEC 6.4). */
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
    rules(['plans' => true, 'trials' => true]);
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    billing();
    $this->ana = user('Ana');
    $this->rina = staff('Rina', 'saas.payments.view', 'saas.payments.review', 'saas.settings.billing');
    $this->studio = product(['sites' => 5], ['monthly_price' => 90_000, 'yearly_price' => 900_000, 'trial_days' => 14]);
    $this->large = product(['sites' => 9], ['name' => 'Large', 'monthly_price' => 300_000]);
    $this->free = product(['sites' => 2], ['name' => 'Basic', 'monthly_price' => 0]);
    $this->plan = fn (): Subscription => Subscription::query()->firstWhere('user_id', $this->ana->id);
    $this->has = fn (): array => [($plan = ($this->plan)())->status->value, Calendar::day($plan->end() ?? $plan->ends_at)];
    $this->open = fn (): ?Invoice => Invoice::query()->where('user_id', $this->ana->id)->where('status', InvoiceStatus::Open)->first();
    $this->pay = fn (): bool => SettlePayment::run(Transfers::last(($this->open)())->id);
    $this->buy = function (string $at, Interval $interval = Interval::Month) {
        ($this->at)($at);
        Transfers::begin(Invoices::issue($this->ana->id, $this->studio->id, $interval));
        ($this->pay)();

        return ($this->has)();
    };
    $this->prove = fn () => Transfers::submit(($this->open)(), picture());
    $this->reject = fn () => app(StaffChanges::class)->payment($this->rina, Transfers::last(($this->open)()), false, ['note' => 'No money']);
    ($this->buy)('2027-04-01 09:00'); // until 1 May
});

it('takes the days of grace they had off a renewal', function () {
    ($this->tick)('2027-04-25 08:00', '2027-05-02 00:05', '2027-05-10 00:05');
    expect(($this->plan)()->only(['grace_days']))->toBe(['grace_days' => 8]);
    ($this->at)('2027-05-20 09:00');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-06-12'])
        // Once: the next period is a whole one.
        ->and(($this->plan)()->only(['grace_days', 'graced_until']))->toBe(['grace_days' => 0, 'graced_until' => null]);
});

it('takes them off a new purchase too, for thirty days after grace, in whole days of the calendar', function (string $at, Interval $interval, string $end) {
    ($this->tick)('2027-05-02 00:05', '2027-05-10 00:05');
    expect(($this->buy)($at, $interval))->toBe(['active', $end]);
})->with([
    'soon' => ['2027-05-20 09:00', Interval::Month, '2027-06-12'],
    'on the thirtieth day' => ['2027-06-08 23:58', Interval::Month, '2027-06-30'],
    'after that' => ['2027-06-09 00:01', Interval::Month, '2027-07-09'],
    'a year' => ['2027-05-20 09:00', Interval::Year, '2028-05-12'],
]);

it('takes nothing off in grace, where the period counts from the old end', function () {
    ($this->tick)('2027-04-25 08:00', '2027-05-02 00:05');
    ($this->at)('2027-05-06 09:00');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-06-01'])->and(($this->plan)()->grace_days)->toBe(0);
});

it('takes nothing off for grace that came from our side', function (Closure $did, string $buys) {
    $did($this);
    expect(($this->plan)()->status->value)->toBe('ended')->and(($this->buy)("{$buys} 09:00"))->toBe(['active', Calendar::day(CarbonImmutable::parse($buys)->addMonth())]);
})->with([
    'a late scheduler' => [fn ($t) => ($t->tick)('2027-05-04 09:00', '2027-05-12 00:05'), '2027-05-14'],
    'plans that were off' => [function ($t) {
        rules(['plans' => false]);
        ($t->at)('2027-05-10 09:00');
        rules(['plans' => true, 'resumedAt' => now()->getTimestamp()]);
        ($t->tick)('2027-05-10 09:05', '2027-05-18 00:05');
    }, '2027-05-20'],
    'billing that was off' => [function ($t) {
        $turn = fn (bool $on) => $t->actingAs($t->rina, 'web')->put('/admin/settings/billing', billingForm(['billing' => $on]))->assertSessionHasNoErrors();
        $turn(false);
        ($t->tick)('2027-05-10 09:00');
        $turn(true);
        ($t->tick)('2027-05-10 09:05', '2027-05-18 00:05');
    }, '2027-05-20'],
    'single tenant, without the commands' => [function ($t) {
        config(['sunrice-saas.multi_tenant' => false]);
        ($t->at)('2027-05-20 09:00');
        config(['sunrice-saas.multi_tenant' => true]);
        ($t->tick)('2027-05-20 09:05', '2027-05-28 00:05');
    }, '2027-05-30'],
]);

it('counts only the ordinary days when more came from our side', function () {
    ($this->tick)('2027-05-02 00:05', '2027-05-15 09:00', '2027-05-23 00:05'); // It stood still from the third to the fifteenth.
    expect(($this->has)()[0])->toBe('ended')->and(($this->buy)('2027-05-25 09:00'))->toBe(['active', '2027-06-17']);
});

it('counts the grace of around a pause as it was', function () {
    ($this->tick)('2027-05-02 00:05');
    ($this->at)('2027-05-04 09:00');
    config(['sunrice-saas.multi_tenant' => false]);
    $this->artisan('saas:off')->assertSuccessful();
    ($this->at)('2027-07-04 09:00');
    config(['sunrice-saas.multi_tenant' => true]);
    $this->artisan('saas:on')->assertSuccessful();
    ($this->tick)('2027-07-12 00:05');
    expect(($this->has)()[0])->toBe('ended')->and(($this->buy)('2027-07-20 09:00'))->toBe(['active', '2027-08-12']);
});

it('counts the days they had when staff or a free plan end it early, and none that staff gave', function (Closure $did, string $end) {
    ($this->tick)('2027-05-02 00:05');
    ($this->at)('2027-05-04 09:00');
    $did($this);
    expect(($this->buy)('2027-05-20 09:00'))->toBe(['active', $end]);
})->with([
    'staff ended it' => [fn ($t) => Subscriptions::end($t->ana->id), '2027-06-17'],
    'they took a free plan' => [fn ($t) => Subscriptions::start($t->ana->id, $t->free, Interval::Month), '2027-06-17'],
    'staff made it shorter' => [function ($t) {
        Subscriptions::until($t->ana->id, Calendar::endOf('2027-05-05'));
        ($t->tick)('2027-05-06 00:05');
    }, '2027-06-16'],
    'staff made it longer' => [function ($t) {
        Subscriptions::until($t->ana->id, Calendar::endOf('2027-05-18'));
        ($t->tick)('2027-05-19 00:05');
    }, '2027-06-12'],
]);

it('takes nothing off when that would be the whole period', function (int $days, Interval $interval, string $end) {
    rules(['plans' => true, 'graceDays' => $days]);
    ($this->tick)('2027-05-02 00:05', '2027-06-12 00:05');
    expect(($this->buy)('2027-06-20 09:00', $interval))->toBe(['active', $end]);
})->with(['a month' => [40, Interval::Month, '2027-07-20'], 'a year is longer' => [40, Interval::Year, '2028-05-10']]);

it('gives nothing back for those days when they upgrade the same day', function () {
    ($this->tick)('2027-05-02 00:05', '2027-05-10 00:05');
    ($this->buy)('2027-05-20 09:00');
    $paid = Invoice::query()->latest('id')->first();
    expect($paid->worth)->toBe(66_774)->and(Invoices::issue($this->ana->id, $this->large->id, Interval::Month)->credit)->toBeLessThanOrEqual($paid->worth); // 23 of the 31 days
});

it('lets only two rejected proofs hold a plan, and the third still gives it once it is approved', function () {
    ($this->tick)('2027-04-25 08:00', '2027-05-02 00:05');
    foreach (['2027-05-03 09:00', '2027-05-05 09:00'] as $at) {
        ($this->at)($at);
        ($this->prove)();
        expect(($this->plan)()->isHeldByProof())->toBeTrue();
        ($this->reject)();
    }
    ($this->prove)();
    expect(($this->plan)()->isHeldByProof())->toBeFalse();
    ($this->tick)('2027-05-10 00:05');
    expect(($this->has)()[0])->toBe('ended');
    ($this->at)('2027-05-12 09:00');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-06-04']);
});

it('counts the rejected ones of the person since the end, not of before or of others', function () {
    ($this->tick)('2027-04-25 08:00');
    foreach ([1, 2] as $_) {
        ($this->prove)();
        ($this->reject)();
    }
    $ben = payment(user('Ben'), proof: picture());
    app(StaffChanges::class)->payment($this->rina, $ben, false, ['note' => 'No money']);
    ($this->prove)();
    ($this->tick)('2027-05-02 00:05', '2027-05-20 09:00');
    expect(($this->has)()[0])->toBe('grace')->and(($this->plan)()->isHeldByProof())->toBeTrue()->and(Subscription::query()->over(now())->exists())->toBeFalse();
});

it('counts the days that a proof held it when that is rejected', function () {
    ($this->tick)('2027-04-25 08:00', '2027-05-02 00:05');
    ($this->prove)();
    ($this->tick)('2027-05-20 09:00');
    ($this->reject)();
    ($this->tick)('2027-05-20 09:05', '2027-05-28 00:05'); // Seven more days, to try again.
    expect(($this->has)()[0])->toBe('ended')->and(($this->plan)()->grace_days)->toBe(26);
    ($this->at)('2027-05-29 09:00');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-06-03']);
});

it('holds a trial for two proofs as well', function () {
    $this->ana = user('Dea');
    Subscriptions::trial($this->ana->id, $this->studio, Interval::Month); // until 15 April
    ($this->tick)('2027-04-09 08:00');
    ($this->prove)();
    ($this->tick)('2027-04-16 00:05', '2027-04-18 09:00');
    expect(($this->has)()[0])->toBe('grace');
    ($this->reject)();
    ($this->prove)();
    ($this->reject)();
    ($this->prove)();
    ($this->tick)('2027-04-18 09:05', '2027-04-26 00:05');
    expect(($this->has)()[0])->toBe('ended')->and(($this->pay)())->toBeTrue()->and(($this->has)()[0])->toBe('active');
});

it('says so before they buy, on the invoice, and to staff who decide', function () {
    ($this->tick)('2027-04-25 08:00', '2027-05-02 00:05', '2027-05-10 00:05');
    $invoice = ($this->open)();
    $says = fn (int $days) => $this->actingAs($this->ana->fresh(), 'account')->get("/app/invoices/{$invoice->id}")->assertInertia(fn (Page $page) => $page->where('shorter', $days));
    $says(8);
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('products.0.prices.0.shorter', 8)->where('products.0.prices.1.shorter', 8));
    ($this->prove)();
    $says(8);
    $this->actingAs($this->rina, 'web')->get('/admin/saas/payments/'.Transfers::last($invoice)->id)->assertInertia(fn (Page $page) => $page->where('shorter', 8));
    ($this->pay)();
    $says(0);
});
