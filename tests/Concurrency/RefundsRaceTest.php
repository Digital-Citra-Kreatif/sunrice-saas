<?php

declare(strict_types=1);

use Illuminate\Database\DeadlockException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Staff\StaffChanges;

/* Money that goes back, or an invoice that is made void, while something else happens to it. */
beforeEach(function () {
    raceBilling();
    Notification::fake();
    Storage::fake('local');
    $this->olga = user('Olga', ['email' => 'olga@race.example.com']);
    $this->staff = array_map(function (int $i) {
        $staff = staff("Rina {$i}", 'saas.payments.refund', 'saas.payments.review', 'saas.invoices.void');
        $staff->forceFill(['email' => "rina{$i}@race.example.com"])->save();

        return $staff;
    }, range(1, 5));
    $this->refund = fn ($staff, Payment $payment, int $amount, array $form = ['end' => false]) => fn () => app(StaffChanges::class)->refund($staff, $payment, ['amount' => $amount, 'refunded' => 0, 'reason' => 'A race', ...$form]);
    $this->isClean = fn (array $results) => expect($results)->not->toContain(QueryException::class)->not->toContain(DeadlockException::class)->not->toContain('');
});

afterEach(function () {
    if (isset($this->olga)) {
        DB::table('sunrice_activity')->whereIn('subject_type', ['payment', 'customer', 'invoice'])->delete();
    }
});

it('writes down once what more staff note at once', function (string $table) {
    SettlePayment::run(($payment = payment($this->olga))->id);
    $ids = ['users' => $this->olga->id, 'saas_payments' => $payment->id];
    $results = $this->race($table, $ids[$table], array_map(fn ($staff) => ($this->refund)($staff, $payment, 40_000), $this->staff));

    expect(array_count_values($results))->toEqual(['ok' => 1, ValidationException::class => 4])->and($payment->refresh()->refunded_amount)->toBe(40_000)
        ->and($payment->invoice->refresh()->worth)->toBe(60_000);
})->with(['users', 'saas_payments']);

it('gives nothing back and as credit too', function (int $round) {
    SettlePayment::run(($payment = payment($this->olga))->id);
    $large = product(['sites' => 9], ['name' => 'Large', 'monthly_price' => 400_000]);
    $upgrade = Transfers::begin(Invoices::issue($this->olga->id, $large->id, Interval::Month));
    $results = $this->race('users', $this->olga->id, [
        ($this->refund)($this->staff[0], $payment, 100_000), ($this->refund)($this->staff[1], $payment, 60_000), ($this->refund)($this->staff[2], $payment, 60_000, []),
        fn () => SettlePayment::run($upgrade->id), fn () => SettlePayment::run($upgrade->id),
    ]);

    ($this->isClean)($results);
    $payment->refresh();
    expect($payment->refunded_amount + $payment->invoice->refresh()->credited)->toBeLessThanOrEqual(100_000)
        // What they have cost what they paid and did not get back.
        ->and($upgrade->invoice->refresh()->worth)->toBe(300_000 + $payment->invoice->credited);
})->with([1, 2]);

it('approves or sends back, and never both', function () {
    $payment = payment($this->olga, proof: picture());
    $results = $this->race('users', $this->olga->id, [
        ...array_map(fn ($staff) => ($this->refund)($staff, $payment, 100_000, []), array_slice($this->staff, 0, 2)),
        ...array_map(fn ($staff) => fn () => app(StaffChanges::class)->payment($staff, $payment, true, ['note' => 'A race']), array_slice($this->staff, 2)),
    ]);

    ($this->isClean)($results);
    $isPaid = $payment->refresh()->status === PaymentStatus::Paid;
    expect(array_count_values($results)['ok'])->toBe(1)->and($payment->refunded_amount)->toBe($isPaid ? 0 : 100_000)->and(Subscription::query()->where('user_id', $this->olga->id)->exists())->toBe($isPaid);
});

it('makes no invoice void that a proof was sent for', function () {
    $payment = payment($this->olga);
    $results = $this->race('users', $this->olga->id, [
        fn () => Transfers::submit($payment->invoice, picture()), fn () => app(StaffChanges::class)->voidInvoice($this->staff[0], $payment->invoice, ['reason' => 'A race']),
        fn () => Transfers::submit($payment->invoice, picture()), fn () => app(StaffChanges::class)->voidInvoice($this->staff[1], $payment->invoice, ['reason' => 'A race']),
    ]);

    ($this->isClean)($results);
    expect(array_count_values($results)['ok'])->toBe(1)->and([$payment->refresh()->status, $payment->invoice->refresh()->status])->toBeIn([[PaymentStatus::Review, InvoiceStatus::Open], [PaymentStatus::Failed, InvoiceStatus::Void]]);
});
