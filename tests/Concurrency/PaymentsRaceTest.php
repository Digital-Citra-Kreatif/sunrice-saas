<?php

declare(strict_types=1);

use Illuminate\Database\DeadlockException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Staff\StaffChanges;

/* One payment, and more than one thing that happens to it at the same moment. */
beforeEach(function () {
    raceBilling();
    Notification::fake();
    Storage::fake('local');
    $this->olga = user('Olga', ['email' => 'olga@race.example.com']);
    $this->payment = payment($this->olga, proof: picture());
    $this->staff = array_map(function (int $i) {
        $staff = staff("Rina {$i}", 'saas.payments.review');
        $staff->forceFill(['email' => "rina{$i}@race.example.com"])->save();

        return $staff;
    }, range(1, 6));
    $this->decide = fn ($staff, bool $approve) => fn () => app(StaffChanges::class)->payment($staff, $this->payment, $approve, ['note' => 'A race']);
    $this->lines = fn (): int => DB::table('sunrice_activity')->where('subject_type', 'payment')->where('subject_id', $this->payment->id)->count();
});

afterEach(function () {
    if (isset($this->payment)) {
        DB::table('sunrice_activity')->whereIn('subject_type', ['payment', 'customer'])->delete();
    }
});

it('gives one period when more staff approve at once', function () {
    $results = $this->race('users', $this->olga->id, array_map(fn ($staff) => ($this->decide)($staff, true), $this->staff));

    $plan = Subscription::query()->where('user_id', $this->olga->id)->sole();
    expect(array_count_values($results))->toEqual(['ok' => 1, ValidationException::class => 5])->and(($this->lines)())->toBe(1)
        ->and($plan->ends_at->lessThan(now()->addDays(33)))->toBeTrue()->and($plan->invoice_id)->toBe($this->payment->invoice_id);
});

it('gives one period when the step itself runs many times at once', function (string $table) {
    $ids = ['users' => $this->olga->id, 'saas_invoices' => $this->payment->invoice_id, 'saas_payments' => $this->payment->id];
    $results = $this->race($table, $ids[$table], array_fill(0, 8, fn () => SettlePayment::run($this->payment->id) || throw new RuntimeException));

    expect(array_count_values($results))->toEqual(['ok' => 1, RuntimeException::class => 7])->and(Subscription::query()->where('user_id', $this->olga->id)->sole()->ends_at->lessThan(now()->addDays(33)))->toBeTrue();
})->with(['users', 'saas_invoices', 'saas_payments']);

it('is approved or rejected, and never both', function () {
    $this->race('users', $this->olga->id, array_map(fn (int $i) => ($this->decide)($this->staff[$i], $i % 2 === 0), range(0, 5)));

    $isPaid = $this->payment->refresh()->status === PaymentStatus::Paid;
    expect(($this->lines)())->toBe(1)->and($this->payment->invoice->status)->toBe($isPaid ? InvoiceStatus::Paid : InvoiceStatus::Open)
        ->and(Subscription::query()->where('user_id', $this->olga->id)->exists())->toBe($isPaid)->and($this->payment->proof_path !== null)->toBe($isPaid);
});

it('takes one proof when they press the button many times', function () {
    $payment = payment(user('Ben', ['email' => 'ben@race.example.com']));
    $results = $this->race('users', $payment->invoice->user_id, array_fill(0, 6, fn () => Transfers::submit($payment->invoice, picture())));

    expect(array_count_values($results))->toEqual(['ok' => 1, ValidationException::class => 5])->and(Payment::query()->where('invoice_id', $payment->invoice_id)->sole()->status)->toBe(PaymentStatus::Review)
        ->and(Storage::disk('local')->allFiles("saas/proofs/{$payment->invoice_id}"))->toHaveCount(1);
});

it('never replaces an invoice that a proof was sent for', function () {
    $payment = payment($ben = user('Ben', ['email' => 'ben@race.example.com']));
    $this->race('users', $ben->id, [
        ...array_fill(0, 3, fn () => Transfers::submit($payment->invoice, picture())),
        ...array_fill(0, 3, fn () => Invoices::issue($ben->id, $payment->invoice->product_id, Interval::Month)),
    ]);

    $payment->refresh();
    expect([$payment->status, $payment->invoice->status])->toBeIn([[PaymentStatus::Review, InvoiceStatus::Open], [PaymentStatus::Failed, InvoiceStatus::Void]])
        ->and(Invoice::query()->where('user_id', $ben->id)->where('status', InvoiceStatus::Open)->count())->toBe(1);
});

it('settles while the scheduler, the customer and staff do something with the same plan', function () {
    $small = product(['sites' => 1], ['name' => 'Small']);
    Subscriptions::start($this->olga->id, $small, Interval::Month);
    $results = $this->race('users', $this->olga->id, [
        fn () => SettlePayment::run($this->payment->id), fn () => Subscriptions::expire($this->olga->id), fn () => Subscriptions::next($this->olga->id, cancel: true),
        fn () => SettlePayment::run($this->payment->id), fn () => Subscriptions::expire($this->olga->id), fn () => Transfers::submit($this->payment->invoice, picture()),
    ]);

    expect($results)->not->toContain(QueryException::class)->not->toContain(DeadlockException::class)
        ->and(Subscription::query()->where('user_id', $this->olga->id)->sole()->invoice_id)->toBe($this->payment->invoice_id);
});
