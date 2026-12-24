<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Access;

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

    /** @return Builder<Invoice> */
    public static function of(?Authenticatable $user): Builder
    {
        // Without a person `user_id` would be compared with null, which is nobody's.
        return Invoice::query()->where('user_id', Access::id($user) ?? 0);
    }
}
