<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Route;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Scope;

/**
 * The invoices of the person who is signed in, and of nobody else: also not
 * for the admins of their workspaces.
 *
 * @internal
 */
final class OwnInvoices
{
    /** Whether there is a page: while there can be invoices, and for good for who has one. */
    public static function isOpen(?Authenticatable $user): bool
    {
        return Readiness::hasInvoices() && (BillingSettings::isOn() || self::of($user)->exists());
    }

    /** Whether a plan can be bought now, or one with a price in this currency: there is a way to pay, and a page to do it on. */
    public static function canPay(?string $currency = null): bool
    {
        return self::canPayAll() || (Midtrans::isOn() && in_array($currency, [null, Midtrans::CURRENCY], true) && self::hasPage());
    }

    /** The same in every currency. */
    public static function canPayAll(): bool
    {
        return Transfers::isOn() && self::hasPage();
    }

    private static function hasPage(): bool
    {
        return Route::has('sunrice.'.CustomerPanelProvider::ID.'.invoices.show');
    }

    /**
     * The one they have to pay, for the first page and that of their plan.
     *
     * @return array{number: string, total: int, currency: string, due: string, waits: bool, refused: bool, url: string}|null
     */
    public static function due(?Authenticatable $user): ?array
    {
        $route = 'sunrice.'.CustomerPanelProvider::ID.'.invoices.show';
        $invoice = Readiness::hasInvoices() && Route::has($route) ? self::of($user)->where('status', InvoiceStatus::Open)->latest('id')->first() : null;

        if ($invoice === null) {
            return null;
        }
        $waits = Payment::query()->where('invoice_id', $invoice->id)->waiting()->exists();

        return [
            'number' => $invoice->number, 'total' => $invoice->total, 'currency' => $invoice->currency, 'due' => Calendar::day($invoice->due()),
            'waits' => $waits, 'refused' => ! $waits && Transfers::last($invoice)?->status === PaymentStatus::Failed, 'url' => route($route, ['invoice' => $invoice->id], absolute: false),
        ];
    }

    /** @return Builder<Invoice> none inside Saas::only(): they are no part of a workspace */
    public static function of(?Authenticatable $user): Builder
    {
        // Without a person `user_id` would be compared with null, which is nobody's.
        return Invoice::query()->where('user_id', Scope::isOn() ? 0 : Access::id($user) ?? 0);
    }
}
