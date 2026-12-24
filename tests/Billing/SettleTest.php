<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoicePaid;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;

/** What makes an invoice paid, whoever says that the money is there. */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    ($this->at)('2027-01-10 09:00');
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    billing(['taxRate' => 1100]);
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    $this->ana = user('Ana');
    /** Status, first and last day, and the invoice that paid it. */
    $this->plan = fn (): array => [
        ($plan = Subscription::query()->firstWhere('user_id', $this->ana->id))->status->value, Calendar::day($plan->starts_at), $plan->ends_at === null ? null : Calendar::day($plan->ends_at), $plan->invoice_id,
    ];
});

it('gives the plan for one period, and says so once, however often it runs', function () {
    Event::fake([InvoicePaid::class]);
    $payment = payment($this->ana);

    expect(SettlePayment::run($payment->id))->toBeTrue();
    $after = fn (): array => [($this->plan)(), Invoice::query()->sole()->toArray(), Payment::query()->sole()->toArray(), Activity::query()->count()];
    $before = $after();
    ($this->at)('2027-01-12 09:00');
    expect(SettlePayment::run($payment->id))->toBeFalse()->and($after())->toBe($before);

    $invoice = Invoice::query()->sole();
    expect(($this->plan)())->toBe(['active', '2027-01-10', '2027-02-10', $invoice->id])
        ->and([$invoice->status, Calendar::day($invoice->paid_at), Calendar::day($invoice->period_start), Calendar::day($invoice->period_end)])->toBe([InvoiceStatus::Paid, '2027-01-10', '2027-01-10', '2027-02-10'])
        ->and($payment->refresh()->status)->toBe(PaymentStatus::Paid)
        ->and(Saas::for($this->ana)->limit('sites'))->toBe(5);
    Notification::assertSentToTimes($this->ana, PaymentMail::class, 1);
    Notification::assertCount(1);
    Event::assertDispatchedTimes(InvoicePaid::class, 1);
    Event::assertDispatched(fn (InvoicePaid $event): bool => [$event->userId, $event->number, $event->plan, $event->total, $event->currency] === [$this->ana->id, 'INV/2027/0001', 'Studio', 111_000, 'IDR']);
    $line = Activity::query()->latest('id')->first();
    expect($line->note())->toBe('Invoice INV/2027/0001 was paid.')->and($line->subject_id)->toBe((string) $this->ana->id);
});

it('gives what the invoice says, not what the product says now', function () {
    $payment = payment($this->ana);
    Product::query()->sole()->forceFill(['name' => 'Else', 'monthly_price' => 9, 'yearly_price' => 5, 'includes' => ['sites' => 1], 'active' => false])->save();

    SettlePayment::run($payment->id);
    expect(Saas::for($this->ana)->limit('sites'))->toBe(5)->and(($this->plan)()[2])->toBe('2027-02-10');
});

it('lasts a year for the price of a year', function () {
    $invoice = Invoices::issue($this->ana->id, product(['sites' => 5], ['monthly_price' => 1, 'yearly_price' => 10])->id, Interval::Year);
    SettlePayment::run(Transfers::begin($invoice)->id);
    expect(($this->plan)())->toBe(['active', '2027-01-10', '2028-01-10', $invoice->id]);
});

it('leaves to a person what doesn\'t fit its invoice', function (Closure $spoil) {
    $payment = payment($this->ana);
    $spoil($payment);
    $before = Invoice::query()->orderBy('id')->get()->toArray();

    expect(SettlePayment::run($payment->id))->toBeFalse()->and($payment->refresh()->status)->toBe(PaymentStatus::Review)
        ->and(Subscription::query()->count())->toBe(0)->and(Invoice::query()->orderBy('id')->get()->toArray())->toBe($before);
    Notification::assertNothingSent();
})->with([
    'too little' => [fn (Payment $payment) => DB::table('saas_payments')->update(['amount' => $payment->amount - 1])],
    'too much' => [fn (Payment $payment) => DB::table('saas_payments')->update(['amount' => $payment->amount + 1])],
    'other money' => [fn () => DB::table('saas_payments')->update(['currency' => 'USD'])],
    'an invoice that was replaced' => [fn (Payment $payment) => Invoices::issue($payment->invoice->user_id, $payment->invoice->product_id, Interval::Month)],
]);

