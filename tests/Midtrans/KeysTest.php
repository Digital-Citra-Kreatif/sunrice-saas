<?php

declare(strict_types=1);

use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route as Routes;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Billing\MidtransException;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;

/** The keys and the mode, and an app without them. */
it('is in the sandbox unless somebody says no', function (mixed $value, bool $isSandbox) {
    config(['sunrice-saas.midtrans.sandbox' => $value]);
    expect(MidtransApi::isSandbox())->toBe($isSandbox);
})->with([[true, true], ['true', true], ['1', true], [null, true], ['', true], ['off please', true], ['production', true], [false, false], ['false', false], ['0', false], ['no', false], ['off', false]]);

it('refuses a key of the other mode, and says so', function (string $key, bool $sandbox, string $why) {
    config(['sunrice-saas.midtrans.server_key' => $key, 'sunrice-saas.midtrans.sandbox' => $sandbox]);
    $invoice = payment(user('Olga'))->invoice;
    expect(MidtransApi::problem())->toContain($why)->not->toContain('not-a-real')->and(Midtrans::isOn())->toBeFalse()->and(Midtrans::state($invoice)['offered'])->toBeFalse()
        ->and(fn () => Midtrans::open($invoice, 'https://x.test'))->toThrow(ValidationException::class)
        ->and(fn () => MidtransApi::status('anything'))->toThrow(MidtransException::class)->and($this->midtrans->asked)->toBe([]);
})->with([
    'the sandbox in production' => ['SB-Mid-server-not-a-real-key', false, 'This is a key of the sandbox, and Midtrans is set to production.'],
    'a client key' => ['SB-Mid-client-not-a-real-key', true, 'This is a client key.'],
]);

it('is not there without a key: no route, no way to pay, and no question about it', function (?string $key) {
    $names = fn (): array => array_values(array_filter(array_map(fn (Route $route): string => (string) $route->getName(), Routes::getRoutes()->getRoutes()), fn (string $name): bool => str_contains($name, 'midtrans') || str_ends_with($name, 'invoices.pay') || str_ends_with($name, 'invoices.back')));
    expect($names())->toHaveCount(3);

    $this->config['sunrice-saas.midtrans.server_key'] = $key;
    $this->deploy(multiTenant: true);
    expect($names())->toBe([])->and(Midtrans::isOn())->toBeFalse();
    $this->postJson('/saas/midtrans', [])->assertNotFound();

    $asked = [];
    DB::listen(function (QueryExecuted $query) use (&$asked): void {
        $asked[] = $query->sql;
    });
    $invoice = payment($olga = user('Olga'))->invoice;
    $page = $this->actingAs($olga, 'account')->get("/app/invoices/{$invoice->id}")->assertOk()->original->getData()['page']['props'];
    expect($page['midtrans'])->toBe(['offered' => false, 'state' => null])->and(array_filter($asked, fn (string $sql): bool => str_contains($sql, 'check_at')))->toBe([]);
    billing(['midtrans' => true, 'bankTransfer' => false]);
    app()->forgetScopedInstances();
    expect(OwnInvoices::canPay())->toBeFalse();
})->with([null, '', '  ']);

it('waits for "migrate" after an update, and all the rest goes on', function () {
    app()->instance(Readiness::MIDTRANS, false);
    $rina = staff('Rina', 'saas.payments.review');
    $invoice = payment($olga = user('Olga'))->invoice;
    expect(Midtrans::isOn())->toBeFalse()->and(OwnInvoices::canPay())->toBeTrue();
    Transfers::submit($invoice, picture());
    app(StaffChanges::class)->payment($rina, Payment::query()->sole(), true, []);
    expect(Payment::query()->sole()->status)->toBe(PaymentStatus::Paid);
    $open = payment($ben = user('Ben'))->invoice;
    $this->actingAs($ben, 'account')->post("/app/invoices/{$open->id}/midtrans")->assertSessionHasErrors('midtrans');
    $this->get("/app/invoices/{$open->id}")->assertInertia(fn (Page $page) => $page->where('takesProof', true)->where('midtrans.offered', false));
    expect($this->midtrans->asked)->toBe([]);
});

