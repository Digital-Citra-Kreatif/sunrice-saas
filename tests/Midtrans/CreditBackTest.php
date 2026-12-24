<?php

declare(strict_types=1);

use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Refund;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\StaffChanges;

/** Money went back that was given as credit before: once staff recorded it, it is nobody's credit any more (SPEC 6.4). */
beforeEach(function () {
    billing(['midtrans' => true]);
    app()->forgetScopedInstances();
    $this->olga = user('Olga');
    $this->rina = staff('Rina', 'saas.payments.view', 'saas.payments.refund');
    $this->order = fn (int $price): Invoice => Invoices::issue($this->olga->id, product([], ['monthly_price' => $price])->id, Interval::Month);
    /** They buy it at Midtrans, or with a transfer. */
    $this->buys = function (int $price, bool $online = false): Invoice {
        $invoice = ($this->order)($price);
        if ($online) {
            Midtrans::open($invoice, 'https://kelas.example.com/back');
            $this->payment = Payment::query()->where('invoice_id', $invoice->id)->where('method', 'midtrans')->sole();
            $this->midtrans->is($this->payment->reference, 'settlement', ['gross_amount' => "{$invoice->total}.00"]);
            Midtrans::check($this->payment);
        } else {
            SettlePayment::run(Transfers::begin($invoice)->id);
        }

        return $invoice->refresh();
    };
    $this->back = function (string $status = 'chargeback', array $more = []): void {
        $this->midtrans->is($this->payment->reference, $status, ['gross_amount' => "{$this->payment->amount}.00", ...$more]);
        Midtrans::check($this->payment->refresh());
    };
    $this->record = fn (int $amount, array $more = []) => app(StaffChanges::class)->refund($this->rina, $this->payment->refresh(), ['amount' => $amount, 'refunded' => $this->payment->refunded_amount, 'reason' => 'Midtrans says so', 'confirmed' => [], 'end' => false, ...$more]);
    /** What the next plan costs them, without buying it. */
    $this->asks = function (int $price): int {
        $invoice = ($this->order)($price);

        return tap($invoice->total, fn () => $invoice->forceFill(['status' => InvoiceStatus::Void])->save());
    };
    $this->numbers = fn (): array => Invoice::query()->where('status', InvoiceStatus::Paid)->orderBy('id')->get()->map(fn (Invoice $one): array => [$one->worth, $one->credited, array_values($one->credits ?? [])])->all();
});

it('gives no credit for money that went back after an upgrade, once it is recorded', function () {
    ($this->buys)(100_000, online: true);
    expect(($this->buys)(120_000)->total)->toBe(20_000)->and(($this->asks)(400_000))->toBe(280_000);
    ($this->back)();
    ($this->record)(100_000);

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Refunded)->and(($this->numbers)())->toBe([[0, 0, []], [20_000, 0, []]])->and(($this->asks)(400_000))->toBe(380_000);
});

it('takes it off along a chain of upgrades, each invoice once, however staff record it', function (array $parts, array $asked) {
    ($this->buys)(100_000, online: true);
    ($this->buys)(120_000);
    expect(($this->buys)(200_000)->total)->toBe(80_000)->and(($this->numbers)())->toBe([[100_000, 100_000, []], [120_000, 120_000, [100_000]], [200_000, 0, [120_000]]]);
    ($this->back)();
    foreach ($parts as $i => $part) {
        ($this->record)($part);
        expect(($this->asks)(400_000))->toBe($asked[$i]);
    }

    expect(($this->numbers)())->toBe([[0, 0, []], [20_000, 20_000, []], [100_000, 0, [20_000]]])->and(Midtrans::isUnrecorded($this->payment->refresh()))->toBeFalse();
    expect(fn () => ($this->record)(1))->toThrow(ValidationException::class); // There is no more of it.
})->with(['at once' => [[100_000], [300_000]], 'a part, and the rest' => [[30_000, 70_000], [400_000, 300_000]]]);

