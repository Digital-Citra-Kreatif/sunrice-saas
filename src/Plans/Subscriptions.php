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
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Credit;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Readiness;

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
            Invoices::withdraw($plan->user_id, all: $forever);
            self::leaveGrace($plan);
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
     * had ended, it starts now. One that was paid early is what that invoice
     * says.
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
     * what the product says by now. A renewal that is paid early waits for
     * the end of what they have. In grace, and for a renewal, it follows on
     * the period that was over, as renew() does. Else it starts now, in place
     * of what they have.
     *
     * An invoice with a credit counted days they would not use. They used
     * some until they paid, so the new period is as much shorter. So it is
     * for the days of grace they had, when that ended not long ago.
     *
     * @param  mixed  $user  the key of a user
     * @param  Closure(Subscription): (Invoice|null)  $invoice  locks it and gives it, or null when nothing starts. It is asked again when somebody else was first
     * @param  Closure(Subscription, Subscription, Invoice): mixed  $changed  the plan as it was and as it is, and the invoice with its period, not saved yet
     */
    public static function pay(mixed $user, Closure $invoice, Closure $changed): void
    {
        /** @var Invoice|null $paid */
        $paid = null;
        self::change($user, function (Subscription $plan) use ($invoice, &$paid): bool {
            $paid = $invoice($plan);
            if ($paid === null) {
                return false;
            }
            if ($paid->renews && $plan->status !== SubscriptionStatus::Grace && $plan->end()?->isPast() === false) {
                $paid->worth = $paid->lines[0]['amount'];
                $plan->forceFill(['next_invoice_id' => $paid->id, 'next_product_id' => null, 'next_interval' => null]);

                return true;
            }
            $cancelled = $paid->renews ? $plan->cancelled_at : null; // They paid, and want none after it.
            self::paid($plan, $paid, follows: $plan->status === SubscriptionStatus::Grace || ($paid->renews && $plan->status !== SubscriptionStatus::Ended), missing: Credit::give($paid, $plan), owed: $plan->owes($paid->interval));
            $plan->cancelled_at = $cancelled;
            if (isset($paid->credits[$plan->next_invoice_id ?? 0])) {
                $plan->next_invoice_id = null; // Its credit was all of it. What gave none, such as in another currency, still comes.
            }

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
            Invoices::withdraw($plan->user_id);
            $now = now()->toImmutable();
            $back = $plan->exists && $plan->status === SubscriptionStatus::Active && $plan->goesOnForFree(locked: true) ? [$plan->next_product_id ?? $plan->product_id, $plan->next_interval ?? $plan->interval] : [null, null];
            $product = self::period($plan, $product->id, $interval);
            $plan->forceFill([
                'status' => SubscriptionStatus::Trialing, 'starts_at' => $now, 'ends_at' => Calendar::endOf(Calendar::day(Calendar::later($now, $product->trial_days))), 'trialed_at' => $now,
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
            Invoices::withdraw($plan->user_id);
            $product === null || Product::taken($product->id);
            $plan->forceFill(['next_product_id' => $product?->id, 'next_interval' => $interval, 'cancelled_at' => $cancel ? now() : null]);

            return $plan->exists;
        }, $changed);
    }

    /**
     * What they chose for the next period can't be paid, and what they have
     * can: then that comes again. See Subscription::scopeLapses().
     *
     * @param  mixed  $user  the key of a user
     * @param  Changed  $changed
     */
    public static function lapse(mixed $user, ?Closure $changed = null): void
    {
        self::change($user, function (Subscription $plan): bool {
            if (! $plan->exists || ! Subscription::query()->whereKey($plan->id)->lapses()->exists()) {
                return false; // They chose something else meanwhile.
            }
            Invoices::withdraw($plan->user_id);
            $plan->forceFill(['next_product_id' => null, 'next_interval' => null]);

            return true;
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
            if ($plan->status === SubscriptionStatus::Grace) {
                $plan->grace_ends_at = $end;
            } else {
                Invoices::withdraw($plan->user_id, all: $end === null);
                $plan->ends_at = $end;
            }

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
            Invoices::withdraw($plan->user_id);
            self::leaveGrace($plan);
            $plan->status = SubscriptionStatus::Ended;
            $plan->invoice_id === null || Credit::undo($plan->invoice_id); // Their money went back before, and they kept it until now.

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
     * They have their money back for the period that they paid early, so it
     * doesn't come, and they are not asked to pay for it again.
     *
     * @param  mixed  $user  the key of a user
     * @param  Changed  $changed
     */
    public static function forgo(mixed $user, ?Closure $changed = null): void
    {
        self::change($user, function (Subscription $plan): bool {
            $plan->forceFill(['next_invoice_id' => null, 'cancelled_at' => $plan->cancelled_at ?? now()]);

            return $plan->exists;
        }, $changed);
    }

    /**
     * What a date does that has passed, if it has. A next period that was
     * paid or costs nothing starts. After any other grace begins, counted from now and not
     * from that date, so that it is never shorter than it should be. Its end
     * is fixed then: who changes the length later changes the next. Who chose
     * something smaller has that from then on, also in grace. A trial and a
     * cancelled plan have no grace, and grace ends once, unless it was unseen:
     * while plans were off, or more than an hour before anything looked. Then
     * the app was single tenant or the scheduler stood still, and nobody loses
     * something on the day that is over. The hour gives days once until a new
     * period, or nothing would ever end where the scheduler runs once a day.
     * Nothing ends while a person looks at a payment: then it is grace.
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
            if ($plan->next_invoice_id !== null) {
                self::follow($plan);

                return true;
            }
            $end = $plan->end()?->getTimestamp();
            // Nobody could pay for the next one until then. An invoice from before that is for another day.
            $wasHeld = $plan->invoice_id !== null && $plan->cancelled_at === null && $end <= max((int) app(BillingSettings::class)->resumedAt, HeldSettings::until($plan));
            $wasHeld && Invoices::withdraw($plan->user_id);
            $unseen = $wasHeld || $end <= app(PlanSettings::class)->resumedAt || ($plan->extended_at === null && $end <= Tick::late()->getTimestamp());
            if ($plan->goesOnForFree(locked: true) && ! ($unseen && $plan->next_product_id !== null)) {
                self::follow($plan);

                return true;
            }
            $hasGrace = $plan->status === SubscriptionStatus::Active && $plan->cancelled_at === null;
            $days = $unseen || $hasGrace ? max((int) $unseen, (new Allowance($user, locked: true))->graceDays()) : 0;
            $days = max($days, (int) $plan->isHeldByProof());
            if ($days > 0) {
                $unseen || self::shrink($plan);
                // Grace they have anyway, of the same plan, is no extension.
                if ($unseen && ! ($hasGrace && $plan->next_product_id === null)) {
                    $plan->extended_at = now()->toImmutable();
                }
                $graceEnd = Calendar::endOf(Calendar::day(Calendar::later(now(), $days)));
                if (Readiness::hasInvoices()) {
                    // What came from our side is no debt. A proof that held it is not from our side, but that the tick was late after it is.
                    $had = $plan->status === SubscriptionStatus::Grace ? self::graceDays($plan, $plan->grace_ends_at) : 0;
                    $held = $plan->heldUntil();
                    $isOurs = $wasHeld || $end <= app(PlanSettings::class)->resumedAt || ($unseen && $held === null);
                    $plan->grace_days = $had + ($isOurs ? 0 : Calendar::daysBetween($plan->end() ?? now(), $held ?? now()) + Calendar::daysBetween(now(), $graceEnd));
                    $plan->graced_until = null;
                }
                if ($plan->status === SubscriptionStatus::Trialing) {
                    $plan->starts_at = $plan->ends_at ?? $plan->starts_at; // The periods are counted from there.
                }
                $plan->status = SubscriptionStatus::Grace;
                $plan->grace_ends_at = $graceEnd;
            } else {
                self::leaveGrace($plan);
                $plan->status = SubscriptionStatus::Ended;
            }

            return true;
        }, $changed);

        return $over;
    }

    /** Writes down what they had of it, for what they buy next: when it ends, or when something begins that nobody paid for. */
    private static function leaveGrace(Subscription $plan): void
    {
        if ($plan->status !== SubscriptionStatus::Grace || $plan->grace_ends_at === null || ! Readiness::hasInvoices()) {
            return;
        }
        $held = $plan->grace_ends_at->isPast() ? $plan->heldUntil() : null;
        $plan->grace_days = self::graceDays($plan, $plan->grace_ends_at->min(now())) + ($held === null ? 0 : Calendar::daysBetween($plan->grace_ends_at, $held));
        $plan->graced_until = $held ?? $plan->grace_ends_at->min(now());
    }

    /** Of the days that count, those they had by then: staff can have made it shorter, and what they add is a gift. */
    private static function graceDays(Subscription $plan, ?CarbonImmutable $until): int
    {
        return max(0, min($plan->grace_days, $plan->ends_at === null || $until === null ? 0 : Calendar::daysBetween($plan->ends_at, $until)));
    }

    /** The next period, in place of the one that is over. */
    private static function follow(Subscription $plan): void
    {
        Invoices::withdraw($plan->user_id); // Nobody has to pay for it any more.
        $follows = $plan->status !== SubscriptionStatus::Ended;
        if ($plan->next_invoice_id !== null) {
            $paid = Invoice::query()->lockForUpdate()->findOrFail($plan->next_invoice_id);
            $cancelled = $plan->cancelled_at; // They want none after this one, and keep what they paid.
            $worth = $paid->worth; // Some of it can have gone back since.
            self::paid($plan, $paid, $follows);
            $paid->worth = $worth;
            $plan->forceFill(['next_invoice_id' => null, 'cancelled_at' => $cancelled]);
            $paid->save();

            return;
        }
        $interval = $plan->next_interval ?? $plan->interval;
        [$began, , $ends] = self::dates($plan, $interval, $follows);
        self::period($plan, $plan->next_product_id ?? $plan->product_id, $interval);
        $plan->starts_at = $began;
        $plan->ends_at = $ends;
    }

    /**
     * The period that an invoice is for.
     *
     * @param  int  $missing  how much of its price was neither paid nor credited: that part of the days is left out
     * @param  int  $owed  days that they had already
     */
    private static function paid(Subscription $plan, Invoice $paid, bool $follows, int $missing = 0, int $owed = 0): void
    {
        [$began, $from, $ends] = self::dates($plan, $paid->interval, $follows);
        $price = $paid->lines[0]['amount'];
        if ($missing > 0) {
            $ends = Calendar::later($ends, -(int) ceil($missing * Credit::days($from, $ends) / $price));
        }
        $worth = $price - $missing;
        $days = Credit::days($from, $ends);
        if ($owed > 0 && $owed < $days) {
            // They paid for those days too, so an upgrade gives nothing back for them.
            $worth -= (int) ceil($worth * $owed / $days);
            $ends = Calendar::later($ends, -$owed);
        }
        self::begin($plan, $paid->product_id, $paid->interval, $paid->product['includes'], $paid->id);
        $plan->forceFill(['grace_days' => 0, 'graced_until' => null, 'starts_at' => $began, 'ends_at' => $ends, 'paid_until' => $ends]);
        $paid->forceFill(['period_start' => $from, 'period_end' => $ends, 'worth' => $worth]);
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
        // Written only when they change: after an update the columns aren't there before `migrate`.
        if ($invoice !== ($plan->getAttributes()['invoice_id'] ?? null)) {
            $plan->invoice_id = $invoice;
        }
        if (isset($plan->getAttributes()['paid_until'])) {
            $plan->paid_until = null;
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
                    $was->paused_at === null || Invoices::resume($id);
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
