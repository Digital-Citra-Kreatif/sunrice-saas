<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use LogicException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Reconcile;

/**
 * The only place that changes a subscription, and with it what somebody may
 * have. Who may ask for it is for the caller to check. What a product
 * includes is copied when a period starts and at no other moment.
 *
 * `$changed` is told of the plan as it was and as it is, once that is
 * written and before what is in use follows: to write it down, or to refuse
 * it with an exception.
 *
 * @phpstan-type Changed (Closure(Subscription, Subscription): mixed)|null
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
     * @param  Changed  $changed
     */
    public static function start(mixed $user, Product $product, Interval $interval, bool $forever = false, ?Closure $changed = null): Subscription
    {
        return self::change($user, function (Subscription $plan) use ($product, $interval, $forever): void {
            $now = now()->toImmutable();
            self::period($plan, $product->id, $interval);
            $plan->starts_at = $now;
            $plan->ends_at = $forever ? null : Calendar::endOfPeriod($now, $interval, $now);
        }, $changed, first: true);
    }

    /**
     * The next period, once this one is over: of what they chose for it, else
     * of the same, as the product is now. It follows on the last, without days
     * that are free or lost. When all of it has passed already, or the plan
     * had ended, it starts now.
     *
     * @param  mixed  $user  the key of a user
     * @param  Changed  $changed
     */
    public static function renew(mixed $user, ?Closure $changed = null): Subscription
    {
        return self::change($user, function (Subscription $plan): void {
            if (! $plan->exists || ($plan->status !== SubscriptionStatus::Ended && $plan->ends_at?->isPast() !== true)) {
                throw new LogicException('Only a period that is over is followed by the next.');
            }
            self::follow($plan);
        }, $changed);
    }

    /**
     * What an invoice is for, now that it is paid: with what it says, and not
     * what the product says by now. In grace it follows on the period that was
     * over, as renew() does. Else it starts now, in place of what they have.
     *
     * @param  mixed  $user  the key of a user
     * @param  Closure(): (Invoice|null)  $invoice  locks it and gives it, or null when nothing starts. It is asked again when somebody else was first
     * @param  Closure(Subscription, Subscription, Invoice): mixed  $changed  the plan as it was and as it is, and the invoice with its period, not saved yet
     */
    public static function pay(mixed $user, Closure $invoice, Closure $changed): void
    {
        /** @var Invoice|null $paid */
        $paid = null;
        self::change($user, function (Subscription $plan) use ($invoice, &$paid): bool {
            $paid = $invoice();
            if ($paid === null) {
                return false;
            }
            [$began, $from, $ends] = self::dates($plan, $paid->interval, follows: $plan->status === SubscriptionStatus::Grace);
            self::begin($plan, $paid->product_id, $paid->interval, $paid->product['includes'], $paid->id);
            $plan->starts_at = $began;
            $plan->ends_at = $ends;
            $paid->forceFill(['period_start' => $from, 'period_end' => $ends]);

            return true;
        }, function (Subscription $was, Subscription $plan) use ($changed, &$paid): void {
            $paid === null || $changed($was, $plan, $paid);
        }, first: true);
    }

    /**
     * Their only trial, from now until the end of the last of its days. When
     * they have a plan that costs nothing, they go back to it afterwards.
     *
     * @param  mixed  $user  the key of a user
     * @param  Interval  $interval  what the period after it would be
     * @param  Changed  $changed
     */
    public static function trial(mixed $user, Product $product, Interval $interval, ?Closure $changed = null): Subscription
    {
        return self::change($user, function (Subscription $plan) use ($product, $interval): void {
            $plan->trialed_at === null || throw ValidationException::withMessages(['to' => __('You had your trial already.')]);
            $now = now()->toImmutable();
            $back = $plan->exists && $plan->status === SubscriptionStatus::Active && $plan->goesOnForFree(locked: true) ? [$plan->next_product_id ?? $plan->product_id, $plan->next_interval ?? $plan->interval] : [null, null];
            $product = self::period($plan, $product->id, $interval);
            $plan->forceFill([
                'status' => SubscriptionStatus::Trialing, 'starts_at' => $now, 'ends_at' => Calendar::endOf(Calendar::day($now->addDays($product->trial_days))), 'trialed_at' => $now,
                'next_product_id' => $back[0], 'next_interval' => $back[1],
            ]);
        }, $changed, first: true);
    }

    /**
     * What comes after this period: another product, nothing at all, or with
     * neither the same again.
     *
     * @param  mixed  $user  the key of a user
     * @param  Changed  $changed
     */
    public static function next(mixed $user, ?Product $product = null, ?Interval $interval = null, bool $cancel = false, ?Closure $changed = null): void
    {
        self::change($user, function (Subscription $plan) use ($product, $interval, $cancel): bool {
            $product === null || Product::taken($product->id);
            $plan->forceFill(['next_product_id' => $product?->id, 'next_interval' => $interval, 'cancelled_at' => $cancel ? now() : null]);

            return $plan->exists;
        }, $changed);
    }

    /**
     * Another end for what they have now: of the grace that is running, else
     * of the period or trial.
     *
     * @param  mixed  $user  the key of a user
     * @param  CarbonImmutable|null  $end  null is never
     * @param  Changed  $changed
     */
    public static function until(mixed $user, ?CarbonImmutable $end, ?Closure $changed = null): void
    {
        self::change($user, function (Subscription $plan) use ($end): bool {
            $plan->{$plan->status === SubscriptionStatus::Grace ? 'grace_ends_at' : 'ends_at'} = $end;

            return $plan->exists;
        }, $changed);
    }

    /**
     * At once, for somebody who has one. What they have in use and may not have any more becomes inactive.
     *
     * @param  mixed  $user  the key of a user
     * @param  Changed  $changed
     */
    public static function end(mixed $user, ?Closure $changed = null): void
    {
        self::change($user, function (Subscription $plan): bool {
            $plan->status = SubscriptionStatus::Ended;

            return $plan->exists;
        }, $changed);
    }

    /**
     * What saas:on does with one that was paused: its dates move, and count again.
     *
     * @param  mixed  $user  the key of a user
     * @param  Changed  $changed
     */
    public static function resume(mixed $user, ?Closure $changed = null): void
    {
        self::change($user, fn (Subscription $plan): bool => $plan->exists && $plan->isDirty(), $changed);
    }

    /**
     * What a date does that has passed, if it has. A next period that costs
     * nothing starts. After any other grace begins, counted from now and not
     * from that date, so that it is never shorter than it should be. Its end
     * is fixed then: who changes the length later changes the next. Who chose
     * something smaller has that from then on, also in grace. A trial and a
     * cancelled plan have no grace, and grace ends once, unless it was unseen:
     * while plans were off, or more than an hour before anything looked. Then
     * the app was single tenant or the scheduler stood still, and nobody loses
     * something on the day that is over. The hour gives days once until a new
     * period, or nothing would ever end where the scheduler runs once a day.
     *
     * @param  mixed  $user  the key of a user
     * @param  Changed  $changed
     * @return bool whether something was over
     */
    public static function expire(mixed $user, ?Closure $changed = null): bool
    {
        $over = false;
        self::change($user, function (Subscription $plan) use ($user, &$over): bool {
            $over = $plan->exists && $plan->getOriginal('paused_at') === null && $plan->isOver(); // Paused: that is for saas:on.
            if (! $over) {
                return false;
            }
            $end = $plan->end()?->getTimestamp();
            $unseen = $end <= app(PlanSettings::class)->resumedAt || ($plan->extended_at === null && $end <= Tick::late()->getTimestamp());
            if ($plan->goesOnForFree(locked: true) && ! ($unseen && $plan->next_product_id !== null)) {
                self::follow($plan);

                return true;
            }
            $hasGrace = $plan->status === SubscriptionStatus::Active && $plan->cancelled_at === null;
            $days = $unseen || $hasGrace ? max((int) $unseen, (new Allowance($user, locked: true))->graceDays()) : 0;
            if ($days > 0) {
                $unseen || self::shrink($plan);
                // Grace they have anyway, of the same plan, is no extension.
                if ($unseen && ! ($hasGrace && $plan->next_product_id === null)) {
                    $plan->extended_at = now()->toImmutable();
                }
                $plan->status = SubscriptionStatus::Grace;
                $plan->grace_ends_at = Calendar::endOf(Calendar::day(now()->addDays($days)));
            } else {
                $plan->status = SubscriptionStatus::Ended;
            }

            return true;
        }, $changed);

        return $over;
    }

    /** The next period, in place of the one that is over. */
    private static function follow(Subscription $plan): void
    {
        $interval = $plan->next_interval ?? $plan->interval;
        [$began, , $ends] = self::dates($plan, $interval, follows: $plan->status !== SubscriptionStatus::Ended);
        self::period($plan, $plan->next_product_id ?? $plan->product_id, $interval);
        $plan->starts_at = $began;
        $plan->ends_at = $ends;
    }

    /**
     * Of a period that starts now, or follows on the last. When all of that
     * has passed already, it starts now too.
     *
     * @return array{CarbonImmutable, CarbonImmutable, CarbonImmutable} when the first of the periods in a row began, and when this one starts and ends
     */
    private static function dates(Subscription $plan, Interval $interval, bool $follows): array
    {
        $now = now()->toImmutable();
        if ($follows && $plan->ends_at !== null) {
            // The periods are counted from the first that isn't a trial.
            $began = $plan->status === SubscriptionStatus::Trialing ? $plan->ends_at : $plan->starts_at;
            $ends = Calendar::endOfPeriod($plan->ends_at, $interval, $began);
            if (! $ends->isPast()) {
                return [$began, $plan->ends_at->addSecond(), $ends];
            }
        }

        return [$now, $now, Calendar::endOfPeriod($now, $interval, $now)];
    }

    /** To what they chose for the period that would begin now, paid or not. Never to more: that has to be paid first. */
    private static function shrink(Subscription $plan): void
    {
        $next = $plan->next_product_id === null ? null : Product::query()->findOrFail($plan->next_product_id);
        if ($next !== null && ! Allowance::isMore($next->includes, $plan->includes)) {
            self::period($plan, $next->id, $plan->next_interval ?? $plan->interval);
        }
    }

    /** What begins with a period: what they have is fixed until the next. Gives the product as it is now, locked. */
    private static function period(Subscription $plan, int $id, Interval $interval): Product
    {
        $product = Product::taken($id);
        self::begin($plan, $id, $interval, $product->includes);

        return $product;
    }

    /**
     * @param  array<string, mixed>  $includes
     * @param  int|null  $invoice  what paid for it, null when nobody did
     */
    private static function begin(Subscription $plan, int $product, Interval $interval, array $includes, ?int $invoice = null): void
    {
        $plan->forceFill([
            'product_id' => $product, 'interval' => $interval, 'status' => SubscriptionStatus::Active, 'includes' => array_map(Allowance::whole(...), $includes),
            'grace_ends_at' => null, 'cancelled_at' => null, 'extended_at' => null, 'next_product_id' => null, 'next_interval' => null,
        ]);
        // Written only when it changes: after an update the column isn't there before `migrate`.
        if (($plan->getAttributes()['invoice_id'] ?? null) !== $invoice) {
            $plan->invoice_id = $invoice;
        }
    }

    /**
     * In the order of SPEC 5.3: the person, their workspaces, the subscription. A product comes last.
     *
     * @param  Closure(Subscription): mixed  $change  false changes nothing
     * @param  Changed  $changed
     * @param  bool  $first  whether this can be the first they have
     */
    private static function change(mixed $user, Closure $change, ?Closure $changed = null, bool $first = false): Subscription
    {
        return DB::transaction(function () use ($user, $change, $changed, $first): Subscription {
            $id = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($user)->lockForUpdate()->firstOrFail()->getKey();
            (new Allowance($id, locked: true))->workspaces();
            $write = function (Subscription $plan) use ($id, $change, $changed): Subscription {
                $was = clone $plan;
                $plan->resume(); // Whoever changes it needn't wait for saas:on.
                if ($change($plan) !== false) {
                    $plan->save();
                    $changed === null || $changed($was, $plan);
                    Reconcile::owner($id);
                }

                return $plan;
            };

            $theirs = fn (): Builder => Subscription::query()->where('user_id', $id);
            $new = (new Subscription)->forceFill(['user_id' => $id]);
            if (! $first || $theirs()->exists()) {
                return $write($theirs()->lockForUpdate()->first() ?? $new);
            }
            // Locking what isn't there would lock the place where the next person's first one goes, and two of them would wait for each other.
            try {
                return $write($new);
            } catch (UniqueConstraintViolationException) {
                // It is there: made since the transaction around this one began to read, and not shown to it.
                return $write($theirs()->lockForUpdate()->firstOrFail());
            }
        }, 3);
    }
}
