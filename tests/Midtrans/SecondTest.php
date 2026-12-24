<?php

declare(strict_types=1);

use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Credit;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Mail\MidtransMail;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\StaffChanges;

/** Money that came twice, and money that staff have to find (SPEC 11.3). */
beforeEach(function () {
    billing(['midtrans' => true, 'proofEmail' => 'finance@example.com']);
    app()->forgetScopedInstances();
    $this->olga = user('Olga');
    $this->rina = staff('Rina', 'saas.payments.view', 'saas.payments.review', 'saas.payments.refund');
    Midtrans::open($this->invoice = payment($this->olga)->invoice, 'https://kelas.example.com/back');
    $this->first = Payment::query()->where('method', 'midtrans')->sole();
    $this->says = function (string $status, array $more = []): void {
        $this->midtrans->is($order = $this->first->reference, $status, $more);
        $this->postJson('/saas/midtrans', $this->midtrans->message($order))->assertOk();
    };
    /** The same invoice, paid once more. */
    $this->again = function (array $more = []): Payment {
        $this->midtrans->orders['other'] = [...$this->midtrans->orders[$this->first->reference], 'order_id' => $this->first->reference, 'transaction_id' => 'mt-other', 'transaction_status' => 'settlement', ...$more];
        $this->postJson('/saas/midtrans', $this->midtrans->message('other'))->assertOk();

        return Payment::query()->where('method', 'midtrans')->whereKeyNot($this->first->id)->sole();
    };
    $this->record = fn (Payment $payment, int $amount, bool $end = false) => app(StaffChanges::class)->refund($this->rina, $payment->refresh(), ['amount' => $amount, 'refunded' => $payment->refunded_amount, 'reason' => 'Midtrans says so', 'confirmed' => [], 'end' => $end]);
    $this->approve = fn (Payment $payment) => app(StaffChanges::class)->payment($this->rina, $payment->refresh(), true, ['note' => '']);
    $this->plan = fn (): Subscription => Subscription::query()->sole();
    $this->credit = fn (): int => Credit::sum(Credit::of(($this->plan)(), 'IDR', 0, false));
    $this->shown = fn (Payment $payment): bool => $this->actingAs($this->rina, 'web')->get("/admin/saas/payments/{$payment->id}")->assertOk()->viewData('page')['props']['payment']['midtrans']['replaces'];
});

it('lets staff approve the second in the place of the first, once all of that is gone', function (Closure $gone) {
    ($this->says)('settlement');
    $second = ($this->again)();
    [$plan, $credit] = [($this->plan)()->getAttributes(), ($this->credit)()];
    expect(($this->shown)($second))->toBeFalse()->and(fn () => ($this->approve)($second))->toThrow(ValidationException::class);
    $gone($this);
    expect(($this->shown)($second))->toBeTrue()->and(($this->credit)())->toBe(0);
    Notification::fake();
    ($this->approve)($second);

    expect($second->refresh())->status->toBe(PaymentStatus::Paid)->reviewed_by->toBe($this->rina->id)->paid_at->not->toBeNull()
        ->and($this->first->refresh())->status->toBe(PaymentStatus::Refunded)->refunded_amount->toBe($this->first->received())->and(Midtrans::isUnrecorded($this->first))->toBeFalse()
        ->and($this->invoice->refresh())->status->toBe(InvoiceStatus::Paid)->worth->toBe(100_000)->and(($this->plan)()->getAttributes())->toBe($plan)->and(($this->credit)())->toBe($credit);
    Notification::assertSentToTimes($this->olga, PaymentMail::class, 1);

    // From now on it is the payment of this invoice.
    expect(Paper::of($this->invoice)->getContent())->toContain('Payment method')->not->toContain('Refunded')
        ->and(fn () => ($this->approve)($second))->toThrow(ValidationException::class);
    ($this->record)($second, 100_000, end: true);
    expect($second->refresh()->status)->toBe(PaymentStatus::Refunded)->and($this->invoice->refresh()->worth)->toBe(0)->and(($this->plan)()->status)->toBe(SubscriptionStatus::Ended);
})->with([
    'and nobody recorded it' => [fn ($test) => ($test->says)('chargeback')],
    'and staff recorded it' => [function ($test): void {
        ($test->says)('refund');
        ($test->record)($test->first, 100_000);
    }],
    'and staff recorded it in parts' => [function ($test): void {
        ($test->says)('chargeback');
        ($test->record)($test->first, 30_000);
        ($test->record)($test->first, 70_000);
    }],
]);

it('gives back what the period was worth once, also when the second went back too and a third came', function (bool $isRecorded) {
    ($this->says)('settlement');
    $second = ($this->again)();
    ($this->says)('chargeback');
    $isRecorded && ($this->record)($this->first, 100_000);
    ($this->approve)($second);
    ($this->record)($second, 100_000);
    expect($this->invoice->refresh()->worth)->toBe(0);
    $this->midtrans->orders['third'] = [...$this->midtrans->orders['other'], 'transaction_id' => 'mt-third'];
    $this->postJson('/saas/midtrans', $this->midtrans->message('third'))->assertOk();
    $third = Payment::query()->latest('id')->first();
    ($this->approve)($third);
    expect($third->refresh()->status)->toBe(PaymentStatus::Paid)->and($this->invoice->refresh()->worth)->toBe(100_000)->and([$this->first->refresh()->status, $second->refresh()->status])->toBe([PaymentStatus::Refunded, PaymentStatus::Refunded]);
})->with(['the first was recorded' => [true], 'or not' => [false]]);

