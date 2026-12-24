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
 * than what was paid for it.
 *
 * @internal
 */
final class Credit
{
    /**
     * Now, by the invoice that paid for it. Whole days: today is used.
     *
     * @param  bool  $taxed  as a price that has the tax in it, else without
     * @return list<array{invoice: Invoice, amount: int}>
     */
    public static function of(?Subscription $plan, string $currency, bool $taxed): array
    {
        $credit = [];
        if ($plan?->next_invoice_id !== null) {
            $next = Invoice::query()->findOrFail($plan->next_invoice_id);
            $credit[] = ['invoice' => $next, 'amount' => self::said($next, $next->worth, $taxed)];
        }
        if ($plan?->status === SubscriptionStatus::Active && $plan->invoice_id !== null && $plan->paid_until !== null) {
            $paid = Invoice::query()->findOrFail($plan->invoice_id);
            $until = $plan->ends_at === null ? $plan->paid_until : $plan->paid_until->min($plan->ends_at);
            $left = max(0, Calendar::daysBetween(now(), $until));
            $days = self::days($paid->period_start, $paid->period_end);
            $credit[] = ['invoice' => $paid, 'amount' => $days === 0 ? 0 : self::said($paid, intdiv($paid->worth * min($left, $days), $days), $taxed)];
        }

        return array_values(array_filter($credit, fn (array $one): bool => $one['amount'] > 0 && $one['invoice']->currency === $currency));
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
        foreach ($left === 0 ? [] : self::of($plan, $to->currency, $to->tax_included) as ['invoice' => $from, 'amount' => $amount]) {
            $given = min($left, $amount);
            $left -= $given;
            $from->credited += $to->tax_included ? $given : self::times($given, 10_000 + $from->tax_rate, 10_000);
            $from->save();
        }

        return $left;
    }

    /** The days of a period. One that starts now, starts after today. */
    public static function days(?CarbonImmutable $start, ?CarbonImmutable $end): int
    {
        return $start === null || $end === null ? 0 : max(0, Calendar::daysBetween($start->subSecond(), $end));
    }

    /** An amount of this invoice, with or without its tax, as another one counts. */
    private static function said(Invoice $invoice, int $amount, bool $taxed): int
    {
        return match (true) {
            $taxed === $invoice->tax_included => $amount,
            $taxed => self::times($amount, 10_000 + $invoice->tax_rate, 10_000),
            default => self::times($amount, 10_000, 10_000 + $invoice->tax_rate),
        };
    }

    private static function times(int $amount, int $by, int $of): int
    {
        return intdiv($amount * $by, $of);
    }
}
