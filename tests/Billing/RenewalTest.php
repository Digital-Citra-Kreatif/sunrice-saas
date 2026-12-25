<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceDetails;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Renewals;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Mail\InvoiceMail;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;

/** The next period: its invoice, the mails about it, and when it begins (SPEC 6.4). */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    $this->tick = function (string ...$moments): void {
        foreach ($moments as $moment) {
            ($this->at)($moment);
            $this->artisan('saas:tick')->assertSuccessful();
        }
    };
    ($this->at)('2027-01-31 23:59');
    Notification::fake();
    Storage::fake('local');
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    $this->ana = user('Ana');
    $this->studio = product(['sites' => 5], ['monthly_price' => 100_000, 'yearly_price' => 1_000_000, 'trial_days' => 14]);
    $this->small = product(['sites' => 2], ['name' => 'Small', 'monthly_price' => 40_000]);
    $this->plan = fn (): Subscription => Subscription::query()->firstWhere('user_id', $this->ana->id);
    /** Status, and until when. */
    $this->has = fn (): array => [($plan = ($this->plan)())->status->value, Calendar::day($plan->end() ?? $plan->ends_at)];
    $this->open = fn (): ?Invoice => Invoice::query()->where('user_id', $this->ana->id)->where('status', InvoiceStatus::Open)->first();
    $this->pay = fn (?Invoice $invoice = null): bool => SettlePayment::run(Transfers::last($invoice ?? ($this->open)())->id);
    $this->prove = fn () => Transfers::submit(($this->open)(), picture());
    /** The mails about paying that were sent since the last time, in order. */
    $this->mails = function (): array {
        $sent = Notification::sent($this->ana, InvoiceMail::class)->map(fn (InvoiceMail $mail): int => (fn (): int => $this->about)->call($mail))->all();
        Notification::fake();

        return $sent;
    };
    SettlePayment::run(Transfers::begin(Invoices::issue($this->ana->id, $this->studio->id, Interval::Month))->id); // until 28 February
});

it('has an invoice seven days before the end, and the next period begins when this one is over', function () {
    ($this->tick)('2027-02-20 23:59');
    expect(($this->open)())->toBeNull();
    ($this->tick)('2027-02-21 00:00', '2027-02-21 00:05');
    $invoice = ($this->open)();
    expect([$invoice->total, $invoice->renews, Calendar::day($invoice->due_at), Payment::query()->where('invoice_id', $invoice->id)->count()])->toBe([100_000, true, '2027-02-28', 1]);

    ($this->at)('2027-02-22 09:00');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-02-28'])->and($invoice->refresh()->period_start)->toBeNull();
    $this->studio->forceFill(['includes' => ['sites' => 1], 'monthly_price' => 9])->save(); // It was paid as it was.
    ($this->tick)('2027-02-28 23:59');
    expect(($this->plan)()->invoice_id)->not->toBe($invoice->id);

    // Here it is March, in UTC still February. And after February comes the 31st again.
    ($this->tick)('2027-03-01 00:01');
    $plan = ($this->plan)();
    expect(($this->has)())->toBe(['active', '2027-03-31'])->and([$plan->invoice_id, $plan->next_invoice_id, $plan->includes])->toBe([$invoice->id, null, ['sites' => 5]])
        ->and([Calendar::day($invoice->refresh()->period_start), Calendar::day($invoice->period_end)])->toBe(['2027-03-01', '2027-03-31']);
    $this->studio->forceFill(['includes' => ['sites' => 5], 'monthly_price' => 100_000])->save();
    ($this->tick)('2027-03-24 08:00');
    ($this->pay)();
    ($this->tick)('2027-04-01 08:00');
    expect(($this->has)())->toBe(['active', '2027-04-30']);
});

