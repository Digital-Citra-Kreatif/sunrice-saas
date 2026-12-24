<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;

/*
 * Taking more in the middle of a period: what was paid and will not be used
 * comes off the price. Nobody loses by it, and nobody gains by it, however
 * often or late they pay (SPEC 6.4).
 */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']);
    $this->travelTo('2027-04-01 02:00'); // nine in the morning. April has thirty days
    Notification::fake();
    Storage::fake('local');
    $this->ana = user('Ana');
    $this->small = product(['sites' => 2], ['name' => 'Small', 'monthly_price' => 30_000, 'yearly_price' => 300_000]);
    $this->studio = product(['sites' => 5], ['monthly_price' => 90_000]);
    $this->large = product(['sites' => 9], ['name' => 'Large', 'monthly_price' => 200_000]);
    $this->plan = fn (): Subscription => Subscription::query()->firstWhere('user_id', $this->ana->id);
    $this->order = function (Product $product, Interval $interval = Interval::Month): Invoice {
        $invoice = Invoices::issue($this->ana->id, $product->id, $interval);
        Transfers::begin($invoice);

        return $invoice;
    };
    $this->pay = fn (?Invoice $invoice = null): bool => SettlePayment::run(Transfers::last($invoice ?? Invoice::query()->where('status', InvoiceStatus::Open)->sole())->id);
    $this->buy = fn (Product $product, Interval $interval = Interval::Month): bool => ($this->pay)(($this->order)($product, $interval));
    $this->end = fn (): string => Calendar::day(($this->plan)()->ends_at);
    $this->as = function (string $what, Product $product, string $interval = 'month'): TestResponse {
        return $this->actingAs($this->ana->fresh(), 'account')->post("/app/plan/{$what}", ['version' => Subscription::version(($this->plan)()), 'product' => $product->id, 'interval' => $interval]);
    };
});

it('takes the days that were paid and are left off the price, as a line of its own', function () {
    ($this->buy)($this->small); // until 1 May
    $this->travelTo('2027-04-11 02:00');
    $invoice = ($this->order)($this->studio);
    expect([$invoice->credit, $invoice->subtotal, $invoice->total])->toBe([20_000, 70_000, 70_000])
        ->and($invoice->lines)->toEqual([['name' => 'Studio', 'interval' => 'month', 'amount' => 90_000], ['name' => 'INV/2027/0001', 'interval' => 'credit', 'amount' => -20_000]])
        ->and(Paper::of($invoice)->getContent())->toContain('Credit for unused days', 'From invoice INV/2027/0001', Paper::money(-20_000, 'IDR'));
    expect(($this->plan)()->product_id)->toBe($this->small->id);

    ($this->pay)($invoice);
    expect([($this->plan)()->product_id, ($this->end)(), $invoice->refresh()->worth])->toBe([$this->studio->id, '2027-05-11', 90_000])
        ->and(Saas::for($this->ana)->limit('sites'))->toBe(5)->and(Invoice::query()->first()->credited)->toBe(20_000);
    // What was carried over is worth as much the next time.
    expect(($this->order)($this->large)->credit)->toBe(90_000);
});

it('counts the tax over what is left, however the tax of before was counted', function (array $before, array $after, array $expected) {
    billing(['taxRate' => $before[0], 'taxIncluded' => $before[1]]);
    ($this->buy)($this->small);
    billing(['taxRate' => $after[0], 'taxIncluded' => $after[1]]);
    $this->travelTo('2027-04-16 02:00');
    $invoice = ($this->order)($this->studio);
    expect([$invoice->credit, $invoice->subtotal, $invoice->tax, $invoice->total])->toBe($expected);
    ($this->pay)($invoice);
    // Half of what was paid, whatever the tax is now.
    expect($first = Invoice::query()->first())->credited->toBeLessThanOrEqual(intdiv($first->total, 2))->toBeGreaterThanOrEqual(intdiv($first->total, 2) - 2);
})->with([
    'none' => [[0, false], [0, false], [15_000, 75_000, 0, 75_000]],
    'added' => [[1100, false], [1100, false], [15_000, 75_000, 8_250, 83_250]],
    'included' => [[1100, true], [1100, true], [15_000, 67_568, 7_432, 75_000]],
    'added, and now included' => [[1100, false], [1100, true], [16_650, 66_081, 7_269, 73_350]],
    'included, and now added' => [[1100, true], [1100, false], [13_513, 76_487, 8_414, 84_901]],
    'it came later' => [[0, false], [1100, false], [13_513, 76_487, 8_414, 84_901]],
    'it went up' => [[1100, false], [2000, false], [13_875, 76_125, 15_225, 91_350]],
    'it went down' => [[1100, false], [0, false], [16_650, 73_350, 0, 73_350]],
]);

