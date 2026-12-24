<?php

declare(strict_types=1);

use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Credit;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Refund;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Mail\MidtransMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;

/** Money that changes after it came, or beside the usual way: staff always hear of it, and can always end it. */
beforeEach(function () {
    billing(['midtrans' => true, 'proofEmail' => 'finance@example.com']);
    app()->forgetScopedInstances();
    $this->olga = user('Olga');
    $this->rina = staff('Rina', 'saas.payments.view', 'saas.payments.review', 'saas.payments.refund');
    $this->opened = function (Invoice $invoice): Payment {
        Midtrans::open($invoice, 'https://kelas.example.com/back');

        return Payment::query()->where('invoice_id', $invoice->id)->where('method', 'midtrans')->latest('id')->first();
    };
    $this->payment = ($this->opened)($this->invoice = payment($this->olga)->invoice);
    $this->says = function (string $status, array $more = [], ?Payment $payment = null): void {
        $this->midtrans->is($order = ($payment ?? $this->payment)->reference, $status, $more);
        $this->postJson('/saas/midtrans', $this->midtrans->message($order))->assertOk();
    };
    /** Midtrans has another transaction for the same order, and says so. */
    $this->saysOther = function (string $status, array $more = []): void {
        $this->midtrans->orders['other'] = [...$this->midtrans->orders[$this->payment->reference], 'order_id' => $this->payment->reference, 'transaction_id' => 'mt-other', 'transaction_status' => $status, ...$more];
        $this->postJson('/saas/midtrans', $this->midtrans->message('other'))->assertOk();
    };
    $this->sent = fn (): int => Notification::sent(new AnonymousNotifiable, MidtransMail::class)->count();
    $this->credit = fn (): int => Credit::sum(Credit::of(Subscription::of($this->olga->id), 'IDR', 0, false));
    $this->notices = fn (): string => implode(' ', array_column($this->actingAs($this->rina, 'web')->get('/admin')->assertOk()->original->getData()['page']['props']['notices'] ?? [], 'text'));
    $this->record = fn (Payment $payment, int $amount, array $more = []) => app(StaffChanges::class)->refund($this->rina, $payment->refresh(), ['amount' => $amount, 'refunded' => $payment->refunded_amount, 'reason' => 'Midtrans says so', 'confirmed' => [], 'end' => false, ...$more]);
    $this->decide = fn (bool $approve, string $note = 'Midtrans lost it') => app(StaffChanges::class)->payment($this->rina, $this->payment->refresh(), $approve, ['note' => $note]);
    $this->follow = function (int $minutes): void {
        $this->travel($minutes)->minutes();
        $this->midtrans->asked = [];
        $this->artisan('saas:midtrans');
    };
});

it('tells staff once when money of a paid plan goes back, and gives no credit for it until they recorded it', function (string $status, array $more, int $back) {
    ($this->says)('settlement');
    expect(($this->credit)())->toBeGreaterThan(90_000)->and(($this->notices)())->not->toContain('went back');
    ($this->says)($status, $more);
    ($this->says)($status, $more);

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid)->and(Subscription::query()->sole()->status)->toBe(SubscriptionStatus::Active)->and(Midtrans::came($this->payment))->toBeTrue()
        ->and(($this->sent)())->toBe(1)->and(($this->credit)())->toBe(0)->and(($this->notices)())->toContain('Money of 1 payment went back at Midtrans');
    Notification::assertSentOnDemand(MidtransMail::class, function (MidtransMail $mail, array $channels, object $to): bool {
        $text = html_entity_decode((string) $mail->toMail()->render());

        return $to->routes === ['mail' => 'finance@example.com'] && $mail->shouldSend($to) && str_contains($text, 'went back') && str_contains($text, "/admin/saas/payments/{$this->payment->id}") && ! str_contains($text, 'Olga');
    });
    expect($this->get('/admin/saas/payments?status=back')->viewData('page')['props']['payments']['total'])->toBe(1)
        ->and($this->get("/admin/saas/payments/{$this->payment->id}")->viewData('page')['props']['payment']['midtrans'])->toMatchArray(['unrecorded' => true, 'back' => $more === [] && str_starts_with($status, 'partial') ? null : $back]);
    // It costs all of its price, as for who paid nothing before.
    expect(Invoices::issue($this->olga->id, product([], ['monthly_price' => 120_000])->id, Interval::Month)->total)->toBe(120_000);

    ($this->record)($this->payment, $back);
    expect(($this->notices)())->not->toContain('went back')->and(($this->credit)())->toBe(100_000 - $back)->and($this->payment->refresh()->status)->toBe($back === 100_000 ? PaymentStatus::Refunded : PaymentStatus::Paid);
    ($this->says)($status, $more);
    expect(($this->sent)())->toBe(1)->and(($this->notices)())->not->toContain('went back');
})->with([
    'cancelled' => ['cancel', [], 100_000], 'given back' => ['refund', [], 100_000], 'charged back' => ['chargeback', [], 100_000],
    'a part' => ['partial_refund', ['refund_amount' => '40000.00'], 40_000], 'a part, as a number' => ['partial_refund', ['refund_amount' => 40_000], 40_000], 'a part, and not how much' => ['partial_chargeback', [], 40_000],
]);