it('sends each mail once, to the owner of the plan and nobody else', function () {
    $ben = user('Ben');
    admit($ben, workspaces()->create($this->ana, 'Bakery'));
    ($this->mails)();
    foreach ([
        '2027-02-20' => [], '2027-02-21' => [Renewals::ISSUED], '2027-02-26' => [], '2027-02-27' => [Renewals::ENDS], '2027-02-28' => [], '2027-03-01' => [Renewals::GRACE],
        '2027-03-06' => [], '2027-03-07' => [Renewals::LAST_DAY], '2027-03-08' => [], '2027-03-09' => [], '2027-03-20' => [],
    ] as $day => $expected) {
        ($this->tick)("{$day} 00:01", "{$day} 00:06", "{$day} 23:58");
        Notification::assertNothingSentTo($ben);
        expect(($this->mails)())->toBe($expected, $day);
    }
    expect(($this->has)())->toBe(['ended', '2027-02-28'])->and(Invoice::query()->count())->toBe(2);
});

it('sends one mail after a scheduler that stood still', function (string $last, string $at, array $mails, array $has) {
    ($this->tick)($last);
    ($this->mails)();
    ($this->tick)($at, $at);
    expect(($this->mails)())->toBe($mails)->and(($this->has)())->toBe($has)->and(Invoice::query()->where('status', InvoiceStatus::Open)->count())->toBe(1);
})->with([
    'a week, over the invoice and the reminder' => ['2027-02-20 12:00', '2027-02-27 12:00', [Renewals::ENDS], ['active', '2027-02-28']],
    'over the end, before there was an invoice' => ['2027-02-20 12:00', '2027-03-04 12:00', [Renewals::GRACE], ['grace', '2027-03-11']],
    'over the end, with an invoice' => ['2027-02-22 12:00', '2027-03-04 12:00', [Renewals::GRACE], ['grace', '2027-03-11']],
    'over the last day of grace' => ['2027-03-01 00:05', '2027-03-08 12:00', [Renewals::LAST_DAY], ['grace', '2027-03-08']],
]);

it('says nothing to who paid, cancelled or sent a proof', function (Closure $did) {
    ($this->tick)('2027-02-21 08:00');
    $did($this);
    ($this->mails)();
    ($this->tick)('2027-02-27 08:00', '2027-02-28 08:00', '2027-03-01 08:00', '2027-03-07 08:00');
    expect(($this->mails)())->toBe([])->and(Invoice::query()->count())->toBe(2);
})->with([
    'paid' => [fn ($t) => ($t->pay)()],
    'cancelled' => [fn ($t) => Subscriptions::next($t->ana->id, cancel: true)],
    'a proof' => [fn ($t) => ($t->prove)()],
]);

it('takes a mail back that is no longer true when it is sent', function (Closure $did, bool $sent) {
    Notification::swap(new ChannelManager(app()));
    ($this->tick)('2027-02-21 08:00');
    $mail = new InvoiceMail(($this->open)());
    $did($this);
    expect($mail->shouldSend($this->ana))->toBe($sent);
})->with([
    'nothing happened' => [fn () => null, true],
    'paid' => [fn ($t) => ($t->pay)(), false],
    'a proof' => [fn ($t) => ($t->prove)(), false],
    'cancelled' => [fn ($t) => Subscriptions::next($t->ana->id, cancel: true), false],
]);

it('says in the mail what ends, when, and what there is to pay', function () {
    $this->studio->forceFill(['name' => 'Studio *Pro*'])->save();
    ($this->tick)('2027-02-21 08:00');
    $said = fn (): string => (new InvoiceMail(($this->open)()->refresh()))->toMail()->render()->toHtml();
    expect($said())->toContain('Studio *Pro*', '28 February 2027', 'INV/2027/0002', '100,000', 'http://localhost/app/invoices/'.($this->open)()->id);
    ($this->tick)('2027-02-27 08:00');
    expect($said())->toContain('is not paid yet');
    ($this->tick)('2027-03-01 08:00');
    expect($said())->toContain('8 March 2027');
    app()->setLocale('id');
    expect($said())->toContain('Rp')->not->toContain('period of', 'is not paid yet', 'Did you transfer');
});