it('takes first what nobody got as credit, and only the rest off what they bought with it', function () {
    ($this->buys)(100_000, online: true);
    $this->travel(16)->days(); // About half of it is used.
    $credit = ($bought = ($this->buys)(120_000))->credit;
    ($this->back)('partial_chargeback', ['refund_amount' => '60000.00']);
    expect($credit)->toBeGreaterThan(40_000)->toBeLessThan(60_000);
    ($this->record)(60_000);
    expect(($this->numbers)()[1])->toBe([120_000 - ($credit - 40_000), 0, [40_000]])->and($bought->refresh()->total)->toBe(120_000 - $credit); // What was asked stays what was asked.
});

it('takes no more off the next one than what the one before had passed on', function () {
    ($this->buys)(100_000, online: true);
    ($this->buys)(120_000);
    $this->travel(16)->days();
    $credit = ($this->buys)(200_000)->credit;
    expect($credit)->toBeGreaterThan(50_000)->toBeLessThan(70_000);
    ($this->back)();
    ($this->record)(100_000);
    // Of the second, this much was used here and paid with that money.
    $gone = 100_000 - (120_000 - $credit);
    expect(($this->numbers)())->toBe([[0, 0, []], [20_000, $credit - $gone, []], [200_000 - $gone, 0, [$credit - $gone]]]);
});

it('counts tax as the invoice did', function (bool $included, int $worth) {
    billing(['midtrans' => true, 'taxRate' => 1_100, 'taxIncluded' => $included]);
    app()->forgetScopedInstances();
    ($this->buys)(100_000, online: true);
    $second = ($this->buys)(200_000);
    ($this->back)();
    ($this->record)($this->payment->amount);
    expect($second->refresh()->worth)->toBe($worth)->and($second->credits)->toBeNull();
})->with(['on top' => [false, 100_000], 'in the price' => [true, 100_000]]);

it('never goes below zero, and leaves what a transfer brought in', function () {
    ($this->buys)(100_000, online: true);
    ($this->buys)(120_000);
    Invoice::query()->latest('id')->first()->forceFill(['worth' => 60_000])->save(); // Something else was taken off already.
    ($this->back)();
    ($this->record)(100_000);
    expect(($this->numbers)())->toBe([[0, 0, []], [0, 0, []]])->and(($this->asks)(400_000))->toBe(400_000);
});

it('asks staff what happens with a plan that was bought with that credit', function () {
    ($this->buys)(100_000, online: true);
    ($this->buys)(120_000);
    $bought = Invoices::issue($this->olga->id, product(['sites' => 5], ['monthly_price' => 200_000])->id, Interval::Month);
    SettlePayment::run(Transfers::begin($bought)->id);
    settings(['freeLimits' => ['sites' => 1]]);
    $bakery = workspaces()->create($this->olga, 'Bakery');
    [site('One', $bakery), site('Two', $bakery)];
    expect(Refund::has($this->payment->refresh()))->toBeNull(); // Nothing can go back, so there is nothing to ask.
    ($this->back)();
    $page = $this->actingAs($this->rina, 'web')->get("/admin/saas/payments/{$this->payment->id}")->assertOk()->viewData('page')['props'];
    expect($page['payment'])->toMatchArray(['has' => 'credit', 'left' => 100_000]);
    expect(fn () => ($this->record)(100_000, ['end' => null]))->toThrow(ValidationException::class);

    $this->postJson("/admin/saas/payments/{$this->payment->id}/refund/impact", ['end' => true])->assertExactJson(['sites' => 1]);
    expect(fn () => ($this->record)(100_000, ['end' => true]))->toThrow(ValidationException::class);
    ($this->record)(100_000, ['end' => true, 'confirmed' => ['sites' => 1]]);
    expect(Subscription::query()->sole()->status)->toBe(SubscriptionStatus::Ended);
});

it('leaves the plan when staff say so, and asks nothing about one that has none of it', function () {
    ($this->buys)(100_000, online: true);
    ($this->buys)(120_000);
    ($this->back)();
    $plan = Subscription::query()->sole();
    ($this->record)(100_000);
    expect(Subscription::query()->sole()->only(['status', 'invoice_id']))->toBe($plan->only(['status', 'invoice_id']));

    $this->travel(60)->days();
    $this->artisan('saas:tick');
    $this->artisan('saas:tick');
    $first = $this->payment;
    ($this->buys)(90_000, online: true);
    ($this->buys)(150_000);
    expect(Refund::has($first->refresh()))->toBeNull();
});