it('tells staff again when more of it goes back, and nothing about what they recorded first', function () {
    ($this->says)('settlement');
    ($this->record)($this->payment, 30_000);
    ($this->says)('partial_refund', ['refund_amount' => '30000.00']);
    expect(($this->sent)())->toBe(0)->and(Midtrans::isUnrecorded($this->payment->refresh()))->toBeFalse();

    ($this->says)('partial_refund', ['refund_amount' => '50000.00']);
    expect(($this->sent)())->toBe(1)->and(Midtrans::isUnrecorded($this->payment->refresh()))->toBeTrue();
    ($this->record)($this->payment, 5_000); // Not all of it.
    expect(Midtrans::isUnrecorded($this->payment->refresh()))->toBeTrue()->and(($this->credit)())->toBe(0);
    ($this->record)($this->payment, 15_000);
    expect(Midtrans::isUnrecorded($this->payment->refresh()))->toBeFalse();

    ($this->says)('partial_refund', ['refund_amount' => '30000.00']); // Late.
    expect(($this->sent)())->toBe(1)->and(Midtrans::back($this->payment->refresh()))->toBe(50_000);
    ($this->says)('partial_chargeback', ['refund_amount' => '20000.00']); // Another part.
    expect(($this->sent)())->toBe(2)->and(Midtrans::isUnrecorded($this->payment->refresh()))->toBeTrue();
    ($this->says)('chargeback');
    expect(($this->sent)())->toBe(3)->and(Midtrans::back($this->payment->refresh()))->toBe(100_000);
});

it('gives no credit for a next period that was paid early either', function (string $status) {
    ($this->says)('settlement');
    $renewal = Invoices::issue($this->olga->id, $this->invoice->product_id, Interval::Month, renews: Subscription::of($this->olga->id));
    $next = ($this->opened)($renewal);
    ($this->says)('settlement', [], $next);
    $both = ($this->credit)();
    ($this->says)($status, [], $next);
    expect(Subscription::of($this->olga->id)->next_invoice_id)->toBe($renewal->id)->and($both - ($this->credit)())->toBe(100_000)->and(($this->sent)())->toBe(1);

    ($this->record)($next, 100_000, ['end' => true]);
    expect(Subscription::of($this->olga->id)->next_invoice_id)->toBeNull()->and(($this->credit)())->toBe($both - 100_000);
})->with(['cancel', 'refund', 'chargeback']);

it('gives no credit for a plan that was bought with money that went back, and lets staff record all of that', function () {
    ($this->says)('settlement');
    $bigger = Invoices::issue($this->olga->id, product([], ['monthly_price' => 300_000])->id, Interval::Month);
    ($this->says)('settlement', ['gross_amount' => "{$bigger->total}.00"], ($this->opened)($bigger));
    expect($bigger->credit)->toBeGreaterThan(90_000)->and(Refund::left($this->payment->refresh()))->toBeLessThan(10_000)->and(($this->credit)())->toBeGreaterThan(0);

    ($this->says)('chargeback');
    expect(($this->credit)())->toBe(0)->and(Refund::left($this->payment->refresh()))->toBe(100_000);
    ($this->record)($this->payment, 100_000);
    expect(($this->credit)())->toBeGreaterThan(0)->and($this->payment->refresh()->status)->toBe(PaymentStatus::Refunded);
});

it('tells staff when money that waits for them goes back or is cancelled', function (string $status, PaymentStatus $is) {
    ($this->says)('settlement', ['gross_amount' => '99000.00']);
    expect(($this->sent)())->toBe(1);
    ($this->says)($status);
    ($this->says)($status);
    expect(($this->sent)())->toBe(2)->and($this->payment->refresh()->status)->toBe($is)->and((new MidtransMail($this->payment, 'back'))->shouldSend(new AnonymousNotifiable))->toBeTrue();
})->with([['refund', PaymentStatus::Review], ['partial_chargeback', PaymentStatus::Review], ['cancel', PaymentStatus::Failed]]);

