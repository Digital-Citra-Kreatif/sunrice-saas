<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

/** @internal SPEC 6.2 */
enum PaymentStatus: string
{
    case Pending = 'pending'; // the customer was told how to pay
    case Review = 'review';   // a person has to look at it
    case Paid = 'paid';       // for good
    case Failed = 'failed';   // rejected, or no longer needed
}