/* Nobody pays twice for the same days, loses days they paid, or gets days without paying. */

it('keeps every day that was paid early', function (Closure $did, array $expected) {
    ($this->tick)('2027-02-21 08:00');
    ($this->pay)();
    $did($this);
    ($this->tick)('2027-02-28 12:00', '2027-03-01 00:01');
    expect([...($this->has)(), ($this->plan)()->cancelled_at !== null])->toBe($expected)->and(Invoice::query()->count())->toBe(2);
})->with([
    'nothing else happened' => [fn () => null, ['active', '2027-03-31', false]],
    'cancelled' => [fn ($t) => Subscriptions::next($t->ana->id, cancel: true), ['active', '2027-03-31', true]],
    'cancelled, and not after all' => [function ($t) {
        Subscriptions::next($t->ana->id, cancel: true);
        Subscriptions::next($t->ana->id);
    }, ['active', '2027-03-31', false]],
    'a smaller product since' => [fn ($t) => $t->studio->forceFill(['active' => false, 'monthly_price' => null, 'includes' => []])->save(), ['active', '2027-03-31', false]],
    'extended by staff' => [fn ($t) => Subscriptions::until($t->ana->id, Calendar::endOf('2027-03-10')), ['active', '2027-03-10', false]],
    'shortened by staff' => [fn ($t) => Subscriptions::until($t->ana->id, Calendar::endOf('2027-02-22')), ['active', '2027-03-22', false]],
    'ended by staff, and started again' => [function ($t) {
        Subscriptions::end($t->ana->id);
        Subscriptions::renew($t->ana->id);
    }, ['active', '2027-03-21', false]],
    'another plan by staff first' => [fn ($t) => Subscriptions::start($t->ana->id, $t->small, Interval::Month), ['active', '2027-03-21', false]],
]);

it('begins what was paid early after the days that staff gave, and after a pause', function () {
    ($this->tick)('2027-02-21 08:00');
    ($this->pay)();
    Subscriptions::until($this->ana->id, Calendar::endOf('2027-03-10'));
    ($this->tick)('2027-03-11 08:00');
    expect(($this->has)())->toBe(['active', '2027-04-10']);

    ($this->tick)('2027-04-05 08:00');
    ($this->pay)();
    config(['sunrice-saas.multi_tenant' => false]);
    $this->artisan('saas:off')->assertSuccessful();
    ($this->at)('2027-07-05 08:00'); // 91 days
    config(['sunrice-saas.multi_tenant' => true]);
    ($this->tick)('2027-07-05 08:00');
    $this->artisan('saas:on', ['--keep' => true])->assertSuccessful();
    expect(($this->has)())->toBe(['active', '2027-07-10'])->and(Calendar::day(($this->plan)()->nextEnd()))->toBe('2027-08-10');
    ($this->tick)('2027-07-11 08:00');
    expect(($this->has)())->toBe(['active', '2027-08-10']);
});

it('ends what was cancelled after the days that were paid early, without grace or an invoice', function () {
    ($this->tick)('2027-02-21 08:00');
    ($this->pay)();
    Subscriptions::next($this->ana->id, cancel: true);
    ($this->tick)('2027-03-01 08:00', '2027-03-25 08:00', '2027-04-01 00:05');
    expect(($this->has)())->toBe(['ended', '2027-03-31'])->and(Invoice::query()->count())->toBe(2);
});