it('gives nothing for days that staff gave, or that nobody paid', function (Closure $did, int $credit) {
    ($this->buy)($this->small); // until 1 May
    $did($this);
    $this->travelTo('2027-04-16 02:00');
    expect(($this->order)($this->studio)->credit)->toBe($credit);
})->with([
    'extended' => [fn ($t) => Subscriptions::until($t->ana->id, Calendar::endOf('2027-08-01')), 15_000],
    'without an end' => [fn ($t) => Subscriptions::until($t->ana->id, null), 15_000],
    'shortened' => [fn ($t) => Subscriptions::until($t->ana->id, Calendar::endOf('2027-04-26')), 10_000],
    'another plan by staff' => [fn ($t) => Subscriptions::start($t->ana->id, $t->small, Interval::Month), 0],
    'ended' => [fn ($t) => Subscriptions::end($t->ana->id), 0],
]);

it('gives nothing in another currency', function () {
    ($this->buy)($this->small);
    $this->studio->forceFill(['currency' => 'USD'])->save();
    expect([($this->order)($this->studio)->credit, ($this->order)($this->large)->credit])->toBe([0, 30_000]);
});

it('gives nothing for the days after those that were paid, however long they are', function () {
    ($this->buy)($this->small);
    Subscriptions::until($this->ana->id, Calendar::endOf('2027-08-01'));
    $this->travelTo('2027-05-01 02:00');
    expect(($this->order)($this->studio)->credit)->toBe(0);
});

it('does not count the days that the app was single tenant as used', function () {
    ($this->buy)($this->small);
    $this->travelTo('2027-04-11 02:00');
    config(['sunrice-saas.multi_tenant' => false]);
    $this->artisan('saas:off')->assertSuccessful();
    $this->travelTo('2027-06-11 02:00');
    config(['sunrice-saas.multi_tenant' => true]);
    $this->artisan('saas:on')->assertSuccessful();
    expect(($this->order)($this->studio)->credit)->toBe(20_000);
});

it('gives all of a period that was paid early, and that is gone then', function () {
    ($this->buy)($this->small);
    $this->travelTo('2027-04-26 02:00');
    $this->artisan('saas:tick')->assertSuccessful();
    ($this->pay)();
    $this->travelTo('2027-04-28 02:00');
    $invoice = ($this->order)($this->studio);
    expect($invoice->credit)->toBe(33_000)->and($invoice->lines)->toHaveCount(3);
    ($this->pay)($invoice);
    $this->travelTo('2027-05-29 02:00');
    $this->artisan('saas:tick')->assertSuccessful();
    expect(($this->plan)()->only(['product_id', 'next_invoice_id']))->toBe(['product_id' => $this->studio->id, 'next_invoice_id' => null])->and(($this->plan)()->status->value)->toBe('grace')
        ->and(Invoice::query()->orderBy('id')->pluck('credited')->all())->toBe([3_000, 30_000, 0, 0]);
});

it('leaves a period that was paid early when it gave none of the credit', function () {
    ($this->buy)($this->small);
    $this->travelTo('2027-04-26 02:00');
    $this->small->forceFill(['currency' => 'USD'])->save();
    $this->artisan('saas:tick')->assertSuccessful();
    $next = Invoice::query()->where('status', InvoiceStatus::Open)->sole();
    ($this->pay)($next); // in dollars, so it comes off nothing in rupiah
    $invoice = ($this->order)($this->studio);
    expect($next->currency)->toBe('USD')->and($invoice->credit)->toBeGreaterThan(0);
    ($this->pay)($invoice);
    expect(($this->plan)()->next_invoice_id)->toBe($next->id)->and($next->refresh()->credited)->toBe(0);
});

it('gives no credit twice, and no day for free, when it is paid later', function (string $at, string $end, int $worth) {
    ($this->buy)($this->small); // 1,000 a day, until 1 May
    $invoice = ($this->order)($this->studio); // 3,000 a day, less 30,000
    expect($invoice->total)->toBe(60_000);
    $this->travelTo($at);
    ($this->pay)($invoice);
    expect([($this->end)(), $invoice->refresh()->worth])->toBe([$end, $worth])->and(Invoice::query()->first()->credited)->toBe($worth - 60_000);
})->with([
    'the same day' => ['2027-04-01 09:00', '2027-05-01', 90_000],
    // They used one day of 1,000 meanwhile: a third of a day is a day.
    'the next day' => ['2027-04-02 09:00', '2027-05-01', 89_000],
    'after six days' => ['2027-04-07 09:00', '2027-05-05', 84_000],
    'after the period' => ['2027-05-03 09:00', '2027-05-23', 60_000],
]);

