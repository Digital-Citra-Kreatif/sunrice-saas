<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

/**
 * Where a subscription is (SPEC 6.1). This is the truth: a date that has
 * passed changes nothing by itself, so a scheduler that stands still takes
 * nothing from anybody.
 *
 * @internal
 */
enum SubscriptionStatus: string
{
    case Trialing = 'trialing';
    case Active = 'active';
    case Grace = 'grace'; // the period is over, and they can still pay
    case Ended = 'ended';

    /** @return list<self> while they have what the plan includes */
    public static function running(): array
    {
        return [self::Trialing, self::Active, self::Grace];
    }
}