it('voids the invoice of a next period that will not come like that, and issues the right one', function (Closure $did, ?array $expected) {
    ($this->tick)('2027-02-21 08:00');
    $old = ($this->open)();
    $did($this);
    expect($old->refresh()->status)->toBe(InvoiceStatus::Void)->and(Transfers::last($old)->status)->toBe(PaymentStatus::Failed);
    ($this->tick)('2027-02-21 08:05', '2027-02-21 08:10');
    $new = ($this->open)();
    expect($new === null ? null : [$new->product['name'], $new->total])->toBe($expected)->and(Invoice::query()->count())->toBe($expected === null ? 2 : 3);
})->with([
    'cancelled' => [fn ($t) => Subscriptions::next($t->ana->id, cancel: true), null],
    'something smaller' => [fn ($t) => Subscriptions::next($t->ana->id, $t->small, Interval::Month), ['Small', 40_000]],
    'a free plan' => [fn ($t) => Subscriptions::next($t->ana->id, product([], ['monthly_price' => 0]), Interval::Month), null],
    'the end moved, and still soon' => [fn ($t) => Subscriptions::until($t->ana->id, Calendar::endOf('2027-02-25')), ['Studio', 100_000]],
    'the end moved to later' => [fn ($t) => Subscriptions::until($t->ana->id, Calendar::endOf('2027-05-25')), null],
    'no end any more' => [fn ($t) => Subscriptions::until($t->ana->id, null), null],
    'another plan by staff' => [fn ($t) => Subscriptions::start($t->ana->id, $t->small, Interval::Month), null],
    'ended by staff' => [fn ($t) => Subscriptions::end($t->ana->id), null],
]);

it('stays the invoice it is when staff give more days of grace', function () {
    ($this->tick)('2027-02-21 08:00', '2027-03-01 08:00');
    Subscriptions::until($this->ana->id, Calendar::endOf('2027-03-20'));
    ($this->tick)('2027-03-01 08:05');
    expect(Invoice::query()->count())->toBe(2)->and(($this->open)())->not->toBeNull();
});

it('takes a payment that was under way when they cancelled, as the period they paid', function () {
    ($this->tick)('2027-02-21 08:00');
    ($this->prove)();
    Subscriptions::next($this->ana->id, cancel: true);
    ($this->tick)('2027-03-03 08:00');
    // Cancelled has no grace. But they did their part, and nobody has looked.
    expect(($this->has)()[0])->toBe('grace');
    ($this->pay)();
    expect([...($this->has)(), ($this->plan)()->cancelled_at !== null])->toBe(['active', '2027-03-31', true]);
});

it('says to a person that there is no next period to pay for', function (Closure $did) {
    ($this->tick)('2027-02-21 08:00');
    ($this->prove)();
    $did($this);
    $before = ($this->plan)()->getRawOriginal();
    expect(($this->pay)())->toBeFalse()->and(($this->plan)()->getRawOriginal())->toBe($before)->and(($this->open)())->not->toBeNull();
})->with([
    'staff took the end away' => [fn ($t) => Subscriptions::until($t->ana->id, null)],
    'staff gave a plan without an end' => [fn ($t) => Subscriptions::start($t->ana->id, $t->small, Interval::Month, forever: true)],
]);

it('is for the price and the tax of the day it was issued', function () {
    ($this->tick)('2027-02-21 08:00');
    $this->studio->forceFill(['monthly_price' => 300_000])->save();
    billing(['taxRate' => 1100]);
    ($this->tick)('2027-02-22 08:00');
    expect(($this->open)()->total)->toBe(100_000)->and(($this->pay)())->toBeTrue();
    ($this->tick)('2027-03-01 08:00', '2027-03-24 08:00');
    expect(($this->open)()->total)->toBe(333_000);
});

it('goes on for who has a plan that is no longer sold, and not without a price', function () {
    $this->studio->forceFill(['active' => false])->save();
    ($this->tick)('2027-02-21 08:00');
    expect(($this->open)()->total)->toBe(100_000);
    ($this->pay)();
    $this->studio->forceFill(['monthly_price' => null])->save();
    ($this->tick)('2027-03-01 08:00', '2027-03-25 08:00', '2027-04-01 08:00');
    expect(($this->open)())->toBeNull()->and(($this->has)()[0])->toBe('grace');
});

