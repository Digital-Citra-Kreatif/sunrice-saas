<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonInterface;
use Illuminate\Http\Response;
use NumberFormatter;
use Sunrice\Saas\Calendar;

/**
 * An invoice to read and to print, for whoever may: the caller has checked
 * that. All of it is from the copies in the invoice.
 *
 * @internal
 */
final class Paper
{
    /** A page of its own, without the panel around it. The browser prints it, or makes the PDF. */
    public static function of(Invoice $invoice): Response
    {
        return response()->view('saas::invoice', [
            'invoice' => $invoice, 'percent' => self::percent($invoice->tax_rate),
            'money' => fn (int $amount): string => self::money($amount, $invoice->currency), 'day' => self::day(...),
        ])->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /** @return array{id: int, number: string, status: string, plan: string, interval: string, total: int, currency: string, issued: string, due: string} one line of a list */
    public static function row(Invoice $invoice): array
    {
        return [
            'id' => $invoice->id, 'number' => $invoice->number, 'status' => $invoice->status->value, 'plan' => $invoice->product['name'], 'interval' => $invoice->interval->value,
            'total' => $invoice->total, 'currency' => $invoice->currency, 'issued' => Calendar::day($invoice->issued_at), 'due' => Calendar::day($invoice->due()),
        ];
    }

    /** @return array{id: int, method: string, day: string, amount: int, currency: string, status: string, refunded: int} one attempt to pay, for the history on both sides */
    public static function payment(Payment $payment): array
    {
        return [
            'id' => $payment->id, 'method' => $payment->method, 'day' => Calendar::day($payment->paid_at ?? $payment->updated_at ?? now()), 'amount' => $payment->amount, 'currency' => $payment->currency,
            // Their money is there, also while it can't be settled.
            'status' => ($payment->status === PaymentStatus::Pending && Midtrans::came($payment) ? PaymentStatus::Review : $payment->status)->value, 'refunded' => $payment->refunded_amount,
        ];
    }

    /** As the pages write it, in the language of who reads it. PHP can be without intl. */
    public static function money(int $amount, string $currency): string
    {
        if (class_exists(NumberFormatter::class)) {
            $format = new NumberFormatter(app()->getLocale(), NumberFormatter::CURRENCY);
            $format->setAttribute(NumberFormatter::FRACTION_DIGITS, 0);
            $said = $format->formatCurrency($amount, $currency);
            if (is_string($said)) {
                return $said;
            }
        }

        return $currency.' '.number_format($amount, 0, '', ' ');
    }

    private static function percent(int $rate): string
    {
        return str_replace('.', app()->getLocale() === 'id' ? ',' : '.', Tax::percent($rate)).'%';
    }

    public static function day(CarbonInterface $moment): string
    {
        return $moment->toImmutable()->setTimezone(Calendar::zone())->translatedFormat('j F Y');
    }
}
