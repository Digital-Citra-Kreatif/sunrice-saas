<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

/** @internal */
enum InvoiceStatus: string
{
    case Open = 'open';
    case Paid = 'paid'; // for good
    case Void = 'void'; // for good, and it keeps its number
}
