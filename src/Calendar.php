<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use DateTimeZone;
use Sunrice\Saas\Plans\Interval;

/**
 * When a day begins and ends, and a period with it: where the business is,
 * whatever the time zone of the app or the visitor.
 *
 * @internal
 */
final class Calendar
{
    /** Sunrice Admin's own time zone, else the app's. */
    public static function zone(): DateTimeZone
    {
        $zone = config('sunrice-admin.timezone');

        return is_string($zone) && $zone !== '' ? new DateTimeZone($zone) : now()->getTimezone();
    }

    /** The day of a moment: 2027-01-31. */
    public static function day(CarbonInterface $moment): string
    {
        return $moment->toImmutable()->setTimezone(self::zone())->toDateString();
    }

    /** When this month began, or one so many months later. */
    public static function month(int $later = 0): CarbonImmutable
    {
        return now(self::zone())->toImmutable()->startOfMonth()->addMonths($later)->setTimezone(now()->getTimezone());
    }

    /** The last second of a day like that, in the time zone of the app. */
    public static function endOf(string $day): CarbonImmutable
    {
        return CarbonImmutable::parse($day, self::zone())->endOfDay()->startOfSecond()->setTimezone(now()->getTimezone());
    }

    /** How many days ago a moment was, by the calendar: from late in the evening to the next morning is one. */
    public static function daysSince(CarbonInterface $moment): int
    {
        return self::daysBetween($moment, now());
    }

    /** The same from one moment to another. Less than nothing when that was before it. */
    public static function daysBetween(CarbonInterface $from, CarbonInterface $to): int
    {
        return (int) CarbonImmutable::parse(self::day($from), 'UTC')->diffInDays(CarbonImmutable::parse(self::day($to), 'UTC'));
    }

    /** The same time of the day, so many days later, also when the clock changes in between. */
    public static function later(CarbonInterface $moment, int $days): CarbonImmutable
    {
        return $moment->toImmutable()->setTimezone(self::zone())->addDays($days)->setTimezone(now()->getTimezone());
    }

    /**
     * The end of the period that starts at a moment. A month after 31 January
     * is the last day of February, and a month after that 31 March again:
     * the day on which it all began counts, where the month has it.
     */
    public static function endOfPeriod(CarbonInterface $from, Interval $interval, CarbonInterface $began): CarbonImmutable
    {
        $day = CarbonImmutable::parse(self::day($from));
        $end = $interval === Interval::Year ? $day->addYearNoOverflow() : $day->addMonthNoOverflow();
        if ($day->isLastOfMonth()) {
            $first = CarbonImmutable::parse(self::day($began))->day;
            $end = $end->day(min(max($first, $end->day), $end->daysInMonth));
        }

        return self::endOf($end->toDateString());
    }
}