it('keeps in mind what went back before staff approved the rest', function () {
    ($this->says)('partial_refund', ['refund_amount' => '40000.00']);
    $shown = $this->actingAs($this->rina)->get("/admin/saas/payments/{$this->payment->id}")->viewData('page')['props']['payment'];
    expect([$shown['status'], $shown['midtrans']['back']])->toBe(['review', 40_000]);
    ($this->decide)(true);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid)->and(($this->credit)())->toBe(0)->and(($this->notices)())->toContain('went back');
    ($this->record)($this->payment, 40_000);
    expect(($this->credit)())->toBe(60_000);
});

it('makes money that comes a second time for an order a payment of its own, once', function (array $first) {
    ($this->says)('settlement', $first);
    $before = [$this->payment->refresh()->toArray(), $sent = ($this->sent)()];
    ($this->saysOther)('pending');
    expect(Payment::query()->where('method', 'midtrans')->count())->toBe(1);
    ($this->saysOther)('settlement', ['gross_amount' => '100000.00']);
    ($this->saysOther)('settlement', ['gross_amount' => '100000.00']);

    $second = Payment::query()->where('method', 'midtrans')->whereKeyNot($this->payment->id)->sole();
    expect($this->payment->refresh()->toArray())->toBe($before[0])->and(($this->sent)())->toBe($sent + 1)->and($second->status)->toBe(PaymentStatus::Review)->and($second->invoice_id)->toBe($this->invoice->id)
        ->and(Refund::left($second))->toBe(100_000)->and(Midtrans::order($second))->toBe($this->payment->reference)->and($second->details['midtrans'])->not->toHaveKey('token');

    // What happens with either is written down with that one.
    ($this->saysOther)('refund');
    expect(Midtrans::wentBack($second->refresh()))->toBeTrue()->and($this->payment->refresh()->toArray())->toBe($before[0]);
    ($this->says)('chargeback');
    expect(Midtrans::wentBack($this->payment->refresh()))->toBeTrue();
    ($this->record)($second, 100_000);
    expect($second->refresh()->status)->toBe(PaymentStatus::Refunded);
})->with(['the first is settled' => [[]], 'the first waits for staff' => [['gross_amount' => '99000.00']]]);

it('hears of second money also when a part or all of it went back already', function (string $status, array $more, ?string $refunded) {
    ($this->says)('settlement');
    [$before, $sent] = [$this->payment->refresh()->toArray(), ($this->sent)()];
    ($this->saysOther)($status, $more);
    ($this->saysOther)($status, $more);

    $second = Payment::query()->where('method', 'midtrans')->whereKeyNot($this->payment->id)->sole();
    expect($this->payment->refresh()->toArray())->toBe($before)->and(($this->sent)())->toBe($sent + 1)->and($second->status)->toBe(PaymentStatus::Review)
        ->and($second->details['midtrans']['refunded'] ?? null)->toBe($refunded)->and($second->details['midtrans'])->toHaveKey('unrecorded');
})->with([['partial_refund', ['refund_amount' => '30000.00'], '30000.00'], ['partial_chargeback', [], null], ['refund', [], null], ['chargeback', [], null]]);

it('keeps what went back of the first apart from the second', function () {
    ($this->says)('settlement');
    ($this->says)('partial_refund', ['refund_amount' => '30000.00']);
    ($this->saysOther)('settlement', ['refund_amount' => null]);
    $second = Payment::query()->where('method', 'midtrans')->whereKeyNot($this->payment->id)->sole();
    expect($second->details['midtrans'])->not->toHaveKey('refunded')->not->toHaveKey('unrecorded')->and(Midtrans::back($second))->toBe(0);
});

it('finds the one that it knows when Midtrans answers about another of the same order', function () {
    ($this->says)('settlement');
    $this->midtrans->orders = ['x' => ['transaction_id' => 'mt-000000', 'transaction_status' => 'chargeback', 'order_id' => $this->payment->reference] + $this->midtrans->orders[$this->payment->reference]]
        + [$this->payment->reference => ['transaction_id' => 'mt-000001', 'transaction_status' => 'deny'] + $this->midtrans->orders[$this->payment->reference]];
    $this->midtrans->orders = array_reverse($this->midtrans->orders);
    $this->postJson('/saas/midtrans', $this->midtrans->message('x'))->assertOk();
    expect(Midtrans::isUnrecorded($this->payment->refresh()))->toBeTrue()->and($this->payment->details['midtrans']['transaction'])->toBe('mt-000000');
});

