<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonImmutable;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;

/**
 * What somebody who buys another plan gets for the days they paid and will
 * not use (SPEC 6.4): of the period that runs, and all of one that was paid
 * early. Days that staff gave are worth nothing, and nothing is worth more
 * than what was paid for it. Nor is anything whose money went back at
 * Midtrans, until staff have said how much that is.
 *
 * @internal
 */
final class Credit
{
    /**
     * Now, by the invoice that paid for it. Whole days: today is used.
     *
     * @param  int  $rate  of the tax on what they buy with it
     * @param  bool  $included  whether that tax is in the price
     * @return list<array{invoice: Invoice, amount: int}>
     */
    public static function of(?Subscription $plan, string $currency, int $rate, bool $included): array
    {
        $credit = [];
        if ($plan?->next_invoice_id !== null) {
            $next = Invoice::query()->findOrFail($plan->next_invoice_id);
            $credit[] = ['invoice' => $next, 'amount' => self::said($next, $next->worth, $rate, $included)];
        }
        if ($plan?->status === SubscriptionStatus::Active && $plan->invoice_id !== null && $plan->paid_until !== null) {
            $paid = Invoice::query()->findOrFail($plan->invoice_id);
            $until = $plan->ends_at === null ? $plan->paid_until : $plan->paid_until->min($plan->ends_at);
            $left = max(0, Calendar::daysBetween(now(), $until));
            $days = self::days($paid->period_start, $paid->period_end);
            $credit[] = ['invoice' => $paid, 'amount' => $days === 0 ? 0 : self::said($paid, intdiv($paid->worth * min($left, $days), $days), $rate, $included)];
        }

        return array_values(array_filter($credit, fn (array $one): bool => $one['amount'] > 0 && $one['invoice']->currency === $currency && ! self::isUnsure($one['invoice'])));
    }

    /** Whether staff have yet to record money that went back, of this one or of one that it got credit from. */
    private static function isUnsure(Invoice $invoice): bool
    {
        return Payment::query()->where('invoice_id', $invoice->id)->unrecorded()->exists()
            || array_any(array_keys($invoice->credits ?? []), fn (int $from): bool => self::isUnsure(Invoice::query()->findOrFail($from)));
    }

    /** @param  list<array{invoice: Invoice, amount: int}>  $credit */
    public static function sum(array $credit): int
    {
        return array_sum(array_column($credit, 'amount'));
    }

    /**
     * Gives the credit of an invoice that is being paid: noted with those it
     * comes from, so it is never given again.
     *
     * @param  Subscription  $plan  as it was until now
     * @return int how much of it isn't there any more: days that were used since it was issued, or a plan that ended meanwhile
     */
    public static function give(Invoice $to, Subscription $plan): int
    {
        $left = $to->credit;
        foreach ($left === 0 ? [] : self::of($plan, $to->currency, $to->tax_rate, $to->tax_included) as ['invoice' => $from, 'amount' => $amount]) {
            $given = min($left, $amount);
            $left -= $given;
            $money = intdiv($given * self::gross($to->tax_rate, $to->tax_included), 10_000);
            $from->credited += $money;
            $from->save();
            $to->credits = ($to->credits ?? []) + [$from->id => $money];
        }

        return $left;
    }

    /**
     * The other way round, for one whose plan is over: when all of its money
     * went back, nothing was bought with its credit. So that is money of the
     * invoices it came from again, and can go back too. One of those can have
     * been given back before, and then its own credit follows.
     */
    public static function undo(int $invoice): void
    {
        $to = Invoice::query()->whereKey($invoice)->lockForUpdate()->firstOrFail();
        // Not one that nobody approved: that was never the money for it.
        if (Payment::query()->where('invoice_id', $invoice)->whereNotNull('paid_at')->where('status', PaymentStatus::Refunded)->doesntExist()) {
            return;
        }
        $credits = $to->credits ?? [];
        $to->forceFill(['worth' => 0, 'credits' => null])->save();
        foreach ($credits as $id => $money) {
            $from = Invoice::query()->whereKey($id)->lockForUpdate()->firstOrFail();
            $from->forceFill(['credited' => $from->credited - $money])->save();
            self::undo($id);
        }
    }

    /** The days of a period. One that starts now, starts after today. */
    public static function days(?CarbonImmutable $start, ?CarbonImmutable $end): int
    {
        return $start === null || $end === null ? 0 : max(0, Calendar::daysBetween($start->subSecond(), $end));
    }

    /** An amount as this invoice counts it, as another one counts it: with its tax it is the same money. */
    private static function said(Invoice $invoice, int $amount, int $rate, bool $included): int
    {
        return intdiv($amount * self::gross($invoice->tax_rate, $invoice->tax_included), self::gross($rate, $included));
    }

    /** What a price of 10,000 is with its tax. */
    private static function gross(int $rate, bool $included): int
    {
        return 10_000 + ($included ? 0 : $rate);
    }
}
