<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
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

    /** What it is now, so that nobody changes what they have not seen. */
    public static function version(?self $plan): string
    {
        return $plan === null ? 'none' : hash('xxh128', serialize(array_diff_key($plan->getRawOriginal(), ['created_at' => 1, 'updated_at' => 1])));
    }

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

    /**
     * Those that are still where they were when their end had passed at that
     * moment. One that is paused has no end until its dates are moved.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeOver(Builder $query, CarbonInterface $at): Builder
    {
        $at = $at->toImmutable()->utc();

        return $query->whereNull('paused_at')->where(fn (Builder $any) => $any
            ->where(fn (Builder $period) => $period->whereIn('status', [SubscriptionStatus::Trialing, SubscriptionStatus::Active])->where('ends_at', '<', $at))
            ->orWhere(fn (Builder $grace) => $grace->where('status', SubscriptionStatus::Grace)->where('grace_ends_at', '<', $at)));
    }

    /** The same of this one, now. */
    public function isOver(): bool
    {
        $end = match ($this->status) {
            SubscriptionStatus::Trialing, SubscriptionStatus::Active => $this->ends_at,
            SubscriptionStatus::Grace => $this->grace_ends_at,
            SubscriptionStatus::Ended => null,
        };

        return $this->paused_at === null && $end?->isPast() === true;
    }
}
