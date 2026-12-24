<?php

declare(strict_types=1);

use Illuminate\Database\Events\TransactionCommitted;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Testing\TestResponse;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Refund;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;

/** What Midtrans tells us, and what we do about it. */
beforeEach(function () {
    $this->olga = user('Olga');
    $this->invoice = payment($this->olga)->invoice;
    Midtrans::open($this->invoice, 'https://kelas.example.com/back');
    $this->payment = Payment::query()->where('method', 'midtrans')->sole();
    $this->reference = $this->payment->reference;
    $this->midtrans->asked = [];
    /** Midtrans has it so, and says so. */
    $this->says = function (string $status, array $more = []): TestResponse {
        $this->midtrans->is($this->reference, $status, $more);

        return $this->postJson('/saas/midtrans', $this->midtrans->message($this->reference));
    };
    /** Of the payment, the invoice, and whether there is a plan. */
    $this->is = fn (): array => [$this->payment->refresh()->status, $this->invoice->refresh()->status, Subscription::query()->where('user_id', $this->olga->id)->exists()];
});

it('settles what is paid, once, however often it is told', function (string $status, array $more) {
    ($this->says)($status, $more)->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Paid, InvoiceStatus::Paid, true])->and($this->payment->check_at)->toBeNull();
    $all = fn (): array => [Subscription::query()->sole()->toArray(), $this->invoice->refresh()->toArray(), $this->payment->refresh()->toArray(), Activity::query()->count()];
    $before = $all();

    $this->travel(2)->days();
    foreach ([['settlement', []], ['capture', ['fraud_status' => 'accept']], ['settlement', ['fraud_status' => 'accept']]] as $again) {
        ($this->says)(...$again)->assertOk();
    }
    expect($all())->toBe($before);
    Notification::assertSentToTimes($this->olga, PaymentMail::class, 1);
    // The account they were told is no longer a way to pay it.
    expect(Transfers::last($this->invoice)->status)->toBe(PaymentStatus::Failed);
})->with(['a transfer' => ['settlement', []], 'a card' => ['capture', ['fraud_status' => 'accept', 'payment_type' => 'credit_card']]]);

it('believes only what Midtrans answers, not what the message says', function (?string $real, PaymentStatus $is) {
    $real === null || $this->midtrans->is($this->reference, $real);
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->reference, ['transaction_status' => 'settlement', 'status_code' => '200', 'fraud_status' => 'accept']))->assertOk();
    expect(($this->is)())->toBe([$is, InvoiceStatus::Open, false])->and($this->midtrans->asked()[0])->toBe('GET /v2/ID/status');
})->with(['nothing yet' => [null, PaymentStatus::Pending], 'waiting' => ['pending', PaymentStatus::Pending], 'over' => ['expire', PaymentStatus::Failed]]);

it('refuses a message that Midtrans didn\'t sign, and asks nothing about it', function (Closure $change) {
    $this->midtrans->is($this->reference, 'settlement');
    $this->postJson('/saas/midtrans', $change($this->midtrans->message($this->reference)))->assertForbidden();
    $this->post('/saas/midtrans', $this->midtrans->message($this->reference))->assertForbidden(); // As a form.
    expect(($this->is)())->toBe([PaymentStatus::Pending, InvoiceStatus::Open, false])->and($this->midtrans->asked)->toBe([]);
})->with([
    'no signature' => [fn (array $message): array => array_diff_key($message, ['signature_key' => 1])],
    'an empty one' => [fn (array $message): array => ['signature_key' => ''] + $message],
    'another one' => [fn (array $message): array => ['signature_key' => str_repeat('a', 128)] + $message],
    'of another order' => [fn (array $message): array => ['order_id' => 'shop-1'] + $message],
    'of another amount' => [fn (array $message): array => ['gross_amount' => '1.00'] + $message],
    'with the server key' => [fn (array $message): array => test()->midtrans->message($message['order_id'], key: FakeMidtrans::KEY)],
    'with no key' => [fn (array $message): array => test()->midtrans->message($message['order_id'], key: '')],
    'no texts' => [fn (array $message): array => ['order_id' => [$message['order_id']]] + $message],
    'true' => [fn (array $message): array => ['signature_key' => true] + $message],
    'nothing' => [fn (): array => []],
]);

