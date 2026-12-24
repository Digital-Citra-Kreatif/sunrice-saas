<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * The plan of one person, for all the workspaces they own. Written by
 * Subscriptions only.
 *
 * @property int $id
 * @property int $user_id
 * @property int $product_id
 * @property Interval $interval
 * @property SubscriptionStatus $status
 * @property array<string, int|null> $includes what they have, copied from the product when this period started
 * @property CarbonImmutable $starts_at when the first of these periods in a row started
 * @property CarbonImmutable|null $ends_at null is never
 * @property CarbonImmutable|null $grace_ends_at
 * @property CarbonImmutable|null $cancelled_at
 * @property CarbonImmutable|null $trialed_at
 * @property CarbonImmutable|null $paused_at
 * @property int|null $next_product_id what the next period is of, when that is something else
 * @property Interval|null $next_interval
 *
 * @internal
 */
final class Subscription extends Model
{
    protected $table = 'saas_subscriptions';

    protected $casts = [
        'user_id' => 'integer', 'product_id' => 'integer', 'next_product_id' => 'integer',
        'interval' => Interval::class, 'next_interval' => Interval::class, 'status' => SubscriptionStatus::class, 'includes' => 'array',
        'starts_at' => Utc::class, 'ends_at' => Utc::class, 'grace_ends_at' => Utc::class, 'cancelled_at' => Utc::class, 'trialed_at' => Utc::class, 'paused_at' => Utc::class,
    ];

    /**
     * Those that give somebody what they include.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeRunning(Builder $query): Builder
    {
        return $query->whereIn('status', SubscriptionStatus::running());
    }
}