it('reads a status in capitals as the same', function () {
    ($this->says)('PENDING');
    expect(Midtrans::state($this->invoice)['state'])->toBe('chosen');
    ($this->says)('CAPTURE', ['fraud_status' => 'Accept']);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid);
});

it('gives staff what Midtrans says nothing clear about, and fails only what was never paid', function (Closure $was, PaymentStatus $is, ?string $doubt) {
    $was($this);
    ($this->follow)(6);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Pending);
    ($this->follow)(60 * 25);
    expect($this->payment->refresh()->status)->toBe($is)->and($this->payment->details['midtrans']['doubt'] ?? null)->toBe($doubt)->and(($this->sent)())->toBe($doubt === null ? 0 : 1)->and($this->payment->check_at === null)->toBe($doubt === null);
    if ($doubt !== null) {
        expect((string) (new MidtransMail($this->payment))->toMail()->introLines[0])->toContain('say what became of a payment');
    }
})->with([
    'nothing chosen' => [fn () => null, PaymentStatus::Failed, null],
    'refused, and gone' => [function ($test): void {
        ($test->says)('deny');
        $test->midtrans->orders = [];
    }, PaymentStatus::Failed, null],
    'chosen, and gone' => [function ($test): void {
        ($test->says)('pending');
        $test->midtrans->orders = [];
    }, PaymentStatus::Review, 'lost'],
    'a status that is new' => [fn ($test) => ($test->says)('authorize'), PaymentStatus::Review, 'unknown'],
    'a new word about a card' => [fn ($test) => ($test->says)('capture', ['fraud_status' => 'thinking']), PaymentStatus::Review, 'unknown'],
]);

it('lets staff end a doubt that Midtrans can\'t answer about, with a reason, and still counts money that comes', function (Closure $gone, Closure $back) {
    ($this->says)('capture', ['fraud_status' => 'challenge']);
    expect(fn () => ($this->decide)(false))->toThrow(ValidationException::class, 'Midtrans has doubts');
    $kept = $this->midtrans->orders;
    $gone($this);
    expect(Midtrans::isStuck($this->payment->refresh()))->toBeTrue()->and(fn () => ($this->decide)(true))->toThrow(ValidationException::class, 'can\'t be approved')->and($this->payment->refresh()->status)->toBe(PaymentStatus::Review);
    ($this->decide)(false);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Failed)->and(Activity::query()->latest('id')->first()->properties['note'])->toBe('Midtrans lost it')
        ->and(Transfers::takesProof($this->invoice, Transfers::last($this->invoice)))->toBeTrue();
    ($this->follow)(60 * 30);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Failed); // It doesn't come back by itself.

    $back();
    $this->midtrans->orders = $kept;
    ($this->says)('capture', ['fraud_status' => 'accept']);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid);
})->with([
    'of the other mode' => [fn () => config(['sunrice-saas.midtrans.sandbox' => false, 'sunrice-saas.midtrans.server_key' => 'Mid-server-not-a-real-key']), fn () => config(['sunrice-saas.midtrans.sandbox' => true, 'sunrice-saas.midtrans.server_key' => FakeMidtrans::KEY])],
    'of another account' => [function ($test): void {
        $test->midtrans->orders = [];
        ($test->follow)(61);
    }, fn () => null],
    'with a key that Midtrans refuses' => [function ($test): void {
        $test->midtrans->down = 401;
        ($test->follow)(61);
    }, fn () => test()->midtrans->down = null],
    'without a key' => [fn () => config(['sunrice-saas.midtrans.server_key' => '']), fn () => config(['sunrice-saas.midtrans.server_key' => FakeMidtrans::KEY])],
]);

it('rejects nothing when the money comes at that very moment', function () {
    ($this->says)('hold_for_review');
    ($this->follow)(2 * 1440);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Review)->and(Midtrans::isStuck($this->payment))->toBeTrue();
    // After they looked, and before the row is theirs.
    $isDone = false;
    DB::listen(function (QueryExecuted $query) use (&$isDone): void {
        if (! $isDone && DB::transactionLevel() > 1 && preg_match('/from ["`]saas_invoices/', $query->sql) === 1) {
            $isDone = true;
            $now = Payment::query()->findOrFail($this->payment->id);
            $now->forceFill(['details' => [...$now->details, 'midtrans' => [...$now->details['midtrans'], 'came' => true]]])->save();
        }
    });
    expect(fn () => ($this->decide)(false))->toThrow(ValidationException::class, 'meanwhile')->and($isDone)->toBeTrue()->and($this->payment->refresh()->status)->toBe(PaymentStatus::Review);
});

