<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

/**
 * Somebody paid an invoice, and has what it is for. Sent once, after the
 * change is committed. A listener that fails is reported, and undoes
 * nothing. A server that stops can lose one.
 *
 * @api
 */
final class InvoicePaid
{
    /** @param  int  $total  whole, in the currency */
    public function __construct(
        public readonly mixed $userId,
        public readonly string $number,
        public readonly string $plan,
        public readonly int $total,
        public readonly string $currency,
    ) {}
}
