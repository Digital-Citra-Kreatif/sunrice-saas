<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

/** @internal */
enum Interval: string
{
    case Month = 'month';
    case Year = 'year';
}
