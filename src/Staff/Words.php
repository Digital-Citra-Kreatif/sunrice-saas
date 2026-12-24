<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Carbon\CarbonInterface;
use DateTimeZone;
use Illuminate\Database\Eloquent\Model;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\InactiveReason;

/**
 * How the staff screens and the log call things.
 *
 * @internal
 */
final class Words
{
    /** @return array{id: int, name: string, email: string} */
    public static function person(?Model $user): array
    {
        $email = $user?->getAttribute('email');
        $name = $user?->getAttribute('name');
        $email = is_string($email) ? $email : '';

        return ['id' => is_int($key = $user?->getKey()) ? $key : 0, 'name' => is_string($name) && trim($name) !== '' ? $name : ($email === '' ? '?' : $email), 'email' => $email];
    }

    /** For whoever may not see their address: that stands in for a name they don't have. */
    public static function called(?Model $user): string
    {
        $name = $user?->getAttribute('name');

        return is_string($name) && trim($name) !== '' ? $name : __('Someone without a name');
    }

    /** What the app calls this entity: its name or title, else its number. */
    public static function title(Model $item): string
    {
        foreach (['name', 'title'] as $attribute) {
            $title = $item->getAttributes()[$attribute] ?? null;
            if (is_string($title) && trim($title) !== '') {
                return $title;
            }
        }
        $key = $item->getKey();

        return '#'.(is_scalar($key) ? $key : '?');
    }

    public static function key(string $key): string
    {
        return __(Saas::entities()[$key]->label ?? Saas::features()[$key] ?? 'Workspaces');
    }

    public static function state(mixed $reason): string
    {
        return match (is_string($reason) ? InactiveReason::tryFrom($reason) : null) {
            null => __('In use'),
            InactiveReason::Limit => __('Not in use: over the limit'),
            InactiveReason::Workspace => __('Not in use: its workspace isn\'t'),
            InactiveReason::Choice => __('Switched off by the customer'),
            InactiveReason::Staff => __('Switched off by staff'),
        };
    }

    /** A moment of the database as a day where the staff are: 2027-01-31. */
    public static function day(CarbonInterface $moment): string
    {
        return $moment->toImmutable()->setTimezone(self::zone())->toDateString();
    }

    /** Sunrice Admin's own time zone, else the app's. */
    public static function zone(): DateTimeZone
    {
        $zone = config('sunrice-admin.timezone');

        return is_string($zone) && $zone !== '' ? new DateTimeZone($zone) : now()->getTimezone();
    }
}
