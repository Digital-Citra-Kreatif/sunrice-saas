<?php

declare(strict_types=1);

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;

/* What Midtrans says comes at any moment, more than once, and while something else happens. */
beforeEach(function () {
    // Two requests share a lock only in a store that both see. One of its own: another run leaves its settings there.
    $this->cache = sys_get_temp_dir().'/saas-race-'.Str::random(8);
    $this->config = [...FakeMidtrans::CONFIG, 'cache.default' => 'file', 'cache.stores.file.path' => $this->cache];
    $this->deploy(multiTenant: true);
    app()->instance(PlanSettings::class, (new PlanSettings)->fill(['plans' => true]));
    raceBilling(['midtrans' => true]);
    Notification::fake();
    Storage::fake('local');
    $this->midtrans = new FakeMidtrans;
    $this->olga = user('Olga', ['email' => 'olga@race.example.com']);
    $this->transfer = payment($this->olga);
    $this->invoice = $this->transfer->invoice;
    $this->pay = function (string $status): Payment {
        Midtrans::open($this->invoice, 'https://x.test');
        $payment = Payment::query()->where('method', 'midtrans')->where('invoice_id', $this->invoice->id)->sole();
        $this->midtrans->is($payment->reference, $status);

        return $payment;
    };
});

afterEach(function () {
    if (isset($this->olga)) {
        DB::table('sunrice_activity')->whereIn('subject_type', ['customer', 'payment'])->delete();
        File::deleteDirectory($this->cache);
    }
});

it('settles once when staff mark paid while a proof and verified gateway payment arrive', function () {
    $payment = ($this->pay)('settlement');
    $staff = staff('Rina', 'saas.invoices.paid');
    $staff->forceFill(['email' => 'rina@race.example.com'])->save();
    $results = $this->race('users', $this->olga->id, [
        fn () => app(StaffChanges::class)->markPaid($staff, $this->invoice, ['amount' => 100_000, 'currency' => 'IDR', 'reason' => 'Statement']),
        fn () => Transfers::submit($this->invoice, picture()),
        fn () => Midtrans::check($payment),
    ]);
    expect(array_diff($results, ['ok', ValidationException::class]))->toBe([])
        ->and($this->invoice->refresh()->status)->toBe(InvoiceStatus::Paid)
        ->and(Payment::query()->where('invoice_id', $this->invoice->id)->where('status', PaymentStatus::Paid)->count())->toBe(1)
        ->and($payment->refresh()->status)->toBeIn([PaymentStatus::Paid, PaymentStatus::Review])
        ->and(Subscription::of($this->olga->id)->invoice_id)->toBe($this->invoice->id)
        ->and(DB::table('sunrice_activity')->where('subject_type', 'customer')->where('subject_id', $this->olga->id)->count())->toBe(1);
});

it('gives one period when many messages come at once', function (string $table) {
    $payment = ($this->pay)('settlement');
    $ids = ['users' => $this->olga->id, 'saas_invoices' => $this->invoice->id, 'saas_payments' => $payment->id];
    $results = $this->race($table, $ids[$table], array_fill(0, 8, fn () => Midtrans::check($payment)));

    expect(array_unique($results))->toBe(['ok'])->and($payment->refresh()->status)->toBe(PaymentStatus::Paid)->and($payment->check_at)->toBeNull()
        ->and(DB::table('sunrice_activity')->where('subject_type', 'customer')->where('subject_id', $this->olga->id)->count())->toBe(1)
        ->and(Subscription::query()->where('user_id', $this->olga->id)->sole()->ends_at->lessThan(now()->addDays(33)))->toBeTrue();
})->with(['users', 'saas_invoices', 'saas_payments']);

it('opens one page when the button is pressed in many tabs', function () {
    $made = tempnam(sys_get_temp_dir(), 'saas-made-');
    $this->midtrans->meanwhile = fn (string $path) => file_put_contents($made, "{$path}\n", FILE_APPEND);
    $results = $this->race('users', $this->olga->id, array_fill(0, 6, fn () => Midtrans::open($this->invoice, 'https://x.test')));

    expect(array_unique($results))->toBe(['ok'])->and(file($made, FILE_IGNORE_NEW_LINES))->toBe(['/snap/v1/transactions'])
        ->and(Payment::query()->where('method', 'midtrans')->where('invoice_id', $this->invoice->id)->count())->toBe(1);
    unlink($made);
});

it('loses no money when the invoice is replaced, or a proof is sent, while Midtrans says that it is paid', function () {
    $payment = ($this->pay)('settlement');
    $results = $this->race('users', $this->olga->id, [
        fn () => Midtrans::check($payment), fn () => Invoices::issue($this->olga->id, $this->invoice->product_id, Interval::Month), fn () => Midtrans::check($payment),
        fn () => Transfers::submit($this->invoice, picture()), fn () => Invoices::issue($this->olga->id, $this->invoice->product_id, Interval::Month), fn () => Midtrans::check($payment),
    ]);

    $is = [$payment->refresh()->status, $this->invoice->refresh()->status];
    expect($results)->not->toContain(QueryException::class)->and($is)->toBeIn([[PaymentStatus::Paid, InvoiceStatus::Paid], [PaymentStatus::Review, InvoiceStatus::Void]])
        ->and(Subscription::query()->where('user_id', $this->olga->id)->exists())->toBe($is[0] === PaymentStatus::Paid)
        ->and(Invoice::query()->where('user_id', $this->olga->id)->where('status', InvoiceStatus::Open)->count())->toBeLessThanOrEqual(1);
});

it('gives one plan when a transfer is approved and Midtrans is paid at the same moment, and the other to staff', function () {
    $payment = ($this->pay)('settlement');
    $this->race('users', $this->olga->id, [fn () => SettlePayment::run($this->transfer->id), fn () => Midtrans::check($payment), fn () => SettlePayment::run($this->transfer->id), fn () => Midtrans::check($payment)]);

    // The account they were only told is no payment that a person has to look at, unless it was approved.
    expect($this->invoice->refresh()->status)->toBe(InvoiceStatus::Paid)->and(array_map(fn (Payment $one): string => $one->refresh()->status->value, [$this->transfer, $payment]))->toBeIn([['paid', 'review'], ['review', 'paid']])
        ->and(Subscription::query()->where('user_id', $this->olga->id)->sole()->ends_at->lessThan(now()->addDays(33)))->toBeTrue();
});

it('makes one payment of money that came a second time, while the first is settled and goes back', function () {
    $payment = ($this->pay)('settlement');
    Midtrans::check($payment);
    $first = $this->midtrans->orders[$payment->reference];
    $second = [...$first, 'transaction_id' => 'mt-second'];
    $hear = function (array $answer) use ($payment): void {
        $this->midtrans->orders = [$payment->reference => $answer];
        Midtrans::check($payment);
    };
    $results = $this->race('saas_payments', $payment->id, [...array_fill(0, 5, fn () => $hear($second)), fn () => $hear(['transaction_status' => 'chargeback'] + $first), fn () => SettlePayment::run($this->transfer->id)]);

    $made = Payment::query()->where('method', 'midtrans')->where('invoice_id', $this->invoice->id)->whereKeyNot($payment->id)->sole();
    expect(array_unique($results))->toBe(['ok'])->and($made->status)->toBe(PaymentStatus::Review)->and(Midtrans::came($made))->toBeTrue()
        ->and(Midtrans::isUnrecorded($payment->refresh()))->toBeTrue()->and($payment->details['midtrans']['transaction'])->toBe($first['transaction_id']);
});