it('takes the signature of either key while one is replaced, and of the server key when there is no other', function () {
    config(['sunrice-saas.midtrans.signature_key' => 'old-one, new-one']);
    foreach (['old-one' => 200, 'new-one' => 200, 'other' => 403, 'old-one, new-one' => 403, FakeMidtrans::KEY => 403] as $key => $status) {
        $this->postJson('/saas/midtrans', $this->midtrans->message($this->reference, key: $key))->assertStatus($status);
    }
    foreach ([null, '', ' , '] as $none) {
        config(['sunrice-saas.midtrans.signature_key' => $none]);
        $this->postJson('/saas/midtrans', $this->midtrans->message($this->reference, key: FakeMidtrans::KEY))->assertOk();
        $this->postJson('/saas/midtrans', $this->midtrans->message($this->reference, key: ''))->assertForbidden();
    }
});

it('says yes to a message about somebody else\'s order, and does nothing', function (string $order) {
    $this->midtrans->is($order, 'settlement');
    $this->postJson('/saas/midtrans', $this->midtrans->message($order))->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Pending, InvoiceStatus::Open, false])->and($this->midtrans->asked)->toBe([]);
})->with(['of a shop' => 'shop-1001', 'of an app like this' => 'another-app-01kz0000000000000000000000', 'of a transfer of ours' => fn () => Payment::query()->where('method', 'transfer')->sole()->reference]);

it('undoes nothing when messages come in another order', function () {
    ($this->says)('settlement')->assertOk();
    foreach (['pending', 'deny', 'expire', 'cancel', 'refund', 'something new'] as $late) {
        ($this->says)($late)->assertOk();
        expect(($this->is)())->toBe([PaymentStatus::Paid, InvoiceStatus::Paid, true]);
    }
});

it('writes down that money went back at Midtrans, for staff to see', function () {
    ($this->says)('settlement')->assertOk();
    ($this->says)('chargeback')->assertOk();
    expect($this->payment->refresh()->details['midtrans']['status'])->toBe('chargeback')->and($this->payment->refunded_amount)->toBe(0)->and(Refund::left($this->payment))->toBe(100_000);
});

it('gives another amount or currency to a person, and says how much came', function (array $more) {
    ($this->says)('settlement', $more)->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Review, InvoiceStatus::Open, false])
        ->and($this->payment->details['midtrans']['amount'])->toBe($more['gross_amount'] ?? '100000.00')->and($this->payment->check_at)->toBeNull();
    ($this->says)('settlement', $more)->assertOk();
    expect(($this->is)()[0])->toBe(PaymentStatus::Review);
})->with(['less' => [['gross_amount' => '99999.00']], 'more' => [['gross_amount' => '100001.00']], 'a part of one' => [['gross_amount' => '100000.50']], 'another way to write it' => [['gross_amount' => '1e5']], 'dollars' => [['currency' => 'USD']], 'no currency' => [['currency' => '']]]);

it('gives back what came, and not what was asked', function (array $more, int $came) {
    ($this->says)('settlement', $more)->assertOk();
    $rina = staff('Rina', 'saas.payments.refund');
    $back = fn (int $amount) => app(StaffChanges::class)->refund($rina, $this->payment->refresh(), ['amount' => $amount, 'refunded' => 0, 'reason' => 'Given back in Midtrans', 'confirmed' => []]);
    expect(Refund::left($this->payment->refresh()))->toBe($came);
    foreach ([$came - 1, $came + 1] as $other) {
        expect(fn () => $back($other))->toThrow(ValidationException::class);
    }
    $back($came);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Refunded)->and($this->payment->refunded_amount)->toBe($came)->and(Refund::left($this->payment))->toBe(0);
})->with([
    'less' => [['gross_amount' => '99999.00'], 99_999], 'more' => [['gross_amount' => '100001.00'], 100_001],
    'a part of one' => [['gross_amount' => '100000.50'], 100_000], 'dollars' => [['gross_amount' => '7.00', 'currency' => 'USD'], 100_000], 'nothing' => [['gross_amount' => '0.00'], 100_000],
]);

it('gives back no more than came of a payment that staff approved as it was', function () {
    ($this->says)('settlement', ['gross_amount' => '99000.00'])->assertOk();
    app(StaffChanges::class)->payment(staff('Rina', 'saas.payments.review'), $this->payment->refresh(), true, []);
    expect(($this->is)())->toBe([PaymentStatus::Paid, InvoiceStatus::Paid, true])->and(Refund::left($this->payment))->toBe(99_000);

    // What Midtrans says when a part went back is not what came.
    ($this->says)('partial_refund', ['gross_amount' => '50000.00'])->assertOk();
    expect(Refund::left($this->payment->refresh()))->toBe(99_000)->and($this->payment->details['midtrans']['status'])->toBe('partial_refund');
});

