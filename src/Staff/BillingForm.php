<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceNumber;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\Tax;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Subscription;

/**
 * The page "Billing", with only what has an effect now.
 *
 * @internal
 */
final class BillingForm
{
    private const TEXTS = ['sellerName', 'sellerAddress', 'sellerTaxNumber', 'sellerEmail', 'bankName', 'bankNumber', 'bankHolder', 'bankInstructions', 'proofEmail'];

    /** @return array<string, mixed> */
    public static function props(): array
    {
        $settings = new BillingSettings;

        return [
            'version' => AccessForm::version($settings),
            'values' => [
                'billing' => $settings->billing, 'daysToPay' => $settings->daysToPay, 'proofEmail' => $settings->proofEmail,
                'sellerName' => $settings->sellerName, 'sellerAddress' => $settings->sellerAddress, 'sellerTaxNumber' => $settings->sellerTaxNumber, 'sellerEmail' => $settings->sellerEmail,
                'bankTransfer' => $settings->bankTransfer,
                'bankName' => $settings->bankName, 'bankNumber' => $settings->bankNumber, 'bankHolder' => $settings->bankHolder, 'bankInstructions' => $settings->bankInstructions,
                'midtrans' => $settings->midtrans,
                'taxRate' => Tax::percent($settings->taxRate), 'taxIncluded' => $settings->taxIncluded,
                'numberFormat' => $settings->numberFormat, 'numberDigits' => $settings->numberDigits, 'numberYearly' => $settings->numberYearly,
            ],
            // Never a key: only whether one is there, and what is wrong with it.
            'midtrans' => ['hasKey' => MidtransApi::hasKey(), 'sandbox' => MidtransApi::isSandbox(), 'problem' => Midtrans::why()],
            'plans' => app(PlanSettings::class)->plans,
            'open' => Invoice::query()->where('status', InvoiceStatus::Open)->count(),
            'waiting' => Payment::query()->waiting()->count(),
            'held' => Subscription::query()->held()->count(),
        ];
    }

    /**
     * The settings as they would be: nothing is saved.
     *
     * @param  array<mixed>  $input
     */
    public static function fill(array $input): BillingSettings
    {
        // Every invoice names the seller, and who pays has to know where to. A tax number belongs to a tax: without one a seller may have none.
        $needed = ['required_if:billing,true', 'nullable', 'string'];
        $hasTax = is_numeric($input['taxRate'] ?? null) && (float) $input['taxRate'] > 0;
        $bank = ['required_if:bankTransfer,true', 'nullable', 'string'];
        /** @var array{billing: bool, sellerName: string|null, sellerAddress: string|null, sellerTaxNumber: string|null, sellerEmail: string|null, bankTransfer: bool, midtrans: bool, bankName: string|null, bankNumber: string|null, bankHolder: string|null, bankInstructions: string|null, proofEmail: string|null, daysToPay: int, taxRate: string, taxIncluded: bool} $valid */
        $valid = Validator::validate($input, [
            'billing' => ['required', 'boolean:strict'],
            'sellerName' => [...$needed, 'max:100'], 'sellerAddress' => [...$needed, 'max:500'], 'sellerTaxNumber' => [...($hasTax ? $needed : ['nullable', 'string']), 'max:50'], 'sellerEmail' => [...$needed, 'max:255', 'email'],
            'daysToPay' => ['required', 'integer:strict', 'min:1', 'max:60'],
            'bankTransfer' => ['required', 'boolean:strict'], 'proofEmail' => ['nullable', 'string', 'max:255', 'email'],
            'midtrans' => ['required', 'boolean:strict'],
            'bankName' => [...$bank, 'max:100'], 'bankNumber' => [...$bank, 'max:50'], 'bankHolder' => [...$bank, 'max:100'], 'bankInstructions' => ['nullable', 'string', 'max:500'],
            'taxRate' => ['required', 'string', 'regex:/\A(100(\.0{1,2})?|\d{1,2}(\.\d{1,2})?)\z/'], 'taxIncluded' => ['required', 'boolean:strict'],
        ], [
            'required_if' => __('Billing needs this: it is on every invoice.'), 'sellerTaxNumber.required_if' => __('An invoice with tax needs this.'),
            'bankName.required_if' => __('Customers need this to pay.'), 'bankNumber.required_if' => __('Customers need this to pay.'), 'bankHolder.required_if' => __('Customers need this to pay.'),
            'taxRate.regex' => __('A percentage from 0 to 100, with no more than two decimals.'),
        ], ['sellerName' => __('name'), 'sellerAddress' => __('address'), 'sellerTaxNumber' => __('tax number'), 'sellerEmail' => __('email address'), 'bankName' => __('bank'), 'bankNumber' => __('account number'), 'bankHolder' => __('account holder'), 'bankInstructions' => __('instructions'), 'proofEmail' => __('email address'), 'daysToPay' => __('days to pay'), 'taxRate' => __('tax rate')]);
        if ($valid['billing'] && ! app(PlanSettings::class)->plans) {
            throw ValidationException::withMessages(['billing' => __('Turn on plans first, under Settings → Plan rules: an invoice is for a plan.')]);
        }
        $why = $valid['midtrans'] ? Midtrans::why() : null;
        if ($why !== null && ! (new BillingSettings)->midtrans) {
            throw ValidationException::withMessages(['midtrans' => $why]);
        }
        if ($valid['billing'] && ! $valid['bankTransfer'] && (! $valid['midtrans'] || $why !== null)) {
            throw ValidationException::withMessages(['bankTransfer' => __('Billing needs a way to pay that works. Turn on bank transfer or Midtrans, or turn off billing.')]);
        }

        foreach (self::TEXTS as $key) {
            $valid[$key] = trim($valid[$key] ?? '');
        }
        [$whole, $part] = [...explode('.', $valid['taxRate']), ''];
        $valid['taxRate'] = (int) $whole * 100 + (int) str_pad($part, 2, '0');

        $settings = self::number($input);
        if ($valid['billing'] && ! $settings->billing) {
            $settings->resumedAt = now()->getTimestamp();
        }

        return $settings->fill($valid);
    }

