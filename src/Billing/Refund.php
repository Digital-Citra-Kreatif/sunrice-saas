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
    /** How much of it can still go back: what was given back or credited already can't, unless Midtrans did that. */
    public static function left(Payment $payment): int
    {
        return match ($payment->status) {
            PaymentStatus::Paid => max(self::uncredited($payment), Midtrans::isUnrecorded($payment) ? (Midtrans::back($payment) ?? $payment->received()) - $payment->refunded_amount : 0),
            PaymentStatus::Review => $payment->method === Midtrans::METHOD && ! Midtrans::came($payment) ? 0 : $payment->received(), // It came, and nothing was given for it.
            default => 0,
        };
    }

    /** What nobody has yet, here or as credit. */
    private static function uncredited(Payment $payment): int
    {
        return max(0, $payment->received() - $payment->refunded_amount - $payment->invoice->credited);
    }

    /** @return 'now'|'next'|'credit'|null whether they have what it paid for: the period that runs, the one after it, or one that was bought with credit that can go back too */
    public static function has(Payment $payment): ?string
    {
        return $payment->status !== PaymentStatus::Paid ? null : self::hasOf($payment->invoice) ?? (self::left($payment) > self::uncredited($payment) && self::isIn($payment->invoice_id, Subscription::of($payment->invoice->user_id)) ? 'credit' : null);
    }

    /** @return 'now'|'next'|null the same of an invoice, itself */
    public static function hasOf(Invoice $invoice): ?string
    {
        $plan = Subscription::of($invoice->user_id);

        return match (true) {
            $plan === null => null,
            $plan->next_invoice_id === $invoice->id => 'next',
            $plan->invoice_id === $invoice->id && $plan->status !== SubscriptionStatus::Ended => 'now',
            default => null,
        };
    }

    /** Whether credit of this invoice is in what they have now, also by way of others. */
    private static function isIn(int $invoice, ?Subscription $plan): bool
    {
        $froms = $plan === null || $plan->status === SubscriptionStatus::Ended ? [] : [$plan->invoice_id];
        while ($froms !== []) {
            $froms = Invoice::query()->whereIn('id', $froms)->get()->flatMap(fn (Invoice $one): array => array_keys($one->credits ?? []))->all();
            if (in_array($invoice, $froms, true)) {
                return true;
            }
        }

        return false;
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
            $took = min($invoice->worth, Credit::price($invoice, $amount));
            $invoice->forceFill(['worth' => $invoice->worth - $took])->save();
            Midtrans::took($payment, $took);
            // More than there is here: that is in what they bought with it.
            Credit::take($invoice, max(0, $amount - Credit::kept($invoice)));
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