it('gives no plan for money that Midtrans took away a moment before it was settled', function (string $status, PaymentStatus $is, int $left) {
    $isDone = false;
    Event::listen(TransactionCommitted::class, function () use ($status, &$isDone): void {
        if (! $isDone && Midtrans::came($this->payment->refresh())) {
            $isDone = true;
            $this->midtrans->is($this->reference, $status);
            Midtrans::check($this->payment);
        }
    });
    ($this->says)('capture', ['fraud_status' => 'accept'])->assertOk();
    expect($isDone)->toBeTrue()->and(($this->is)())->toBe([$is, InvoiceStatus::Open, false])->and(Refund::left($this->payment))->toBe($left)->and($this->payment->check_at)->toBeNull()->and(Midtrans::came($this->payment))->toBe($left > 0);
})->with(['cancelled' => ['cancel', PaymentStatus::Failed, 0], 'given back' => ['refund', PaymentStatus::Review, 100_000], 'charged back' => ['chargeback', PaymentStatus::Review, 100_000]]);

it('gives no plan for a cancelled payment when an older answer arrives late, and still counts other money', function (string $status, array $more) {
    ($this->says)('capture', ['fraud_status' => 'challenge'])->assertOk();
    ($this->says)('cancel')->assertOk();
    $before = $this->payment->refresh()->toArray();
    ($this->says)($status, $more)->assertOk();
    expect($this->payment->refresh()->toArray())->toBe($before)->and(($this->is)())->toBe([PaymentStatus::Failed, InvoiceStatus::Open, false]);

    ($this->says)('settlement', ['transaction_id' => 'another-one'])->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Paid, InvoiceStatus::Paid, true]);
})->with([['capture', ['fraud_status' => 'accept']], ['settlement', []], ['capture', ['fraud_status' => 'challenge']], ['pending', []]]);

it('keeps money that came when an earlier transaction of the same order is cancelled or given back', function (string $status, array $more, PaymentStatus $is) {
    ($this->says)('capture', ['fraud_status' => 'challenge', 'transaction_id' => 'the-first'])->assertOk();
    ($this->says)('settlement', ['transaction_id' => 'the-second', ...$more])->assertOk();
    $before = $this->payment->refresh()->toArray();
    ($this->says)($status, ['transaction_id' => 'the-first'])->assertOk();
    expect($this->payment->refresh()->toArray())->toBe($before)->and($this->payment->status)->toBe($is)->and(Refund::left($this->payment))->toBeGreaterThan(0);
})->with(['cancel', 'refund', 'chargeback'])->with(['for staff' => [['gross_amount' => '99000.00'], PaymentStatus::Review], 'settled' => [[], PaymentStatus::Paid]]);

it('knows that all of it went back, also when an older answer says a part', function (string $all, string $part) {
    ($this->says)($all)->assertOk();
    $before = $this->payment->refresh()->toArray();
    foreach ([$part, 'settlement', 'pending'] as $late) {
        ($this->says)($late)->assertOk();
    }
    expect($this->payment->refresh()->toArray())->toBe($before)->and(Midtrans::wentBack($this->payment))->toBeTrue();
})->with([['refund', 'partial_refund'], ['chargeback', 'partial_chargeback']]);

it('lets staff only record money that went back already, and give no plan for it', function (string $status) {
    ($this->says)($status)->assertOk();
    $rina = staff('Rina', 'saas.payments.review', 'saas.payments.refund');
    expect(($this->is)())->toBe([PaymentStatus::Review, InvoiceStatus::Open, false])
        ->and(fn () => app(StaffChanges::class)->payment($rina, $this->payment, true, []))->toThrow(ValidationException::class, 'this money went back')
        ->and(($this->is)())->toBe([PaymentStatus::Review, InvoiceStatus::Open, false]);
    app(StaffChanges::class)->refund($rina, $this->payment, ['amount' => 100_000, 'refunded' => 0, 'reason' => 'Midtrans did', 'confirmed' => []]);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Refunded);
})->with(['refund', 'chargeback']);

