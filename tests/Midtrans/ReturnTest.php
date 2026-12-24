<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Notification;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Mail\MidtransMail;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;

/** They come back from the page of Midtrans. What is in the address is only what somebody says (SPEC 11.3). */
beforeEach(function () {
    billing(['midtrans' => true, 'proofEmail' => 'finance@example.com']);
    app()->forgetScopedInstances();
    $this->olga = user('Olga');
    $this->rina = staff('Rina', 'saas.payments.view', 'saas.payments.review');
    $this->opened = function (Invoice $invoice): Payment {
        Midtrans::open($invoice, 'https://kelas.example.com/back');

        return Payment::query()->where('invoice_id', $invoice->id)->where('method', 'midtrans')->latest('id')->first();
    };
    $this->payment = ($this->opened)($this->invoice = payment($this->olga)->invoice);
    $this->back = fn (array $said, ?Invoice $invoice = null) => $this->actingAs($this->olga, 'account')->get('/app/invoices/'.($invoice ?? $this->invoice)->id.'/midtrans?'.http_build_query($said));
    $this->follow = function (int $minutes): void {
        $this->travel($minutes)->minutes();
        $this->midtrans->asked = [];
        $this->artisan('saas:midtrans');
    };
    $this->reject = function (Payment $payment): void {
        $this->actingAs($this->rina->fresh(), 'web')->post("/admin/saas/payments/{$payment->id}/reject", ['note' => 'Nothing came'])->assertSessionHasNoErrors();
    };
    $this->sent = fn (): int => Notification::sent(new AnonymousNotifiable, MidtransMail::class)->count();
    $this->waits = fn (): array => [$this->payment->refresh()->status, ($this->sent)()];
    $this->nothing = fn (): bool => Subscription::query()->doesntExist() && $this->invoice->refresh()->status !== InvoiceStatus::Paid;
    $this->paid = ['order_id' => $this->payment->reference, 'transaction_status' => 'settlement', 'transaction_id' => 'mt-of-dana'];
});

it('writes down that they say they paid before it asks, whatever Midtrans answers then', function (?int $down) {
    Exceptions::fake();
    $this->midtrans->down = $down;
    ($this->back)($this->paid)->assertRedirect();
    expect($this->payment->refresh()->details['midtrans'])->toMatchArray(['claimed' => 'paid', 'said' => 'mt-of-dana']);
    $this->midtrans->down = null;
    ($this->follow)(60 * 25);
    expect(($this->waits)())->toBe([PaymentStatus::Review, 1])->and(Midtrans::came($this->payment))->toBeFalse()->and(Midtrans::doubt($this->payment))->toBe('lost')->and(($this->nothing)())->toBeTrue();
    foreach (range(1, 5) as $_) {
        ($this->back)($this->paid);
        ($this->follow)(60 * 24);
    }
    expect(($this->waits)())->toBe([PaymentStatus::Review, 1])->and(($this->nothing)())->toBeTrue();
})->with(['nothing' => [0], 'an error' => [500], 'that it may not' => [403], 'that it is too much' => [429], 'that it isn\'t there' => [null]]);

it('writes it down also when they opened too many pages to ask about', function () {
    foreach (range(1, 31) as $_) {
        ($this->back)([]);
    }
    $this->midtrans->asked = [];
    ($this->back)($this->paid);
    expect($this->midtrans->asked)->toBe([])->and($this->payment->refresh()->details['midtrans']['claimed'])->toBe('paid');
});

it('gives it to staff also when the page was over before they came back', function (Closure $over) {
    $over($this);
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Failed);
    ($this->back)($this->paid);
    ($this->follow)(65);
    expect(($this->waits)())->toBe([PaymentStatus::Review, 1])->and(($this->nothing)())->toBeTrue()->and($this->actingAs($this->rina, 'web')->get('/admin/saas/payments')->viewData('page')['props']['payments']['total'])->toBe(1);
})->with([
    'they pay in another way' => [fn ($test) => Midtrans::leave($test->invoice)],
    'another invoice came instead' => [function ($test): void {
        $test->invoice->forceFill(['status' => InvoiceStatus::Void])->save();
        Midtrans::leave($test->invoice);
    }],
    'what they chose ran out' => [function ($test): void {
        $test->midtrans->is($test->payment->reference, 'expire');
        $test->postJson('/saas/midtrans', $test->midtrans->message($test->payment->reference))->assertOk();
    }],
    'its day is over' => [fn ($test) => ($test->follow)(60 * 25)],
]);

it('asks later about a page that was over when Midtrans is down as they come back', function () {
    ($this->follow)(60 * 25);
    expect(($this->waits)())->toBe([PaymentStatus::Failed, 0])->and($this->payment->check_at)->toBeNull();
    $this->midtrans->down = 500;
    Exceptions::fake();
    ($this->back)($this->paid);
    $this->midtrans->down = null;
    ($this->follow)(1);
    expect(($this->waits)())->toBe([PaymentStatus::Review, 1]);
});

