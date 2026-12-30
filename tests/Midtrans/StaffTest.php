<?php

declare(strict_types=1);

use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;

/** The switch, and what staff see of a payment. */
beforeEach(function () {
    $this->actingAs($this->rina = staff('Rina', 'saas.settings.billing', 'saas.payments.view', 'saas.payments.review', 'saas.payments.refund', 'saas.invoices.view', 'saas.invoices.void'));
    $this->save = function (array $instead) {
        app()->forgetScopedInstances();

        return $this->put('/admin/settings/billing', billingForm($instead));
    };
    $this->mode = fn (bool $sandbox, ?string $key) => config(['sunrice-saas.midtrans.sandbox' => $sandbox, 'sunrice-saas.midtrans.server_key' => $key]);
    /** A payment of which Midtrans says this, and its page. */
    $this->shown = function (string $status, array $more = []): array {
        $this->midtrans->is($this->payment->reference, $status, $more);
        Midtrans::check($this->payment);

        return $this->get("/admin/saas/payments/{$this->payment->id}")->assertOk()->viewData('page')['props'];
    };
    $this->pay = function (): void {
        Midtrans::open(payment(user('Olga'))->invoice, 'https://kelas.example.com/back');
        $this->payment = Payment::query()->where('method', 'midtrans')->sole();
    };
});

it('turns on and off with a reason, and writes that down', function () {
    ($this->save)(['midtrans' => false])->assertSessionHasNoErrors();
    expect((new BillingSettings)->midtrans)->toBeFalse()->and(Activity::query()->latest('id')->first()->properties['values'])->toEqual(['Midtrans' => ['from' => 'on', 'to' => 'off']]);
    ($this->save)(['midtrans' => true])->assertSessionHasNoErrors();
    expect((new BillingSettings)->midtrans)->toBeTrue();
});

it('says whether the keys are there and which mode, and never the keys', function (bool $sandbox, ?string $key, array $is) {
    ($this->mode)($sandbox, $key);
    $page = $this->get('/admin/settings/billing')->assertOk();
    $said = $page->viewData('page')['props']['midtrans'];
    expect([$said['hasKey'], $said['sandbox'], $said['problem'] === null])->toBe($is)->and($page->content())->not->toContain('not-a-real');
})->with([
    'the sandbox' => [true, FakeMidtrans::KEY, [true, true, true]], 'production' => [false, 'Mid-server-not-a-real-key', [true, false, true]],
    'none' => [true, null, [false, true, false]], 'of the other mode' => [false, FakeMidtrans::KEY, [true, false, false]], 'one that only looks odd' => [true, 'Mid-server-not-a-real-key', [true, true, true]],
]);

it('says in the language of staff that its tables are not there yet', function () {
    app()->instance(Readiness::MIDTRANS, false);
    app()->setLocale('id');
    expect(Midtrans::why())->toBe('Midtrans belum terpasang sepenuhnya.');
});

it('is a way to pay by itself, and the last one that works can\'t be turned off', function () {
    ($this->save)(['bankTransfer' => false])->assertSessionHasNoErrors();
    expect(OwnInvoices::canPay())->toBeTrue();
    ($this->save)(['midtrans' => false])->assertSessionHasErrors('bankTransfer');
    ($this->mode)(true, null);
    ($this->save)(['daysToPay' => 9])->assertSessionHasErrors('bankTransfer'); // On, and it can't work.
    ($this->save)(['midtrans' => false, 'billing' => false])->assertSessionHasNoErrors();
});

it('turns on only when it can work', function (Closure $wrong, string $why) {
    billing(['midtrans' => false]);
    $wrong($this);
    ($this->save)(['midtrans' => true])->assertSessionHasErrors('midtrans');
    expect(session('errors')->first('midtrans'))->toContain($why)->not->toContain('not-a-real')->and((new BillingSettings)->midtrans)->toBeFalse();

    // Who had it on before can still change the rest.
    billing(['midtrans' => true]);
    ($this->save)(['daysToPay' => 9])->assertSessionHasNoErrors();
    expect(Midtrans::isOn())->toBeFalse();
})->with([
    'no key' => [fn ($test) => ($test->mode)(true, ''), 'no server key'], 'the other mode' => [fn ($test) => ($test->mode)(false, FakeMidtrans::KEY), 'key of the sandbox'],
    'another currency' => [fn () => config(['sunrice-saas.currency' => 'USD']), 'only for prices in rupiah'],
]);

it('shows staff what Midtrans said, and nowhere the page to pay on', function () {
    ($this->pay)();
    $page = $this->get("/admin/saas/payments/{$this->payment->id}")->assertOk();
    $gateway = $this->payment->details['midtrans'];
    expect($page->content())->not->toContain($gateway['token'])->not->toContain('redirection');
    $page->assertInertia(fn (Page $page) => $page->where('payment.method', 'midtrans')->where('payment.proof', null)->where('payment.midtrans', ['order' => $this->payment->reference, 'came' => false, 'wentBack' => false, 'back' => 0, 'unrecorded' => false, 'stuck' => false, 'replaces' => false, 'ownMode' => true, 'sandbox' => true]));

    $shown = ($this->shown)('settlement', ['payment_type' => 'qris']);
    expect($shown['payment']['midtrans'])->toEqual(['order' => $this->payment->reference, 'came' => true, 'wentBack' => false, 'back' => 0, 'unrecorded' => false, 'stuck' => false, 'replaces' => false, 'ownMode' => true, 'sandbox' => true, 'status' => 'settlement', 'type' => 'qris', 'transaction' => 'mt-000000', 'amount' => '100000.00', 'currency' => 'IDR'])
        ->and($shown['payment']['status'])->toBe('paid')->and($shown['payment']['left'])->toBe(100_000);
    $this->get('/admin/saas/payments')->assertInertia(fn (Page $page) => $page->where('payments.total', 1)->where('payments.rows.0.method', 'midtrans'));
    $this->get("/admin/saas/invoices/{$this->payment->invoice_id}")->assertInertia(fn (Page $page) => $page->where('payments.0.method', 'midtrans'));
});