it('lets staff decide nothing about money that Midtrans takes away at that moment', function (string $status, Closure $decide, PaymentStatus $is) {
    ($this->says)('settlement', ['gross_amount' => '99000.00'])->assertOk();
    $rina = staff('Rina', 'saas.payments.review', 'saas.payments.refund');
    $seen = $this->payment->refresh();
    $this->midtrans->is($this->reference, $status);
    $isDone = false;
    // Another request asked Midtrans, and writes that down right after they looked whether the money is there.
    Payment::retrieved(function (Payment $read) use ($status, &$isDone): void {
        if (! $isDone && isset($read->details)) {
            $isDone = true;
            (new ReflectionMethod(Midtrans::class, 'note'))->invoke(null, $this->payment->id, ['transaction_status' => $status], false);
        }
    });
    expect(fn () => $decide($rina, $seen))->toThrow(ValidationException::class)->and($isDone)->toBeTrue();
    // Here that was undone with the decision, so it is written down again.
    Midtrans::check($this->payment);
    expect(($this->is)())->toBe([$is, InvoiceStatus::Open, false])->and($this->payment->refunded_amount)->toBe(0);
})->with([
    'cancelled, and they approve' => ['cancel', fn ($rina, Payment $seen) => app(StaffChanges::class)->payment($rina, $seen, true, []), PaymentStatus::Failed],
    'charged back, and they approve' => ['chargeback', fn ($rina, Payment $seen) => app(StaffChanges::class)->payment($rina, $seen, true, []), PaymentStatus::Review],
    'cancelled, and they give it back' => ['cancel', fn ($rina, Payment $seen) => app(StaffChanges::class)->refund($rina, $seen, ['amount' => 99_000, 'refunded' => 0, 'reason' => 'Given back', 'confirmed' => []]), PaymentStatus::Failed],
]);

it('gives nothing for money that comes for an invoice that is over, and lets staff give it back', function (Closure $over, InvoiceStatus $status, bool $hasPlan) {
    $over($this);
    ($this->says)('settlement')->assertOk();
    $before = ($this->is)();
    expect($before)->toBe([PaymentStatus::Review, $status, $hasPlan])->and(Refund::left($this->payment))->toBe(100_000)->and(Payment::query()->waiting($this->olga->id)->count())->toBe(1);
    ($this->says)('settlement')->assertOk();
    expect(($this->is)())->toBe($before);
})->with([
    'void' => [fn ($test) => DB::transaction(fn () => Invoices::void($test->invoice->refresh())), InvoiceStatus::Void, false],
    'paid by transfer' => [fn ($test) => SettlePayment::run(Transfers::last($test->invoice)->id), InvoiceStatus::Paid, true],
]);

it('settles late money for an invoice that is still open', function () {
    ($this->says)('expire')->assertOk();
    expect(($this->is)()[0])->toBe(PaymentStatus::Failed);
    ($this->says)('settlement')->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Paid, InvoiceStatus::Paid, true]);
});

it('waits for a person while Midtrans has doubts about a card', function (Closure $end, array $is) {
    ($this->says)('capture', ['fraud_status' => 'challenge', 'payment_type' => 'credit_card'])->assertOk();
    // Nobody has the money yet: there is nothing to give back, and nobody pays in another way meanwhile.
    expect(($this->is)())->toBe([PaymentStatus::Review, InvoiceStatus::Open, false])->and(Refund::left($this->payment))->toBe(0)->and($this->payment->check_at)->not->toBeNull()
        ->and(Midtrans::state($this->invoice))->toBe(['offered' => false, 'state' => 'review'])->and(Transfers::takesProof($this->invoice, Transfers::last($this->invoice)))->toBeFalse()->and(Paper::row($this->invoice)['state'])->toBe('review')
        ->and(DB::transaction(fn () => Invoices::void($this->invoice)))->toBeFalse();
    ($this->says)('pending')->assertOk(); // Late.
    expect(($this->is)()[0])->toBe(PaymentStatus::Review);

    $end($this)->assertOk();
    expect(($this->is)())->toBe($is)->and($this->payment->check_at)->toBeNull();
})->with([
    'accepted' => [fn ($test) => ($test->says)('capture', ['fraud_status' => 'accept']), [PaymentStatus::Paid, InvoiceStatus::Paid, true]],
    'settled' => [fn ($test) => ($test->says)('settlement', ['fraud_status' => 'accept']), [PaymentStatus::Paid, InvoiceStatus::Paid, true]],
    'refused' => [fn ($test) => ($test->says)('deny', ['fraud_status' => 'deny']), [PaymentStatus::Failed, InvoiceStatus::Open, false]],
    'cancelled' => [fn ($test) => ($test->says)('cancel'), [PaymentStatus::Failed, InvoiceStatus::Open, false]],
]);

