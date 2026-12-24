<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;

/**
 * Money that goes back. That happens in the bank: this only keeps how much,
 * so that nobody gets the same money twice, here or as credit. Midtrans can
 * have given back more than that by itself, and then that is how it is. Who may say
 * so, and what becomes of the plan, is for the caller.
 *
 * @internal
 */
final class Refund
{
    /** How much of it can still go back: what was given back or credited already can't. */
    public static function left(Payment $payment): int
    {
        return match ($payment->status) {
            PaymentStatus::Paid => max(0, $payment->received() - $payment->refunded_amount - $payment->invoice->credited, Midtrans::isUnrecorded($payment) ? (Midtrans::back($payment) ?? $payment->received()) - $payment->refunded_amount : 0),
            PaymentStatus::Review => $payment->method === Midtrans::METHOD && ! Midtrans::came($payment) ? 0 : $payment->received(), // It came, and nothing was given for it.
            default => 0,
        };
    }

    /** @return 'now'|'next'|null whether they have what it paid for: the period that runs, or the one after it */
    public static function has(Payment $payment): ?string
    {
        $plan = $payment->status === PaymentStatus::Paid ? Subscription::of($payment->invoice->user_id) : null;

        return match (true) {
            $plan === null => null,
            $plan->next_invoice_id === $payment->invoice_id => 'next',
            $plan->invoice_id === $payment->invoice_id && $plan->status !== SubscriptionStatus::Ended => 'now',
            default => null,
        };
    }

    /** With the person locked, and after what is left was looked at. */
    public static function record(Payment $seen, int $amount): Payment
    {
        $invoice = Invoice::query()->whereKey($seen->invoice_id)->lockForUpdate()->firstOrFail();
        $payment = Payment::query()->whereKey($seen->id)->lockForUpdate()->firstOrFail()->setRelation('invoice', $invoice);
        // Midtrans can cancel it at any moment.
        $amount <= self::left($payment) || throw ValidationException::withMessages(['amount' => __('Someone else changed this meanwhile. Load the page again.')]);
        if ($payment->status === PaymentStatus::Paid) {
            // Their period has cost so much less, so that is what an upgrade can take off.
            $price = $invoice->tax_included ? $amount : (int) ceil($amount * 10_000 / (10_000 + $invoice->tax_rate));
            $invoice->forceFill(['worth' => max(0, $invoice->worth - $price)])->save();
        }
        $isOver = $payment->status === PaymentStatus::Paid && self::has($payment) === null;
        $payment->refunded_amount += $amount;
        if ($payment->refunded_amount === $payment->received()) {
            $payment->status = PaymentStatus::Refunded;
        }
        Midtrans::recorded($payment);
        $payment->save();
        $isOver && Credit::undo($invoice->id);

        return $payment;
    }
}