it('begins its numbers with a name for this app, that Midtrans can take', function (?string $prefix, string $name, string $begins) {
    config(['sunrice-saas.midtrans.prefix' => $prefix, 'app.name' => $name]);
    Midtrans::open(payment(user('Olga'))->invoice, 'https://x.test');
    $reference = Payment::query()->where('method', 'midtrans')->sole()->reference;
    expect($reference)->toStartWith("{$begins}-")->toMatch('/\A[a-z0-9-]{1,50}\z/')->and(strlen($reference))->toBe(strlen($begins) + 27);
})->with([[null, 'Kelas Kita', 'kelas-kita'], ['', 'A very long name of an app that sells', 'a-very-long-name-of'], ['Shop_2', 'x', 'shop-2'], [null, '!!', 'saas']]);

it('lets staff decide what money is for, and Midtrans whether it is there', function () {
    $invoice = payment(user('Olga'))->invoice;
    Midtrans::open($invoice, 'https://x.test');
    $payment = Payment::query()->where('method', 'midtrans')->sole();
    $rina = staff('Rina', 'saas.payments.review');
    $decide = fn (bool $approve) => app(StaffChanges::class)->payment($rina, $payment, $approve, ['note' => 'I say so']);
    $this->midtrans->is($payment->reference, 'capture', ['fraud_status' => 'challenge']);
    Midtrans::check($payment);
    expect(fn () => $decide(true))->toThrow(ValidationException::class, 'Midtrans has doubts')->and(fn () => $decide(false))->toThrow(ValidationException::class, 'Midtrans has doubts');

    $this->midtrans->is($payment->reference, 'settlement', ['gross_amount' => '99000.00']);
    Midtrans::check($payment);
    expect(fn () => $decide(false))->toThrow(ValidationException::class, 'can\'t be rejected')->and($payment->refresh()->status)->toBe(PaymentStatus::Review);
    $decide(true);
    expect($payment->refresh()->status)->toBe(PaymentStatus::Paid);
});

it('lets staff make no invoice that nobody can pay', function (string $currency, bool $bankTransfer, bool $can) {
    billing(['midtrans' => true, 'bankTransfer' => $bankTransfer]);
    $product = product([], ['monthly_price' => 10, 'currency' => $currency]);
    $make = fn (): Invoice => app(StaffChanges::class)->invoice(staff('Rina', 'saas.invoices.create'), user('Ben'), ['version' => Subscription::version(null), 'product' => $product->id, 'interval' => 'month', 'reason' => 'They asked']);
    $can ? expect($make()->currency)->toBe($currency) : expect($make)->toThrow(ValidationException::class, 'in rupiah')->and(Invoice::query()->exists())->toBeFalse();
})->with([['USD', false, false], ['USD', true, true], ['IDR', false, true]]);

it('tries a key that only looks odd, and says that it can be of the other mode when Midtrans doesn\'t know it', function () {
    config(['sunrice-saas.midtrans.server_key' => 'Mid-server-not-a-real-key']);
    $this->midtrans->key = 'Mid-server-not-a-real-key';
    $invoice = payment(user('Olga'))->invoice;
    expect(Midtrans::why())->toBeNull()->and(Midtrans::open($invoice, 'https://x.test'))->toContain('token-');

    $this->midtrans->down = 401;
    expect(fn () => MidtransApi::try())->toThrow(MidtransException::class, 'It can be of the other mode');
    expect(Midtrans::why())->toContain('other mode')->not->toContain('not-a-real')->and(Midtrans::isOn())->toBeFalse()->and(Midtrans::state($invoice)['offered'])->toBeTrue(); // They have a page.

    // It is tried by itself until it works again, and another key is a new start.
    $this->midtrans->asked = [];
    $this->artisan('saas:midtrans')->assertFailed();
    expect($this->midtrans->asked())->toBe(['GET /v2/ID/status'])->and(Midtrans::isOn())->toBeFalse();
    // An outage says nothing about the key.
    foreach ([0, 408, 429, 500, 503] as $down) {
        $this->midtrans->down = $down;
        $this->artisan('saas:midtrans')->assertFailed();
        expect(Midtrans::isOn())->toBeFalse();
    }
    config(['sunrice-saas.midtrans.server_key' => FakeMidtrans::KEY]);
    expect(Midtrans::isOn())->toBeTrue();
    config(['sunrice-saas.midtrans.server_key' => 'Mid-server-not-a-real-key']);
    $this->midtrans->down = null;
    $this->artisan('saas:midtrans')->assertSuccessful();
    expect(Midtrans::isOn())->toBeTrue();
});

it('doesn\'t take one refusal of a right for a wrong key', function (int $down) {
    $this->midtrans->down = $down;
    expect(fn () => MidtransApi::try())->toThrow(MidtransException::class)->and(Midtrans::isOn())->toBeTrue();
})->with([0, 403, 429, 500]);