it('counts a doubted card that Midtrans refused as a proof that was rejected, and no other refusal', function () {
    ($this->says)('deny');
    ($this->says)('expire');
    expect(Payment::query()->rejected()->count())->toBe(0);
    ($this->says)('capture', ['fraud_status' => 'challenge', 'transaction_id' => 'another-one']);
    ($this->says)('deny', ['fraud_status' => 'deny', 'transaction_id' => 'another-one']);
    expect(Payment::query()->rejected()->count())->toBe(1);
});

it('never takes a capture that Midtrans refused for money', function () {
    ($this->says)('capture', ['fraud_status' => 'deny'])->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Failed, InvoiceStatus::Open, false]);
});

it('lets them try again on the page after a card that was refused', function () {
    ($this->says)('deny')->assertOk();
    expect(($this->is)()[0])->toBe(PaymentStatus::Pending)->and(Midtrans::state($this->invoice))->toBe(['offered' => true, 'state' => 'open']);
    ($this->says)('settlement')->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Paid, InvoiceStatus::Paid, true]);
});

it('tries again when settling a doubted card went wrong after Midtrans accepted it', function () {
    ($this->says)('capture', ['fraud_status' => 'challenge'])->assertOk();
    $break = true;
    Subscription::saving(function () use (&$break): void {
        $break && throw new RuntimeException('The server stopped here.');
    });
    ($this->says)('capture', ['fraud_status' => 'accept'])->assertStatus(500);
    expect(($this->is)())->toBe([PaymentStatus::Review, InvoiceStatus::Open, false])->and($this->payment->check_at)->not->toBeNull();
    $break = false;
    ($this->says)('capture', ['fraud_status' => 'accept'])->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Paid, InvoiceStatus::Paid, true])->and($this->payment->check_at)->toBeNull();
});

it('keeps money that came for staff when an older answer arrives late', function (string $status, array $more) {
    $this->invoice->forceFill(['status' => InvoiceStatus::Void, 'voided_at' => now()])->save();
    ($this->says)('settlement')->assertOk();
    $before = $this->payment->refresh()->toArray();
    ($this->says)($status, $more)->assertOk();
    expect($this->payment->refresh()->toArray())->toBe($before)->and($this->payment->status)->toBe(PaymentStatus::Review)->and(Refund::left($this->payment))->toBe(100_000);

    // Also when settling it went wrong halfway: that is still to do.
    $this->payment->forceFill(['check_at' => now()])->save();
    ($this->says)($status, $more)->assertOk();
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Review)->and($this->payment->check_at)->not->toBeNull();
})->with([['deny', []], ['failure', []], ['expire', []], ['pending', []], ['capture', ['fraud_status' => 'challenge']], ['capture', ['fraud_status' => 'deny']]]);

it('takes it from staff again when Midtrans cancelled it', function () {
    $this->invoice->forceFill(['status' => InvoiceStatus::Void, 'voided_at' => now()])->save();
    ($this->says)('capture', ['fraud_status' => 'accept'])->assertOk();
    ($this->says)('cancel')->assertOk();
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Failed)->and(Refund::left($this->payment))->toBe(0);
});

it('lets them pay in another way when a doubted card is refused', function (string $status) {
    ($this->says)('capture', ['fraud_status' => 'challenge'])->assertOk();
    expect(Transfers::takesProof($this->invoice, Transfers::last($this->invoice)))->toBeFalse();
    ($this->says)($status)->assertOk();
    expect(($this->is)()[0])->toBe(PaymentStatus::Failed)->and(Transfers::takesProof($this->invoice, Transfers::last($this->invoice)))->toBeTrue()->and(Midtrans::state($this->invoice)['offered'])->toBeTrue();
})->with(['deny', 'failure']);

it('gives a renewal to a person when there is no next period to pay', function () {
    ($this->says)('settlement');
    $plan = Subscription::query()->sole();
    $renewal = Invoices::issue($this->olga->id, $plan->product_id, $plan->interval, renews: $plan);
    Midtrans::open($renewal, 'https://kelas.example.com/back');
    $payment = Payment::query()->where('invoice_id', $renewal->id)->sole();
    $end = $plan->ends_at;
    DB::table('saas_subscriptions')->update(['ends_at' => null]);
    $this->midtrans->is($payment->reference, 'settlement');
    $this->postJson('/saas/midtrans', $this->midtrans->message($payment->reference))->assertOk();
    expect($payment->refresh()->status)->toBe(PaymentStatus::Review)->and($renewal->refresh()->status)->toBe(InvoiceStatus::Open);

    // Staff look at it now, so another message settles nothing behind their back.
    DB::table('saas_subscriptions')->update(['ends_at' => $end]);
    $this->postJson('/saas/midtrans', $this->midtrans->message($payment->reference))->assertOk();
    expect($payment->refresh()->status)->toBe(PaymentStatus::Review);
});