it('takes no answer about another try of the same order that brought no money', function () {
    ($this->says)('pending');
    ($this->saysOther)('deny');
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Pending)->and($this->payment->details['midtrans'])->toMatchArray(['transaction' => 'mt-000000', 'status' => 'pending'])->and(Payment::query()->where('method', 'midtrans')->count())->toBe(1);
});

it('makes one payment of the second money, also when two messages about it are read at once', function () {
    ($this->says)('settlement');
    ($this->saysOther)('settlement');
    // As the second reader has it, who looked before that one was there.
    $sent = ($this->sent)();
    Midtrans::check($this->payment->refresh(), transaction: 'mt-other');
    expect(Payment::query()->where('method', 'midtrans')->count())->toBe(2)->and(($this->sent)())->toBe($sent);

    // And when it says more than the first one.
    $this->midtrans->orders['other']['transaction_status'] = 'refund';
    Midtrans::check($this->payment->refresh(), transaction: 'mt-other');
    $second = Payment::query()->where('method', 'midtrans')->whereKeyNot($this->payment->id)->sole();
    expect(Midtrans::wentBack($second))->toBeTrue()->and(Midtrans::wentBack($this->payment->refresh()))->toBeFalse()->and(($this->sent)())->toBe($sent + 1);
});

it('lets staff give back no more than what wasn\'t credited, unless Midtrans says that more went back', function () {
    ($this->says)('settlement');
    $this->invoice->refresh()->forceFill(['credited' => 40_000])->save();
    $payment = $this->payment->refresh();
    expect(Refund::left($payment))->toBe($payment->received() - 40_000);
    // Nor when a part went back of which it doesn't say how much, once staff recorded that.
    ($this->says)('partial_refund');
    expect(Refund::left($payment->refresh()))->toBe($payment->received());
    ($this->record)($payment, 10_000);
    expect(Midtrans::isUnrecorded($payment->refresh()))->toBeFalse()->and(Refund::left($payment))->toBe($payment->received() - 50_000);
});

it('holds a plan for one doubted card, and not for one after the other', function () {
    ($this->says)('settlement');
    $this->travelTo('2027-02-11 09:00');
    $this->artisan('saas:tick');
    $renewal = Invoice::query()->where('status', InvoiceStatus::Open)->sole();
    $plan = fn (): Subscription => Subscription::query()->sole();
    expect($plan()->status)->toBe(SubscriptionStatus::Grace);
    foreach (range(1, 3) as $time) {
        $payment = ($this->opened)($renewal);
        ($this->says)('capture', ['fraud_status' => 'challenge'], $payment);
        expect($plan()->isHeldByProof())->toBe($time < 3);
        $time < 3 && ($this->says)('deny', [], $payment);
    }
    $this->travelTo($plan()->grace_ends_at->addMinutes(5));
    $this->artisan('saas:tick');
    expect($plan()->status)->toBe(SubscriptionStatus::Ended);
});

it('lets nobody approve a test as real money, and lets staff put it away', function () {
    ($this->says)('settlement', ['gross_amount' => '99000.00']);
    config(['sunrice-saas.midtrans.sandbox' => false, 'sunrice-saas.midtrans.server_key' => 'Mid-server-not-a-real-key']);
    expect(fn () => ($this->decide)(true))->toThrow(ValidationException::class, 'other mode')->and(Subscription::query()->exists())->toBeFalse()->and($this->payment->refresh()->status)->toBe(PaymentStatus::Review);
    ($this->record)($this->payment, 99_000);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Refunded);
});

it('keeps money that waits for staff when the data of the customer goes', function () {
    ($this->says)('settlement', ['gross_amount' => '99000.00']);
    DB::transaction(fn () => Transfers::forget($this->olga->id));
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Review)->and($this->invoice->refresh()->status)->toBe(InvoiceStatus::Void)->and(Refund::left($this->payment))->toBe(99_000);
    ($this->record)($this->payment, 99_000);

    // About a doubt Midtrans still decides.
    $ben = ($this->opened)(payment(user('Ben'))->invoice);
    ($this->says)('capture', ['fraud_status' => 'challenge'], $ben);
    DB::transaction(fn () => Transfers::forget($ben->invoice->user_id));
    expect($ben->refresh()->status)->toBe(PaymentStatus::Review);
    ($this->says)('deny', [], $ben);
    expect($ben->refresh()->status)->toBe(PaymentStatus::Failed);
});

