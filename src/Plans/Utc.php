<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

/**
 * A moment that is stored in UTC, where Laravel would store it in the time
 * zone of the app: that can be changed, and then what was paid for would end
 * at another moment. Compare such a column with now('UTC').
 *
 * @implements CastsAttributes<CarbonImmutable, DateTimeInterface>
 *
 * @internal
 */
final class Utc implements CastsAttributes
{
    public function get(Model $model, string $key, mixed $value, array $attributes): ?CarbonImmutable
    {
        return is_string($value) ? CarbonImmutable::parse($value, 'UTC')->setTimezone(now()->getTimezone()) : null;
    }

    public function set(Model $model, string $key, mixed $value, array $attributes): ?string
    {
        return $value instanceof DateTimeInterface ? CarbonImmutable::instance($value)->utc()->toDateTimeString() : null;
    }
}