it('gives that back once also when the second came after staff recorded the first', function () {
    ($this->says)('settlement');
    ($this->says)('chargeback');
    ($this->record)($this->first, 100_000);
    $second = ($this->again)();
    expect($second->details['midtrans'])->not->toHaveKey('took');
    ($this->approve)($second);
    expect($this->invoice->refresh()->worth)->toBe(100_000);
});

it('approves no second one that isn\'t as much, or not all there, or for what they no longer have', function (Closure $but) {
    ($this->says)('settlement');
    $second = $but($this);
    expect(($this->shown)($second))->toBeFalse()->and(fn () => ($this->approve)($second))->toThrow(ValidationException::class)->and($second->refresh()->status)->toBe(PaymentStatus::Review)
        ->and($this->invoice->refresh()->worth)->toBeLessThanOrEqual(100_000);
})->with([
    'another amount' => [function ($test): Payment {
        ($test->says)('chargeback');

        return ($test->again)(['gross_amount' => '1.00']);
    }],
    'a part of it went back' => [function ($test): Payment {
        ($test->says)('chargeback');

        return ($test->again)(['transaction_status' => 'partial_refund', 'refund_amount' => '1000.00']);
    }],
    'the first is still there for a part' => [function ($test): Payment {
        $second = ($test->again)();
        ($test->says)('partial_chargeback', ['refund_amount' => '99999.00']);

        return $second;
    }],
    'the plan ended with the first' => [function ($test): Payment {
        $second = ($test->again)();
        ($test->says)('chargeback');
        ($test->record)($test->first, 100_000, end: true);

        return $second;
    }],
    'a test, and the app is in production now' => [function ($test): Payment {
        $second = ($test->again)();
        ($test->says)('chargeback');
        config(['sunrice-saas.midtrans.sandbox' => false, 'sunrice-saas.midtrans.server_key' => 'Mid-server-not-a-real-key']);

        return $second;
    }],
]);

it('holds no plan with a second payment, and lets them buy meanwhile', function (string $amount) {
    ($this->says)('settlement');
    ($this->again)(['gross_amount' => $amount]);
    expect(($this->plan)()->isHeldByProof())->toBeFalse();
    $this->actingAs($this->olga, 'account')->post('/app/plan/buy', ['version' => Subscription::version(($this->plan)()), 'product' => product(['sites' => 9], ['name' => 'Large', 'monthly_price' => 300_000])->id, 'interval' => 'month'])->assertSessionHasNoErrors();
    $large = Invoice::query()->where('status', InvoiceStatus::Open)->sole();
    Invoices::withdraw($this->olga->id);
    expect($large->total)->toBeGreaterThan(0);

    $this->travelTo('2027-02-11 09:00');
    $this->artisan('saas:tick');
    expect(($this->plan)()->status)->toBe(SubscriptionStatus::Grace);
    $this->travelTo(($this->plan)()->grace_ends_at->addMinutes(5));
    $this->artisan('saas:tick');
    expect(($this->plan)()->status)->toBe(SubscriptionStatus::Ended);
})->with(['100000.00', '1.00']);

it('shows staff money that came and can\'t be settled, with one mail, and settles it when that works again', function () {
    $isBroken = true;
    Invoice::updating(function () use (&$isBroken): void {
        ! $isBroken || throw new RuntimeException('Something in the app is broken.');
    });
    $this->midtrans->is($this->first->reference, 'settlement');
    $this->travel(6)->minutes();
    $this->artisan('saas:midtrans')->assertFailed();
    $sent = fn (): int => Notification::sent(new AnonymousNotifiable, MidtransMail::class)->count();
    $list = fn (): int => $this->actingAs($this->rina, 'web')->get('/admin/saas/payments')->viewData('page')['props']['payments']['total'];
    expect($this->first->refresh()->status)->toBe(PaymentStatus::Review)->and(Midtrans::came($this->first))->toBeTrue()->and($sent())->toBe(1)->and($list())->toBe(1);
    $this->travel(70)->minutes();
    $this->artisan('saas:midtrans')->assertFailed();
    expect($sent())->toBe(1);

    $isBroken = false;
    $this->travel(3)->hours();
    $this->artisan('saas:midtrans')->assertSuccessful();
    expect($this->first->refresh()->status)->toBe(PaymentStatus::Paid)->and($this->invoice->refresh()->status)->toBe(InvoiceStatus::Paid)->and(Subscription::query()->count())->toBe(1);
});

it('lists money that came also before that, and tells the customer that it is looked at', function () {
    $this->first->forceFill(['details' => ['midtrans' => [...$this->first->details['midtrans'], 'came' => true]]])->save();
    $this->actingAs($this->olga, 'account')->get("/app/invoices/{$this->invoice->id}/print")->assertOk();
    expect($this->actingAs($this->rina, 'web')->get('/admin/saas/payments')->viewData('page')['props']['payments']['total'])->toBe(1);
});

it('names the order of each doubt in saas:off', function () {
    ($this->says)('capture', ['fraud_status' => 'challenge']);
    Artisan::call('saas:off');
    expect((string) preg_replace(['/\.{3,}/', '/\s+/'], ['', ' '], Artisan::output()))->toContain("{$this->invoice->number}, IDR 100000 {$this->first->reference}");
});
