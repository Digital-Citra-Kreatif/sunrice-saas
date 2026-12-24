<?php

declare(strict_types=1);

use Illuminate\Database\DeadlockException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Renewals;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\Tick;

/* A period that ends, and more than one thing that happens to it at the same moment. */
beforeEach(function () {
    raceBilling();
    Notification::fake();
    Storage::fake('local');
    $this->olga = user('Olga', ['email' => 'olga@race.example.com']);
    $this->studio = product(['sites' => 5], ['monthly_price' => 100_000]);
    $this->large = product(['sites' => 9], ['name' => 'Large', 'monthly_price' => 400_000]);
    $this->paid = Transfers::begin(Invoices::issue($this->olga->id, $this->studio->id, Interval::Month));
    SettlePayment::run($this->paid->id);
    $this->ends = Calendar::endOf(Calendar::day(now()->addDays(3)));
    Subscriptions::until($this->olga->id, $this->ends);
    $this->plan = fn (): Subscription => Subscription::query()->where('user_id', $this->olga->id)->sole();
    $this->open = fn () => Invoice::query()->where('user_id', $this->olga->id)->where('status', InvoiceStatus::Open);
    $this->isClean = fn (array $results) => expect($results)->not->toContain(QueryException::class)->not->toContain(DeadlockException::class)->not->toContain('');
});

afterEach(function () {
    if (isset($this->olga)) {
        DB::table('sunrice_activity')->where('subject_type', 'customer')->where('subject_id', $this->olga->id)->delete();
        DB::table('saas_subscriptions')->where('user_id', $this->olga->id)->delete();
    }
});

it('makes one invoice for the next period however many ticks run', function (string $table) {
    $id = $table === 'users' ? $this->olga->id : ($this->plan)()->id;
    $results = $this->race($table, $id, array_fill(0, 8, fn () => Renewals::run() === 0 || throw new RuntimeException));

    ($this->isClean)($results);
    expect(array_unique($results))->toBe(['ok'])->and(Invoice::query()->where('user_id', $this->olga->id)->where('renews', true)->count())->toBe(1)
        ->and(Payment::query()->where('invoice_id', ($this->open)()->sole()->id)->count())->toBe(1);
})->with(['users', 'saas_subscriptions']);

it('starts what was paid early once however many ticks run', function () {
    Renewals::run();
    SettlePayment::run(Transfers::last(($this->open)()->sole())->id);
    DB::table('saas_subscriptions')->where('user_id', $this->olga->id)->update(['ends_at' => now('UTC')->subMinute()]);
    ($this->isClean)($this->race('users', $this->olga->id, array_fill(0, 6, fn () => app(Tick::class)->run())));

    $plan = ($this->plan)();
    expect($plan->next_invoice_id)->toBeNull()->and($plan->ends_at->lessThan(now()->addDays(33)))->toBeTrue()->and($plan->invoice_id)->not->toBe($this->paid->invoice_id);
});

it('gives every day that was paid when they pay, cancel and buy, staff move the end and the tick runs at once', function (int $round) {
    Renewals::run();
    $renewal = ($this->open)()->sole();
    Transfers::submit($renewal, picture());
    $results = $this->race('users', $this->olga->id, [
        fn () => SettlePayment::run(Transfers::last($renewal)->id),
        fn () => Subscriptions::next($this->olga->id, cancel: true),
        fn () => Subscriptions::until($this->olga->id, Calendar::endOf(Calendar::day(now()->addDays(5)))),
        fn () => app(Tick::class)->run(),
        fn () => Invoices::issue($this->olga->id, $this->large->id, Interval::Month),
        fn () => Renewals::run(),
    ]);

    ($this->isClean)($results);
    // They sent a proof, so the invoice stays, and whoever pays it gets the period.
    expect($renewal->refresh()->status)->toBe(InvoiceStatus::Paid)->and(($this->plan)()->next_invoice_id)->toBe($renewal->id)->and(($this->open)()->count())->toBeLessThanOrEqual(1);
})->with([1, 2]);

it('gives a credit once, whichever of two payments comes first', function () {
    Renewals::run();
    $renewal = Transfers::last(($this->open)()->sole());
    $results = $this->race('users', $this->olga->id, [
        fn () => SettlePayment::run($renewal->id) || throw new RuntimeException,
        fn () => SettlePayment::run(Transfers::begin(Invoices::issue($this->olga->id, $this->large->id, Interval::Month))->id) || throw new RuntimeException,
    ]);

    ($this->isClean)($results);
    $plan = ($this->plan)();
    $large = Invoice::query()->where('user_id', $this->olga->id)->where('product_id', $this->large->id)->sole();
    $isFirst = $renewal->refresh()->status === PaymentStatus::Paid;
    expect($plan->invoice_id)->toBe($large->id)->and($plan->next_invoice_id)->toBeNull()
        ->and($renewal->invoice->credited)->toBe($isFirst ? 100_000 : 0)
        ->and($large->credit)->toBe(Invoice::query()->where('user_id', $this->olga->id)->sum('credited') + 0);
});

it('sells nothing that staff stopped selling at that moment', function () {
    $input = ['version' => Subscription::version(Subscription::of($this->olga->id)), 'product' => $this->large->id, 'interval' => 'month'];
    // They have seen that it is for sale, and wait for the product while it is changed.
    $results = $this->raceAfter('saas_products', $this->large->id, fn () => DB::table('saas_products')->where('id', $this->large->id)->update(['active' => false]), [
        fn () => app(OwnPlan::class)->change($this->olga, 'buy', $input),
    ]);

    expect($results)->toBe([ValidationException::class])->and(Invoice::query()->where('user_id', $this->olga->id)->count())->toBe(1);
});
