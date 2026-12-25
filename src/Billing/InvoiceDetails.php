<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Readiness;

/**
 * Whom the next invoices of a person are made out to. What is on an invoice
 * is a copy, and stays as it is.
 *
 * @internal
 */
final class InvoiceDetails
{
    private const TABLE = 'saas_invoice_details';

    /**
     * What they filled in, else what their last invoice says. An empty name is that of the account.
     *
     * @return array{name?: string, address?: string, tax_number?: string}
     */
    public static function of(mixed $user): array
    {
        $own = Readiness::hasInvoiceDetails() ? DB::table(self::TABLE)->where('user_id', $user)->first(['name', 'address', 'tax_number']) : null;
        if ($own !== null) {
            /** @var array{name: string, address: string, tax_number: string} $details */
            $details = (array) $own;

            return $details;
        }
        $last = Invoice::query()->where('user_id', $user)->latest('id')->first()->customer ?? [];
        unset($last['email']); // That is always the one of now.

        return $last;
    }

    /**
     * Whoever calls this has locked the person, as for an invoice.
     *
     * @param  array{name: string, address: string, tax_number: string}  $details
     */
    public static function save(mixed $user, array $details): void
    {
        Readiness::hasInvoiceDetails() && DB::table(self::TABLE)->updateOrInsert(['user_id' => $user], $details);
    }

    /** Of somebody whose data goes. */
    public static function forget(mixed $user): void
    {
        Readiness::hasInvoiceDetails() && DB::table(self::TABLE)->where('user_id', $user)->delete();
    }
}
