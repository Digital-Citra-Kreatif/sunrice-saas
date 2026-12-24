<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Closure;
use Illuminate\Support\Facades\DB;
use LogicException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Reconcile;

/**
 * The only place that changes a subscription, and with it what somebody may
 * have. Who may ask for it is for the caller to check. What a product
 * includes is copied when a period starts and at no other moment.
 *
 * @internal
 */
final class Subscriptions
{
    /**
     * A plan from now on, whatever they had: the first, another one, or one
     * after the last had ended.
     *
     * @param  mixed  $user  the key of a user
     * @param  bool  $forever  without an end, which only staff give
     */
    public static function start(mixed $user, Product $product, Interval $interval, bool $forever = false): Subscription
    {
        return self::change($user, function (Subscription $plan) use ($product, $interval, $forever): void {
            $now = now()->toImmutable();
            self::period($plan, $product->id, $interval);
            $plan->starts_at = $now;
            $plan->ends_at = $forever ? null : Calendar::endOfPeriod($now, $interval, $now);
        });
    }

    /**
     * The next period, once this one is over: of what they chose for it, else
     * of the same, as the product is now. It follows on the last, without days
     * that are free or lost. When all of it has passed already, or the plan
     * had ended, it starts now.
     *
     * @param  mixed  $user  the key of a user
     */
    public static function renew(mixed $user): Subscription
    {
        return self::change($user, function (Subscription $plan): void {
            $ended = $plan->status === SubscriptionStatus::Ended;
            if (! $plan->exists || (! $ended && $plan->ends_at?->isPast() !== true)) {
                throw new LogicException('Only a period that is over is followed by the next.');
            }
            $interval = $plan->next_interval ?? $plan->interval;
            $now = now()->toImmutable();
            $from = $ended ? $now : $plan->ends_at ?? $now;
            // The periods are counted from the first that isn't a trial.
            $began = $ended || $plan->status === SubscriptionStatus::Trialing ? $from : $plan->starts_at;
            $ends = Calendar::endOfPeriod($from, $interval, $began);
            if ($ends->isPast()) {
                [$began, $ends] = [$now, Calendar::endOfPeriod($now, $interval, $now)];
            }
            self::period($plan, $plan->next_product_id ?? $plan->product_id, $interval);
            $plan->starts_at = $began;
            $plan->ends_at = $ends;
        });
    }

    /** At once, for somebody who has one. What they have in use and may not have any more becomes inactive. */
    public static function end(mixed $user): void
    {
        if (Subscription::query()->running()->where('user_id', $user)->exists()) {
            self::change($user, fn (Subscription $plan) => $plan->status = SubscriptionStatus::Ended);
        }
    }

    /** What begins with a period: what they have is fixed until the next. */
    private static function period(Subscription $plan, int $id, Interval $interval): void
    {
        $product = Product::query()->whereKey($id)->lockForUpdate()->firstOrFail();
        $product->used_at === null && $product->forceFill(['used_at' => now()])->save();
        $plan->forceFill([
            'product_id' => $id, 'interval' => $interval, 'status' => SubscriptionStatus::Active, 'includes' => array_map(Allowance::whole(...), $product->includes),
            'grace_ends_at' => null, 'cancelled_at' => null, 'next_product_id' => null, 'next_interval' => null,
        ]);
    }

    /**
     * In the order of SPEC 5.3: the person, their workspaces, the subscription. A product comes last.
     *
     * @param  Closure(Subscription): mixed  $change
     */
    private static function change(mixed $user, Closure $change): Subscription
    {
        return DB::transaction(function () use ($user, $change): Subscription {
            $id = app(Panel::class)->getUserModel()::query()->whereKey($user)->lockForUpdate()->firstOrFail()->getKey();
            (new Allowance($id, locked: true))->workspaces();
            // Locking what isn't there would lock the place where the next person's first one goes, and two of them would wait for each other.
            $theirs = Subscription::query()->where('user_id', $id);
            $plan = $theirs->exists() ? $theirs->lockForUpdate()->firstOrFail() : (new Subscription)->forceFill(['user_id' => $id]);
            $change($plan);
            $plan->save();
            Reconcile::owner($id);

            return $plan;
        }, 3);
    }
}