    /**
     * The settings with this number format, once it is known to give no number twice.
     *
     * @param  array<mixed>  $input
     */
    public static function number(array $input): BillingSettings
    {
        /** @var array{numberFormat: string, numberDigits: int, numberYearly: bool} $valid */
        $valid = Validator::validate($input, [
            'numberFormat' => ['required', 'string', 'max:40'], 'numberDigits' => ['required', 'integer:strict', 'min:1', 'max:10'], 'numberYearly' => ['required', 'boolean:strict'],
        ], [], ['numberFormat' => __('format'), 'numberDigits' => __('number of digits')]);
        $settings = (new BillingSettings)->fill($valid);
        InvoiceNumber::check($settings);

        return $settings;
    }

    /**
     * What is different, for the log.
     *
     * @return array<string, array{string, string}> from and to, by name
     */
    public static function changes(BillingSettings $now, BillingSettings $new): array
    {
        $said = fn (BillingSettings $settings): array => array_map(fn (string $value): string => $value === '' ? 'none' : $value, [
            'billing' => $settings->billing ? 'on' : 'off', 'days to pay' => (string) $settings->daysToPay,
            'seller' => $settings->sellerName, 'address' => $settings->sellerAddress, 'tax number' => $settings->sellerTaxNumber, 'email address' => $settings->sellerEmail,
            'bank transfer' => $settings->bankTransfer ? 'on' : 'off',
            'Midtrans' => $settings->midtrans ? 'on' : 'off',
            'bank' => $settings->bankName, 'account number' => $settings->bankNumber, 'account holder' => $settings->bankHolder, 'instructions' => $settings->bankInstructions, 'mail for payments that wait to' => $settings->proofEmail,
            'tax' => Tax::percent($settings->taxRate).'%, '.($settings->taxIncluded ? 'included' : 'added'),
            'invoice number' => "{$settings->numberFormat}, {$settings->numberDigits} digits, ".($settings->numberYearly ? 'again from 1 each year' : 'never again from 1'),
        ]);

        return ChangeLog::changes($said($now), $said($new));
    }
}