it('is made out to who the last one was, at the address of now', function () {
    $invoice = Invoices::issue($this->ana->id, $this->studio->id, Interval::Year, ['name' => 'CV Roti', 'address' => 'Jalan Roti 1', 'tax_number' => '02.2']);
    DB::table('users')->where('id', $this->ana->id)->update(['email' => 'new@example.com']);
    Invoices::void($invoice);
    ($this->tick)('2027-02-21 08:00');
    expect(($this->open)()->customer)->toEqual(['name' => 'CV Roti', 'email' => 'new@example.com', 'address' => 'Jalan Roti 1', 'tax_number' => '02.2']);
});

it('is made out to the invoice details they filled in since', function () {
    $invoice = Invoices::issue($this->ana->id, $this->studio->id, Interval::Year, ['name' => 'CV Roti', 'address' => 'Jalan Roti 1', 'tax_number' => '02.2']);
    Invoices::void($invoice);
    InvoiceDetails::save($this->ana->id, ['name' => 'PT Roti', 'address' => '', 'tax_number' => '03.3']);
    ($this->tick)('2027-02-21 08:00');
    expect(($this->open)()->customer)->toEqual(['name' => 'PT Roti', 'email' => 'ana@example.com', 'address' => '', 'tax_number' => '03.3'])
        ->and($invoice->refresh()->customer['name'])->toBe('CV Roti');
});

it('counts from now when it is paid after the end, less the eight days of grace, and not at all once it is void', function (string $at, bool $settles, array $expected) {
    ($this->tick)('2027-02-21 08:00', '2027-03-01 00:05', '2027-03-09 00:05');
    $payment = Transfers::last(($this->open)());
    ($this->tick)($at);
    expect(SettlePayment::run($payment->id))->toBe($settles)->and(($this->has)())->toBe($expected)->and($payment->refresh()->status)->toBe($settles ? PaymentStatus::Paid : PaymentStatus::Review);
})->with([
    'ended' => ['2027-03-10 08:00', true, ['active', '2027-04-02']],
    'on the thirtieth day after it was due' => ['2027-03-30 23:58', true, ['active', '2027-04-22']],
    'after that' => ['2027-03-31 00:05', false, ['ended', '2027-02-28']],
]);

it('counts days where the staff are, also while the clock of the app goes to summer time', function () {
    date_default_timezone_set('America/New_York'); // On 14 March.
    try {
        $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta')->setTimezone('America/New_York'));
        ($this->at)('2027-03-10 00:30');
        Subscriptions::trial($this->ana->id, $this->studio, Interval::Month);
        expect(($this->has)())->toBe(['trialing', '2027-03-24']);

        Subscriptions::start($this->ana->id, $this->studio, Interval::Month)->forceFill(['ends_at' => Calendar::endOf('2027-03-09')])->save();
        Subscriptions::expire($this->ana->id);
        expect(Calendar::day(($this->plan)()->grace_ends_at))->toBe('2027-03-17');

        $open = invoice(user('Ben'));
        $open->forceFill(['paused_at' => now()])->save();
        $open->forceFill(['due_at' => Calendar::endOf('2027-03-01'), 'paused_at' => null])->save();
        foreach (['2027-03-31 23:58' => InvoiceStatus::Open, '2027-04-01 00:05' => InvoiceStatus::Void] as $moment => $status) {
            ($this->at)($moment);
            $this->artisan('saas:tick')->assertSuccessful();
            expect($open->refresh()->status)->toBe($status);
        }
    } finally {
        date_default_timezone_set('UTC');
    }
});

it('counts from the old end when it is paid in grace', function () {
    ($this->tick)('2027-02-21 08:00', '2027-03-01 08:00');
    ($this->at)('2027-03-06 08:00');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-03-31']);
});

