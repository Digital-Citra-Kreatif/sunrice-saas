<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Carbon\CarbonImmutable;
use Closure;
use Sunrice\Saas\Calendar;

/**
 * So much of something a month, as the app or a package declared it with
 * Saas::amount(). Who declared it keeps count, and refuses what is too much.
 *
 * @internal
 */
final readonly class Amount
{
    /** @param  Closure(int, CarbonImmutable): int  $used  how much an owner used since the month began */
    public function __construct(public string $label, private Closure $used) {}

    /** @param  mixed  $owner  the key of a user */
    public function used(mixed $owner): int
    {
        return is_int($owner) ? Allowance::whole(($this->used)($owner, Calendar::month())) ?? 0 : 0;
    }
}