it('asks Midtrans to send it again when it can\'t be asked now, or this app isn\'t ready', function (Closure $break) {
    $this->midtrans->is($this->reference, 'settlement');
    $break($this);
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->reference))->assertStatus(503);
    expect(($this->is)())->toBe([PaymentStatus::Pending, InvoiceStatus::Open, false]);
})->with([
    'no answer' => [fn ($test) => $test->midtrans->down = 0], 'an error' => [fn ($test) => $test->midtrans->down = 500], 'a key that may not read' => [fn ($test) => $test->midtrans->down = 403],
    'a key of the other mode' => [fn () => config(['sunrice-saas.midtrans.sandbox' => false])], 'before migrate' => [fn () => app()->instance(Readiness::MIDTRANS, false)],
]);

it('finds a payment that Midtrans only knows by its own number, and none of another order', function () {
    $this->midtrans->orders['hidden'] = ['transaction_id' => 'mt-000009', 'order_id' => $this->reference, 'gross_amount' => '100000.00', 'currency' => 'IDR', 'transaction_status' => 'settlement', 'status_code' => '200'];
    $message = $this->midtrans->message($this->reference);
    $this->midtrans->orders['other'] = ['transaction_id' => 'mt-000008', 'order_id' => 'other'] + $this->midtrans->orders['hidden'];
    $this->postJson('/saas/midtrans', ['transaction_id' => 'mt-000008'] + $message)->assertOk();
    expect(($this->is)()[0])->toBe(PaymentStatus::Pending);

    $this->postJson('/saas/midtrans', ['transaction_id' => 'mt-000009'] + $message)->assertOk();
    expect(($this->is)()[0])->toBe(PaymentStatus::Paid);
});

it('takes a test for no money once the app is in production', function () {
    config(['sunrice-saas.midtrans.sandbox' => false, 'sunrice-saas.midtrans.server_key' => 'Mid-server-not-a-real-key']);
    $this->midtrans->is($this->reference, 'settlement');
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->reference))->assertOk();
    expect(($this->is)())->toBe([PaymentStatus::Pending, InvoiceStatus::Open, false])->and($this->midtrans->asked)->toBe([]);

    // And who pays then gets a page of production.
    [$this->midtrans->host, $this->midtrans->key] = ['midtrans.com', 'Mid-server-not-a-real-key'];
    expect(Midtrans::open($this->invoice, 'https://kelas.example.com/back'))->toStartWith('https://app.midtrans.com/')->and($this->payment->refresh()->status)->toBe(PaymentStatus::Failed)->and($this->midtrans->asked())->toBe(['POST /snap/v1/transactions']);

    // The money on the first is known as soon as the sandbox is back.
    expect($this->payment->check_at)->not->toBeNull();
    config(['sunrice-saas.midtrans.sandbox' => true, 'sunrice-saas.midtrans.server_key' => FakeMidtrans::KEY]);
    [$this->midtrans->host, $this->midtrans->key] = ['sandbox.midtrans.com', FakeMidtrans::KEY];
    $this->travel(1)->days();
    $this->artisan('saas:midtrans');
    expect(($this->is)())->toBe([PaymentStatus::Paid, InvoiceStatus::Paid, true]);
});

it('refuses a body that is too large before anything looks at it', function (string $type) {
    $server = ['CONTENT_TYPE' => $type, 'HTTP_ACCEPT' => 'application/json'];
    $message = json_encode($this->midtrans->message($this->reference, ['transaction_status' => 'settlement', 'padding' => str_repeat('a', 65_536)]));
    $this->call('POST', '/saas/midtrans', server: $server, content: $message)->assertStatus(413);
    $this->call('POST', '/saas/midtrans', server: [...$server, 'CONTENT_LENGTH' => 70_000], content: '{}')->assertStatus(413);
    $this->call('POST', '/saas/midtrans', server: $server, content: '{}')->assertForbidden();
    expect($this->midtrans->asked)->toBe([]);
    // The rest of the app decides about its own.
    $this->call('POST', '/saas/something', server: $server, content: $message)->assertNotFound();
})->with(['application/json', 'text/plain']);
