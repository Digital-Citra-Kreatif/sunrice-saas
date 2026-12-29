<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Mail\Emails;
use Sunrice\Saas\Mail\ProofMail;
use Throwable;

/**
 * Paying by bank transfer: the customer is told an account, sends a proof,
 * and a person looks whether the money is there. SettlePayment does the rest.
 *
 * @phpstan-import-type Account from Payment
 *
 * @internal
 */
final class Transfers
{
    public const METHOD = 'transfer';

    /** How many proofs there can be of one invoice. After that they have to talk to somebody. */
    public const ATTEMPTS = 5;

    /** How many files one person can send in an hour, whatever comes of them: each is work. */
    private const PER_HOUR = 10;

    /** Whether it is offered for something new. */
    public static function isOn(): bool
    {
        return BillingSettings::isOn() && app(BillingSettings::class)->bankTransfer;
    }

    /** The first attempt, with the account as it is now. Whoever is told one keeps it, whatever staff change. */
    public static function begin(Invoice $invoice): Payment
    {
        $settings = app(BillingSettings::class);
        $payment = Payment::for($invoice, self::METHOD, ['account' => [
            'bank' => $settings->bankName, 'number' => $settings->bankNumber, 'holder' => $settings->bankHolder, 'instructions' => $settings->bankInstructions,
        ]]);
        $payment->save();

        return $payment;
    }

    /** For an invoice from before this was on: its page has to say where to. */
    public static function offer(Invoice $seen): void
    {
        if ($seen->status === InvoiceStatus::Open && self::isOn() && self::last($seen) === null) {
            DB::transaction(function () use ($seen): void {
                $invoice = Invoice::query()->whereKey($seen->id)->lockForUpdate()->firstOrFail();
                $invoice->status === InvoiceStatus::Open && self::last($invoice) === null && self::begin($invoice);
            }, 3);
        }
    }

    /** The last one of this invoice: where to transfer, and what came of it. */
    public static function last(Invoice $invoice): ?Payment
    {
        return Payment::query()->where('invoice_id', $invoice->id)->where('method', self::METHOD)->latest('id')->first();
    }

    /** Whether they can send a proof now. Not a question of the settings: they may have transferred already. */
    public static function takesProof(Invoice $invoice, ?Payment $last): bool
    {
        return $invoice->status === InvoiceStatus::Open && ! Payment::query()->where('invoice_id', $invoice->id)->waiting()->exists() && ($last?->status === PaymentStatus::Pending || (in_array($last?->status, [PaymentStatus::Failed, PaymentStatus::Refunded], true) && self::left($invoice) > 0));
    }

    /**
     * A proof, for somebody to look at.
     *
     * @param  Invoice  $seen  one that they may pay: the caller has checked whose it is
     */
    public static function submit(Invoice $seen, mixed $file): void
    {
        $refuse = fn (string $why) => throw ValidationException::withMessages(['proof' => $why]);
        self::takesProof($seen, self::last($seen)) || $refuse(__('This is not possible now. Load the page again.'));
        RateLimiter::hit($key = "saas-proofs:{$seen->user_id}", 3600);
        RateLimiter::attempts($key) <= self::PER_HOUR || $refuse(__('You sent many files just now. Try again in an hour.'));
        [$bytes, $kind] = ProofFiles::read($file); // Before anybody has to wait for it.
        $path = null;
        try {
            DB::transaction(function () use ($seen, $bytes, $kind, $refuse, &$path): void {
                (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($seen->user_id)->lockForUpdate()->firstOrFail();
                $invoice = Invoice::query()->whereKey($seen->id)->lockForUpdate()->firstOrFail();
                $last = Payment::query()->where('invoice_id', $invoice->id)->where('method', self::METHOD)->latest('id')->lockForUpdate()->first();
                // Again: that was before anything was locked.
                if ($last === null || ! self::takesProof($invoice, $last)) {
                    $refuse(__('This is not possible now. Load the page again.'));
                }
                Midtrans::leave($invoice);
                $payment = $last->status !== PaymentStatus::Pending ? Payment::for($invoice, self::METHOD, isset($last->details['account']) ? ['account' => $last->details['account']] : []) : $last;
                $path ??= ProofFiles::put($invoice, $bytes, $kind);
                $payment->forceFill(['status' => PaymentStatus::Review, 'proof_path' => $path])->save();
                $to = app(BillingSettings::class)->proofEmail;
                $to === '' || DB::afterCommit(fn () => rescue(fn () => Emails::queue(Notification::route('mail', $to), new ProofMail($payment))));
            }, 3);
        } catch (Throwable $e) {
            ProofFiles::delete($path);
            throw $e;
        }
    }

    /** Of somebody whose data goes: nobody pays any more, and no proof is kept. Money that waits for staff still does, so that it can go back. */
    public static function forget(mixed $user): void
    {
        $invoices = Invoice::query()->where('user_id', $user)->orderBy('id')->lockForUpdate()->get();
        foreach (Payment::query()->whereIn('invoice_id', $invoices->modelKeys())->orderBy('id')->lockForUpdate()->get() as $payment) {
            $path = $payment->proof_path;
            $stays = in_array($payment->status, [PaymentStatus::Paid, PaymentStatus::Refunded], true) || ($payment->status === PaymentStatus::Review && Midtrans::came($payment));
            $payment->forceFill(['proof_path' => null, 'status' => $stays ? $payment->status : PaymentStatus::Failed])->save();
            DB::afterCommit(fn () => ProofFiles::delete($path));
        }
        $invoices->where('status', InvoiceStatus::Open)->each(fn (Invoice $invoice) => $invoice->forceFill(['status' => InvoiceStatus::Void, 'voided_at' => now()])->save());
    }

    private static function left(Invoice $invoice): int
    {
        return self::ATTEMPTS - Payment::query()->where('invoice_id', $invoice->id)->where('method', self::METHOD)->count();
    }
}