it('gives the credit once when the plan changed meanwhile', function (Closure $did, int $worth) {
    ($this->buy)($this->small);
    $invoice = ($this->order)($this->studio);
    $did($this);
    ($this->pay)($invoice);
    expect($invoice->refresh()->worth)->toBe($worth);
})->with([
    'nothing' => [fn () => null, 90_000],
    'ended by staff' => [fn ($t) => Subscriptions::end($t->ana->id), 60_000],
    'another one from staff' => [fn ($t) => Subscriptions::start($t->ana->id, $t->large, Interval::Month), 60_000],
    'shortened' => [fn ($t) => Subscriptions::until($t->ana->id, Calendar::endOf('2027-04-11')), 70_000],
]);

it('never gives more than was paid by going up, down and up again', function () {
    $paid = $days = 0;
    // Each time they pay as late as they can, and take the next as soon as they can.
    foreach ([[$this->small, 0], [$this->studio, 6], [$this->large, 6]] as [$product, $wait]) {
        $invoice = ($this->order)($product);
        $this->travel($wait)->days();
        ($this->pay)($invoice);
        $paid += $invoice->total;
        $this->travel(3)->days();
    }
    $plan = ($this->plan)();
    // What they used, at the price of each, and what they still have.
    $used = 3 * 1_000 + 6 * 1_000 + 3 * 3_000 + 6 * 3_000 + 3 * (200_000 / 30);
    $left = Calendar::daysBetween(now(), $plan->ends_at) * (200_000 / 31);
    expect($used + $left)->toBeLessThanOrEqual($paid + 3 * (200_000 / 30));

    // Smaller is for after the period, so there is nothing to give back.
    ($this->as)('next', $this->small)->assertSessionHasNoErrors();
    expect(($this->plan)()->product_id)->toBe($this->large->id)->and(Invoice::query()->where('status', InvoiceStatus::Open)->exists())->toBeFalse();
});

it('is offered for more, or a year instead of a month, while something is left to pay', function () {
    ($this->buy)($this->studio);
    $offers = fn (): array => collect($this->actingAs($this->ana->fresh(), 'account')->get('/app/plan')->assertOk()->viewData('page')['props']['products'])
        ->mapWithKeys(fn (array $product): array => [$product['name'] => array_map(fn (array $option): string => "{$option['what']} {$option['interval']}", $product['options'])])->all();
    expect($offers())->toBe(['Small' => ['next month', 'next year'], 'Studio' => [], 'Large' => ['buy month']]);
    $this->studio->forceFill(['yearly_price' => 900_000])->save();
    $this->large->forceFill(['monthly_price' => 90_000])->save();
    expect($offers())->toBe(['Small' => ['next month', 'next year'], 'Studio' => ['buy year'], 'Large' => []]);
    ($this->as)('buy', $this->large)->assertSessionHasErrors('to');
    expect(fn () => ($this->order)($this->large))->toThrow(ValidationException::class);

    ($this->as)('buy', $this->studio, 'year')->assertSessionHasNoErrors();
    ($this->pay)();
    expect($offers()['Studio'])->toBe(['next month'])->and(($this->end)())->toBe('2028-04-01');
});

it('says on the page what comes off, and what there is to pay', function () {
    billing(['taxRate' => 1000]);
    ($this->buy)($this->small);
    $this->travelTo('2027-04-16 02:00');
    $large = collect($this->actingAs($this->ana->fresh(), 'account')->get('/app/plan')->viewData('page')['props']['products'])->firstWhere('name', 'Large');
    expect($large['prices'])->toBe([['interval' => 'month', 'price' => 200_000, 'shorter' => 0, 'credit' => 15_000, 'total' => 203_500]]);
    ($this->as)('buy', $this->large);
    expect(Invoice::query()->latest('id')->first()->total)->toBe(203_500);
});

it('waits with the renewal while they have to pay for something larger, and not longer', function () {
    ($this->buy)($this->small); // until 1 May
    $this->travelTo('2027-04-23 02:00');
    ($this->order)($this->studio); // until 30 April
    $this->artisan('saas:tick');
    expect(Invoice::query()->where('status', InvoiceStatus::Open)->sole()->renews)->toBeFalse();
    $this->travelTo('2027-05-01 02:00');
    $this->artisan('saas:tick');
    expect(Invoice::query()->where('status', InvoiceStatus::Open)->sole())->renews->toBeTrue()->total->toBe(30_000);
});