it('leaves a doubted card to Midtrans, and lets staff give back what can\'t be used', function () {
    ($this->pay)();
    $shown = ($this->shown)('capture', ['fraud_status' => 'challenge']);
    expect([$shown['payment']['status'], $shown['payment']['midtrans']['came'], $shown['payment']['left']])->toBe(['review', false, 0]);
    $this->post("/admin/saas/payments/{$this->payment->id}/approve", [])->assertSessionHasErrors('note');
    $this->post("/admin/saas/payments/{$this->payment->id}/refund", ['amount' => 100_000, 'refunded' => 0, 'reason' => 'Doubt', 'confirmed' => []])->assertSessionHasErrors('amount');
    $this->post("/admin/saas/invoices/{$this->payment->invoice_id}/void", ['reason' => 'Gone'])->assertSessionHasErrors(['reason' => 'A payment for it waits for an answer. Decide about that first.']);

    $shown = ($this->shown)('settlement', ['gross_amount' => '99000.00']);
    expect([$shown['payment']['status'], $shown['payment']['midtrans']['came'], $shown['payment']['midtrans']['amount'], $shown['payment']['left']])->toBe(['review', true, '99000.00', 99_000]);
    $this->post("/admin/saas/payments/{$this->payment->id}/refund", ['amount' => 99_000, 'refunded' => 0, 'reason' => 'Given back in Midtrans', 'confirmed' => []])->assertSessionHasNoErrors();
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Refunded)->and($this->payment->invoice->status)->toBe(InvoiceStatus::Open);
});

it('says when all of it went back already', function (string $status, bool $wentBack) {
    ($this->pay)();
    $shown = ($this->shown)($status)['payment'];
    expect([$shown['status'], $shown['left'], $shown['midtrans']['came'], $shown['midtrans']['wentBack']])->toBe(['review', 100_000, true, $wentBack]);
})->with([['refund', true], ['chargeback', true], ['partial_refund', false]]);

it('warns on the dashboard when a server for customers takes test money', function () {
    $texts = fn (): array => array_column($this->get('/admin')->assertOk()->original->getData()['page']['props']['notices'] ?? [], 'text');
    $text = 'Midtrans is set to its sandbox, so customers get a plan without paying real money. Ask your developer to switch it to production.';
    expect($texts())->not->toContain($text);
    app()->detectEnvironment(fn (): string => 'production');
    expect($texts())->toContain($text);
    ($this->mode)(false, 'Mid-server-not-a-real-key');
    expect($texts())->not->toContain($text);
});

it('lists what something came of, and the ways that weren\'t taken only when somebody looks for them', function () {
    ($this->pay)();
    $total = fn (string $query = ''): int => $this->get("/admin/saas/payments{$query}")->assertOk()->viewData('page')['props']['payments']['total'];
    $onInvoice = fn (): array => array_column($this->get("/admin/saas/invoices/{$this->payment->invoice_id}")->viewData('page')['props']['payments'], 'status');
    expect([$total(), $total('?status=pending'), $onInvoice()])->toBe([0, 2, []]);

    ($this->shown)('deny'); // Midtrans knows this one, so it can be found there.
    expect([$total(), $onInvoice()])->toBe([0, ['pending']]);
    ($this->shown)('settlement');
    expect([$total(), $total('?status=failed'), $total('?status=back'), $onInvoice()])->toBe([1, 1, 0, ['paid']]);
});

it('shows a proof that was rejected, and money that waits', function () {
    $invoice = payment(user('Olga'), proof: picture())->invoice;
    $this->post('/admin/saas/payments/'.Payment::query()->sole()->id.'/reject', ['note' => 'Not there'])->assertSessionHasNoErrors();
    expect($this->get('/admin/saas/payments')->viewData('page')['props']['payments']['total'])->toBe(1)->and($this->get("/admin/saas/invoices/{$invoice->id}")->viewData('page')['props']['payments'])->toHaveCount(1);
});

it('cannot mark an invoice paid over a mismatched gateway payment awaiting review', function () {
    ($this->pay)();
    ($this->shown)('settlement', ['gross_amount' => '99000.00']);
    $this->actingAs(staff('Mira', 'saas.invoices.view', 'saas.invoices.paid'));
    $url = "/admin/saas/invoices/{$this->payment->invoice_id}";
    expect($this->get($url)->viewData('page')['props']['may']['paid'])->toBeFalse();
    $this->post("{$url}/paid", ['amount' => 100_000, 'currency' => 'IDR', 'reason' => 'Statement'])->assertSessionHasErrors('reason');
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Review)
        ->and($this->payment->invoice->status)->toBe(InvoiceStatus::Open);
});
