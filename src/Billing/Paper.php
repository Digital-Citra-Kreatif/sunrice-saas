<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonInterface;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Route;
use NumberFormatter;
use Sunrice\Admin\Media\Media;
use Sunrice\Admin\Settings\BrandingSettings;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\CustomerPanelProvider;

/**
 * An invoice to read and to print, for whoever may: the caller has checked
 * that. All that was agreed is from the copies in the invoice. How to pay it,
 * what was paid and the logo are as they are now.
 *
 * @internal
 */
final class Paper
{
    /** A page of its own, without the panel around it. The browser prints it, or makes the PDF. */
    public static function of(Invoice $invoice): Response
    {
        $state = self::state($invoice, Payment::query()->where('invoice_id', $invoice->id)->waiting()->exists());
        $isToPay = in_array($state, ['open', 'overdue'], true);
        $transfer = $isToPay ? Transfers::last($invoice) : null;
        $page = 'sunrice.'.CustomerPanelProvider::ID.'.invoices.show';

        return response()->view('saas::invoice', [
            'invoice' => $invoice, 'state' => $state, 'logo' => self::logo(), 'percent' => self::percent($invoice->tax_rate),
            'account' => Transfers::takesProof($invoice, $transfer) ? $transfer->details['account'] ?? null : null,
            'online' => $isToPay && Midtrans::state($invoice)['offered'] && Route::has($page) ? route($page, ['invoice' => $invoice->id]) : null,
            // The one that settled it. When its money went back and a second one took its place, that one.
            'paid' => $invoice->status === InvoiceStatus::Paid ? Payment::query()->where('invoice_id', $invoice->id)->whereNotNull('paid_at')->latest('id')->first() : null,
            'money' => fn (int $amount): string => self::money($amount, $invoice->currency), 'day' => self::day(...),
        ])->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /**
     * The logo of Settings → Branding as it is now, also on an old invoice. One
     * that is served from another host is left out: a bill asks nobody else for anything.
     */
    private static function logo(): ?string
    {
        $id = app(BrandingSettings::class)->logo;
        $logo = $id === null ? null : Media::query()->find($id);
        $url = $logo?->isImage() ? url($logo->url()) : '';

        return str_starts_with($url, request()->getSchemeAndHttpHost().'/') ? $url : null;
    }

    /** @return 'open'|'overdue'|'review'|'paid'|'void' how it stands: one of which the payment waits for us isn't late */
    private static function state(Invoice $invoice, bool $waits): string
    {
        return match (true) {
            $invoice->status !== InvoiceStatus::Open => $invoice->status->value,
            $waits => 'review',
            default => $invoice->due()->isPast() ? 'overdue' : 'open',
        };
    }

    /**
     * The lines of a list.
     *
     * @param  Collection<int, covariant Invoice>  $invoices
     * @return list<array{id: int, number: string, status: string, state: string, plan: string, interval: string, total: int, currency: string, issued: string, due: string}>
     */
    public static function rows(Collection $invoices): array
    {
        $waiting = Payment::query()->whereIn('invoice_id', $invoices->where('status', InvoiceStatus::Open)->pluck('id'))->waiting()->pluck('invoice_id');

        return array_values($invoices->map(fn (Invoice $invoice): array => [
            'id' => $invoice->id, 'number' => $invoice->number, 'status' => $invoice->status->value, 'state' => self::state($invoice, $waiting->contains($invoice->id)),
            'plan' => $invoice->product['name'], 'interval' => $invoice->interval->value,
            'total' => $invoice->total, 'currency' => $invoice->currency, 'issued' => Calendar::day($invoice->issued_at), 'due' => Calendar::day($invoice->due()),
        ])->all());
    }

    /** @return array{id: int, number: string, status: string, state: string, plan: string, interval: string, total: int, currency: string, issued: string, due: string} */
    public static function row(Invoice $invoice): array
    {
        return self::rows(collect([$invoice]))[0];
    }

    /** @return array{start: string|null, end: string|null, renews: bool, credit: int, lines: list<array{name: string, interval: string, amount: int}>, subtotal: int, tax: int, percent: string|null, taxIncluded: bool} what it is made of, for its page on both sides */
    public static function parts(Invoice $invoice): array
    {
        $day = fn (?CarbonInterface $moment): ?string => $moment === null ? null : Calendar::day($moment);

        return [
            'start' => $day($invoice->period_start), 'end' => $day($invoice->period_end), 'renews' => $invoice->renews, 'credit' => $invoice->credit, 'lines' => $invoice->lines,
            'subtotal' => $invoice->subtotal, 'tax' => $invoice->tax, 'percent' => $invoice->tax_rate > 0 ? self::percent($invoice->tax_rate) : null, 'taxIncluded' => $invoice->tax_included,
        ];
    }

    /** @return array{id: int, method: string, day: string, amount: int, currency: string, status: string, refunded: int} one attempt to pay, for the history on both sides */
    public static function payment(Payment $payment): array
    {
        return [
            'id' => $payment->id, 'method' => $payment->method, 'day' => Calendar::day($payment->paid_at ?? $payment->updated_at ?? now()), 'amount' => $payment->amount, 'currency' => $payment->currency,
            // Their money is there, also while it can't be settled.
            'status' => ($payment->waits() ? PaymentStatus::Review : $payment->status)->value, 'refunded' => $payment->refunded_amount,
        ];
    }

    /** For a mail and the paper, in the language of who reads it. PHP can be without intl. */
    public static function money(int $amount, string $currency, ?string $locale = null): string
    {
        if (class_exists(NumberFormatter::class)) {
            $format = new NumberFormatter($locale ?? app()->getLocale(), NumberFormatter::CURRENCY);
            $format->setAttribute(NumberFormatter::FRACTION_DIGITS, 0);
            $said = $format->formatCurrency($amount, $currency);
            if (is_string($said)) {
                return $said;
            }
        }

        return $currency.' '.number_format($amount, 0, '', ' ');
    }

    /** As the pages write it: rupiah is grouped as Indonesia does, in every language (resources/js/state.tsx). */
    public static function onScreen(int $amount, string $currency): string
    {
        return self::money($amount, $currency, $currency === 'IDR' ? 'id' : null);
    }

    private static function percent(int $rate): string
    {
        return str_replace('.', app()->getLocale() === 'id' ? ',' : '.', Tax::percent($rate)).'%';
    }

    public static function day(CarbonInterface $moment): string
    {
        return $moment->toImmutable()->setTimezone(Calendar::zone())->settings(['locale' => app()->getLocale()])->translatedFormat('j F Y');
    }
}