it('finds it later by the number they came back with', function () {
    $this->midtrans->down = 500;
    Exceptions::fake();
    ($this->back)($this->paid);
    $this->midtrans->down = null;
    $this->midtrans->orders['hidden'] = ['transaction_id' => 'mt-of-dana', 'order_id' => $this->payment->reference, 'gross_amount' => '100000.00', 'currency' => 'IDR', 'transaction_status' => 'settlement', 'status_code' => '200'];
    ($this->follow)(6);
    expect(($this->waits)())->toBe([PaymentStatus::Paid, 0])->and($this->payment->details['midtrans'])->not->toHaveKeys(['claimed', 'said']);
});

it('believes Midtrans when it knows what became of that payment', function () {
    ($this->back)($this->paid);
    $this->midtrans->is($this->payment->reference, 'expire', ['transaction_id' => 'mt-of-dana']);
    ($this->follow)(60 * 25);
    expect(($this->waits)())->toBe([PaymentStatus::Failed, 0]);
});

it('takes no answer about another try for one about what they say they paid', function () {
    ($this->back)($this->paid);
    $this->midtrans->is($this->payment->reference, 'expire', ['transaction_id' => 'mt-another']);
    ($this->follow)(60 * 25);
    expect(($this->waits)())->toBe([PaymentStatus::Review, 1])->and(Paper::row($this->invoice->refresh())['state'])->toBe('review');
});

it('asks nobody to look when they say so too late, or after staff decided', function () {
    ($this->back)($this->paid);
    ($this->follow)(60 * 25);
    ($this->reject)($this->payment);
    $this->midtrans->asked = [];
    ($this->back)($this->paid);
    expect($this->midtrans->asked)->toBe([]);
    ($this->follow)(60 * 25);
    expect(($this->waits)())->toBe([PaymentStatus::Failed, 1]);

    $ben = ($this->opened)(payment($him = user('Ben'))->invoice);
    ($this->follow)(60 * 24 * 3);
    $this->actingAs($him, 'account')->get("/app/invoices/{$ben->invoice_id}/midtrans?transaction_status=settlement");
    ($this->follow)(60);
    expect($ben->refresh()->status)->toBe(PaymentStatus::Failed)->and(($this->sent)())->toBe(1);
});

it('holds a plan with it no longer than with a proof', function () {
    $this->midtrans->is($this->payment->reference, 'settlement');
    Midtrans::check($this->payment);
    $this->travelTo('2027-02-10 09:00');
    $this->artisan('saas:tick');
    $renewal = Invoice::query()->where('status', InvoiceStatus::Open)->sole();
    foreach (range(1, 3) as $time) {
        $payment = ($this->opened)($renewal);
        ($this->back)(['order_id' => $payment->reference, 'transaction_status' => 'settlement'], $renewal);
        ($this->follow)(60 * 25);
        $this->artisan('saas:tick');
        expect($payment->refresh()->status)->toBe(PaymentStatus::Review)->and(Subscription::query()->sole()->isHeldByProof())->toBe($time < 3);
        $time < 3 && ($this->reject)($payment);
    }
    $this->travelTo(Subscription::query()->sole()->grace_ends_at->addMinutes(5));
    $this->artisan('saas:tick');
    expect(Subscription::query()->sole()->status)->toBe(SubscriptionStatus::Ended);
});

it('sends Midtrans no number that can\'t be one, and keeps none', function (mixed $id) {
    ($this->back)(['transaction_id' => $id, 'transaction_status' => 'settlement'])->assertRedirect();
    $message = $this->midtrans->message($this->payment->reference, ['transaction_id' => $id]);
    $this->postJson('/saas/midtrans', $message)->assertOk();
    expect($this->payment->refresh()->details['midtrans'])->not->toHaveKey('said')
        ->and(array_values(array_unique(array_map(fn (Request $request): string => (string) parse_url($request->url(), PHP_URL_PATH), array_slice($this->midtrans->asked, 1)))))->toBe(["/v2/{$this->payment->reference}/status"])
        ->and(MidtransApi::id("mt-000001\n"))->toBeNull()->and(fn () => MidtransApi::transaction($this->payment->reference, is_string($id) ? $id : ''))->toThrow('This is no number');
})->with(['..', '../../v1/anything', 'a/b/c/d/e/f/g', '%2e%2e%2f%2e%2e', '', 'short', '-begins-so', str_repeat('a', 65), 'mt 000 000 001', 'mt-é-000000', [['mt-000001']]]);

it('believes that the key is refused only when Midtrans says so about nothing of anybody\'s', function () {
    // It says no about this one number.
    $this->midtrans->refuses = 'mt-of-dana';
    Exceptions::fake();
    ($this->back)($this->paid)->assertRedirect();
    expect(MidtransApi::isRefused())->toBeFalse()->and(OwnInvoices::canPay('IDR'))->toBeTrue();
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->payment->reference, ['transaction_id' => 'mt-of-dana']));
    expect(MidtransApi::isRefused())->toBeFalse();
    // And the claim is still heard, and the others are settled.
    $ben = ($this->opened)(payment(user('Ben'))->invoice);
    $this->midtrans->is($ben->reference, 'settlement');
    ($this->follow)(60 * 25);
    expect($ben->refresh()->status)->toBe(PaymentStatus::Paid)->and(($this->waits)())->toBe([PaymentStatus::Review, 1]);

    $this->midtrans->down = 401;
    expect(fn () => MidtransApi::status($this->payment->reference))->toThrow('does not know the server key')->and(MidtransApi::isRefused())->toBeTrue();
});