it('counts from the old end when it is paid before the tick saw it', function () {
    ($this->tick)('2027-02-21 08:00');
    ($this->at)('2027-03-01 08:00');
    expect(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-03-31']);
    ($this->tick)('2027-03-01 08:05');
    expect(($this->has)())->toBe(['active', '2027-03-31']);
});

it('keeps an invoice that somebody looks at, however old', function () {
    ($this->tick)('2027-02-21 08:00');
    ($this->prove)();
    ($this->tick)('2027-06-01 08:00');
    expect(($this->has)()[0])->toBe('grace')->and(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-07-01']); // All of March has passed.
});

it('has an invoice for after a trial, which costs none of its days', function (int $days, string $issued) {
    $this->studio->forceFill(['trial_days' => $days])->save();
    $this->ana = user('Ben');
    ($this->at)('2027-01-10 09:00');
    Subscriptions::trial($this->ana->id, $this->studio, Interval::Month);
    ($this->tick)("{$issued} 08:00");
    expect(($this->open)()?->total)->toBe(100_000)->and(Invoice::query()->where('user_id', $this->ana->id)->count())->toBe(1);
    ($this->pay)();
    expect(($this->has)()[0])->toBe('trialing');
    ($this->tick)('2027-01-25 08:00');
    expect(($this->has)())->toBe(['active', Calendar::day(CarbonImmutable::parse('2027-02-10')->addDays($days))]);
})->with(['two weeks' => [14, '2027-01-17'], 'a few days: on the first' => [3, '2027-01-10']]);

it('does not end a trial whose invoice somebody looks at, and lets the period follow on it', function () {
    $this->ana = user('Ben');
    ($this->at)('2027-01-17 09:00');
    Subscriptions::trial($this->ana->id, $this->studio, Interval::Month); // until 31 January
    ($this->tick)('2027-01-25 08:00');
    ($this->prove)();
    ($this->tick)('2027-02-01 00:05', '2027-02-04 08:00');
    expect(($this->has)()[0])->toBe('grace');
    ($this->pay)();
    expect(($this->has)())->toBe(['active', '2027-02-28']);
    ($this->tick)('2027-02-22 08:00');
    ($this->pay)();
    ($this->tick)('2027-03-01 08:00');
    expect(($this->has)())->toBe(['active', '2027-03-31']);
});

it('also renews a plan that staff gave until a day, and none without an end', function () {
    Subscriptions::start(($ben = user('Ben'))->id, $this->small, Interval::Month);
    Subscriptions::start(($sue = user('Sue'))->id, $this->small, Interval::Month, forever: true);
    ($this->tick)('2027-02-21 08:00');
    expect(Invoice::query()->where('user_id', $ben->id)->sole()->total)->toBe(40_000)->and(Invoice::query()->where('user_id', $sue->id)->exists())->toBeFalse();
});

it('makes none while there is no way to pay, and one in grace once there is', function () {
    billing(['bankTransfer' => false]);
    ($this->tick)('2027-02-21 08:00', '2027-03-01 08:00');
    expect(Invoice::query()->count())->toBe(1)->and(($this->has)())->toBe(['active', '2027-02-28']);
    ($this->mails)();
    billing();
    ($this->tick)('2027-03-02 08:00');
    expect(($this->mails)())->toBe([Renewals::GRACE])->and(($this->pay)())->toBeTrue()->and(($this->has)())->toBe(['active', '2027-03-31']);
});

it('follows the settings of the staff', function () {
    billing(['daysToPay' => 30]);
    rules(['plans' => true, 'renewalDays' => 14, 'reminderDays' => 3]);
    ($this->mails)();
    ($this->tick)('2027-02-13 08:00');
    expect(($this->open)())->toBeNull();
    ($this->tick)('2027-02-14 08:00');
    expect(Calendar::day(($this->open)()->due_at))->toBe('2027-03-16')->and(($this->mails)())->toBe([Renewals::ISSUED]);
    ($this->tick)('2027-02-24 08:00');
    expect(($this->mails)())->toBe([]);
    ($this->tick)('2027-02-25 08:00');
    expect(($this->mails)())->toBe([Renewals::ENDS]);
});

it('goes on for the others when it fails for one, and after a mail server that fails', function () {
    foreach (['Ben', 'Sue'] as $name) {
        Subscriptions::start(user($name)->id, $this->small, Interval::Month);
    }
    $ben = Subscription::query()->skip(1)->first()->user_id;
    Notification::swap(new ChannelManager(app()));
    config(['mail.default' => 'broken']);
    Invoice::creating(function (Invoice $invoice) use ($ben): void {
        $invoice->user_id === $ben && throw new RuntimeException('Full');
    });
    try {
        ($this->at)('2027-02-21 08:00');
        $this->artisan('saas:tick')->assertFailed();
    } finally {
        Invoice::flushEventListeners();
        Invoice::clearBootedModels();
    }
    expect(Invoice::query()->where('renews', true)->pluck('user_id')->all())->toBe([$this->ana->id, $ben + 1]);
    ($this->tick)('2027-02-21 08:05');
    expect(Invoice::query()->where('user_id', $ben)->count())->toBe(1);
});

it('says when a period that was paid early begins', function () {
    ($this->tick)('2027-02-21 08:00');
    ($this->pay)();
    $mail = (new PaymentMail(Payment::query()->latest('id')->first()))->toMail()->render()->toHtml();
    expect($mail)->toContain('It starts when the one you have ends');
});

it('is not chosen away while somebody looks at it, or once it is paid', function (Closure $did) {
    ($this->tick)('2027-02-21 08:00');
    $did($this);
    $this->actingAs($this->ana->fresh(), 'account');
    $this->post('/app/plan/next', ['version' => Subscription::version(($this->plan)()), 'product' => $this->small->id, 'interval' => 'month'])->assertSessionHasErrors('to');
    $this->post('/app/plan/cancel', ['version' => Subscription::version(($this->plan)())])->assertSessionHasNoErrors();
})->with(['a proof' => [fn ($t) => ($t->prove)()], 'paid' => [fn ($t) => ($t->pay)()]]);

it('does not undo a choice while somebody looks at the payment for it', function () {
    Subscriptions::next($this->ana->id, $this->small, Interval::Month);
    ($this->tick)('2027-02-21 08:00');
    ($this->prove)();
    $this->actingAs($this->ana->fresh(), 'account')->post('/app/plan/keep', ['version' => Subscription::version(($this->plan)())])->assertSessionHasErrors('to');
});

it('reminds after a proof that was rejected', function () {
    ($this->tick)('2027-02-21 08:00');
    ($this->prove)();
    ($this->mails)();
    ($this->tick)('2027-02-27 08:00');
    expect(($this->mails)())->toBe([]);
    Transfers::last(($this->open)())->forceFill(['status' => PaymentStatus::Failed])->save();
    ($this->tick)('2027-02-27 08:05');
    expect(($this->mails)())->toBe([Renewals::ENDS]);
});

it('asks nothing any more for a plan that costs nothing by the time it ends', function () {
    Subscriptions::start($this->ana->id, $this->small, Interval::Month); // until 28 February
    ($this->tick)('2027-02-21 08:00');
    $this->small->forceFill(['monthly_price' => 0])->save();
    ($this->tick)('2027-03-01 00:05');
    expect(($this->has)())->toBe(['active', '2027-03-31'])->and(($this->open)())->toBeNull();
});

it('takes no second payment for the same period', function () {
    ($this->tick)('2027-02-21 08:00');
    ($this->pay)();
    $again = Invoices::issue($this->ana->id, $this->studio->id, Interval::Month, renews: ($this->plan)());
    Transfers::begin($again);
    expect(($this->pay)($again))->toBeFalse()->and(Transfers::last($again)->status)->toBe(PaymentStatus::Review);
});

it('makes none for who keeps changing what comes next, until the hour is over', function () {
    ($this->at)('2027-02-21 08:00');
    foreach (range(1, 11) as $_) {
        Invoices::count($this->ana->id);
    }
    ($this->tick)('2027-02-21 08:05');
    expect(($this->open)())->toBeNull();
    ($this->tick)('2027-02-21 09:05');
    expect(($this->open)())->not->toBeNull();
});