it('leaves to a person the second payment of a paid invoice', function () {
    $first = payment($this->ana);
    $second = Transfers::begin($first->invoice);
    SettlePayment::run($first->id);
    $plan = ($this->plan)();

    expect(SettlePayment::run($second->id))->toBeFalse()->and($second->refresh()->status)->toBe(PaymentStatus::Review)->and(($this->plan)())->toBe($plan);
});

it('follows on the period that ended when they are in grace, and else begins now', function (Closure $before, string $at, array $expected) {
    $before($this->ana);
    ($this->at)($at);
    $this->artisan('saas:tick')->assertSuccessful();
    $payment = payment($this->ana);
    SettlePayment::run($payment->id);
    expect(array_slice(($this->plan)(), 0, 3))->toBe($expected);
})->with([
    'in grace' => [fn ($ana) => Subscriptions::start($ana->id, product(['sites' => 2]), Interval::Month), '2027-02-13 09:00', ['active', '2027-01-10', '2027-03-10']],
    'after it ended' => [fn ($ana) => Subscriptions::start($ana->id, product(['sites' => 2]), Interval::Month), '2027-03-20 09:00', ['active', '2027-03-20', '2027-04-20']],
    'on trial' => [fn ($ana) => Subscriptions::trial($ana->id, product(['sites' => 2], ['monthly_price' => 5, 'trial_days' => 14]), Interval::Month), '2027-01-12 09:00', ['active', '2027-01-12', '2027-02-12']],
    'after a trial' => [fn ($ana) => Subscriptions::trial($ana->id, product(['sites' => 2], ['monthly_price' => 5, 'trial_days' => 14]), Interval::Month), '2027-01-25 00:05', ['active', '2027-01-25', '2027-02-25']],
]);

it('goes on with billing or plans turned off meanwhile', function (Closure $off) {
    $payment = payment($this->ana);
    $off();
    expect(SettlePayment::run($payment->id))->toBeTrue()->and(($this->plan)())->toBe(['active', '2027-01-10', '2027-02-10', $payment->invoice_id]);
})->with(['billing' => [fn () => billing(['billing' => false])], 'plans' => [fn () => rules(['plans' => false])]]);

it('is undone as a whole, and tells nobody, when what is around it fails', function () {
    Event::fake([InvoicePaid::class]);
    $payment = payment($this->ana);
    foreach ([
        fn () => SettlePayment::run($payment->id, fn () => throw new RuntimeException('Full')),
        fn () => DB::transaction(fn () => SettlePayment::run($payment->id) && throw new RuntimeException('Full')),
    ] as $fails) {
        expect($fails)->toThrow(RuntimeException::class);
        expect($payment->refresh()->status)->toBe(PaymentStatus::Pending)->and(Invoice::query()->sole()->status)->toBe(InvoiceStatus::Open)->and(Subscription::query()->count())->toBe(0);
    }
    Event::assertNotDispatched(InvoicePaid::class);
    Notification::assertNothingSent();
});

it('stays paid when an app\'s listener or the mail server fails', function () {
    Event::listen(InvoicePaid::class, fn () => throw new RuntimeException('Broken'));
    Notification::swap(new ChannelManager(app()));
    config(['mail.default' => 'smtp', 'mail.mailers.smtp.host' => '127.0.0.1', 'mail.mailers.smtp.port' => 1, 'queue.default' => 'sync']);
    $payment = payment($this->ana);
    expect(SettlePayment::run($payment->id))->toBeTrue()->and(($this->plan)()[0])->toBe('active');
});

it('never makes a paid payment anything else, or changes what it is for', function () {
    $payment = payment($this->ana);
    foreach (['amount' => 1, 'currency' => 'USD', 'invoice_id' => 9, 'reference' => 'x', 'method' => 'x'] as $column => $value) {
        expect(fn () => $payment->fresh()->forceFill([$column => $value])->save())->toThrow(LogicException::class);
    }
    SettlePayment::run($payment->id);
    expect(fn () => $payment->fresh()->forceFill(['status' => PaymentStatus::Failed])->save())->toThrow(LogicException::class, 'stays that');
});