it('closes a page on which one try ran out, and asks until it is closed', function (string $status) {
    $token = $this->payment->details['midtrans']['token'];
    ($this->says)($status);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Failed)->and($this->midtrans->closed)->toBe([$token])->and($this->payment->check_at)->toBeNull();

    $ben = ($this->opened)(payment(user('Ben'))->invoice);
    $this->midtrans->forbidden = ['cancel'];
    ($this->says)($status, [], $ben);
    expect($ben->refresh()->status)->toBe(PaymentStatus::Failed)->and($ben->check_at)->not->toBeNull();
    // What is paid there meanwhile is known without a message.
    $this->midtrans->is($ben->reference, 'settlement', ['transaction_id' => 'second-try']);
    ($this->follow)(60);
    expect($ben->refresh()->status)->toBe(PaymentStatus::Paid);
})->with(['expire', 'cancel']);

it('takes a page for closed only when Midtrans says so', function () {
    [$order, $token] = [$this->payment->reference, $this->payment->details['midtrans']['token']];
    $this->midtrans->is($order, 'authorize'); // Neither of the two ends that.
    expect(MidtransApi::close($order, $token))->toBeFalse();
    $this->midtrans->is($order, 'pending');
    expect(MidtransApi::close($order, $token))->toBeTrue();
});

it('goes on with the others when the key may not close a page, and tries that less and less often', function () {
    $this->midtrans->forbidden = ['expire', 'cancel'];
    Midtrans::leave($this->invoice);
    $paid = ($this->opened)(payment(user('Ben'))->invoice);
    $this->midtrans->is($paid->reference, 'settlement');
    ($this->follow)(6);
    expect($paid->refresh()->status)->toBe(PaymentStatus::Paid)->and($this->payment->refresh()->check_at)->not->toBeNull();

    $times = [];
    foreach (range(1, 60 * 2) as $_) {
        ($this->follow)(15);
        $this->midtrans->asked === [] || $times[] = now()->getTimestamp();
    }
    $waits = array_map(fn (int $a, int $b): int => $b - $a, array_slice($times, 0, -1), array_slice($times, 1));
    expect(count($times))->toBeLessThan(16)->and(max($waits))->toBeGreaterThan(3 * $waits[0])->and($this->payment->refresh()->check_at)->toBeNull();
});

it('gives staff what a customer says they paid when Midtrans never knows it, and nothing for only looking', function (array $said, bool $isClaimed) {
    $this->actingAs($this->olga, 'account')->get("/app/invoices/{$this->invoice->id}/midtrans?".http_build_query($said))->assertRedirect();
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Pending);
    ($this->follow)(60 * 25);
    expect($this->payment->refresh()->status)->toBe($isClaimed ? PaymentStatus::Review : PaymentStatus::Failed)->and(($this->sent)())->toBe((int) $isClaimed)->and(Refund::left($this->payment))->toBe(0)->and(Subscription::query()->exists())->toBeFalse();
})->with([[['transaction_status' => 'settlement'], true], [['transaction_status' => 'PENDING'], true], [['transaction_status' => 'deny'], false], [['transaction_status' => ['settlement']], false], [[], false]]);

it('finds what is only known by its own number when they come back with that', function () {
    $this->midtrans->orders['hidden'] = ['transaction_id' => 'mt-000009', 'order_id' => $this->payment->reference, 'gross_amount' => '100000.00', 'currency' => 'IDR', 'transaction_status' => 'SETTLEMENT', 'status_code' => '200'];
    $this->actingAs($this->olga, 'account')->get("/app/invoices/{$this->invoice->id}/midtrans?transaction_id=mt-000009")->assertSessionHas('success');
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid);
});

it('tells staff once when Midtrans says something new about money that came', function () {
    ($this->says)('settlement');
    foreach (['under_dispute', 'under_dispute', 'pending', 'expire', 'something_else', 'something_else'] as $status) {
        ($this->says)($status);
    }
    expect(($this->sent)())->toBe(2)->and($this->payment->refresh()->status)->toBe(PaymentStatus::Paid)->and($this->payment->details['midtrans']['status'])->toBe('settlement')
        ->and((string) (new MidtransMail($this->payment, 'new'))->toMail()->introLines[0])->toContain('that we don');
});
