<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Carbon;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Readiness;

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
 * @property CarbonImmutable|null $extended_at when they got days because an end was noticed late: once, until a new period
 * @property int|null $invoice_id what paid for this period, null for one that was given or is free
 * @property int $grace_days how many days they had after an end that nobody paid for, but not those that came from our side
 * @property CarbonImmutable|null $graced_until when they had the last of them
 * @property CarbonImmutable|null $paid_until the end that was paid for: staff can have given days after it, or taken some away
 * @property int|null $next_invoice_id what paid for the next period already
 * @property int|null $next_product_id what the next period is of, when that is something else
 * @property Interval|null $next_interval
 * @property Carbon|null $updated_at
 *
 * @internal
 */
final class Subscription extends Model
{
    /** For so many days after grace what they buy is shorter by the days they had. */
    private const OWED = 30;

    /** After so many rejected proofs another one holds nothing. */
    private const REJECTED = 2;

    protected $table = 'saas_subscriptions';

    protected $casts = [
        'user_id' => 'integer', 'product_id' => 'integer', 'next_product_id' => 'integer', 'invoice_id' => 'integer', 'next_invoice_id' => 'integer', 'grace_days' => 'integer',
        'interval' => Interval::class, 'next_interval' => Interval::class, 'status' => SubscriptionStatus::class, 'includes' => 'array',
        'starts_at' => Utc::class, 'ends_at' => Utc::class, 'grace_ends_at' => Utc::class, 'cancelled_at' => Utc::class, 'trialed_at' => Utc::class, 'paused_at' => Utc::class, 'extended_at' => Utc::class, 'paid_until' => Utc::class, 'graced_until' => Utc::class,
    ];

    /**
     * That of one person. The app is multi-tenant when somebody asks, so what
     * is paused has its dates here as saas:on will write them.
     */
    public static function of(mixed $user): ?self
    {
        return self::query()->where('user_id', $user)->first()?->resume();
    }

    /** Its dates move by the days since it was paused, and count again. Not saved. */
    public function resume(): self
    {
        if ($this->paused_at !== null) {
            $days = Calendar::daysSince($this->paused_at);
            $this->starts_at = Calendar::later($this->starts_at, $days);
            $this->ends_at = $this->ends_at === null ? null : Calendar::later($this->ends_at, $days);
            $this->grace_ends_at = $this->grace_ends_at === null ? null : Calendar::later($this->grace_ends_at, $days);
            if ($this->paid_until !== null) {
                $this->paid_until = Calendar::later($this->paid_until, $days);
            }
            $this->paused_at = null;
        }

        return $this;
    }

    /** What it is now, so that nobody changes what they have not seen. It goes to the browser, and tells nothing there. */
    public static function version(?self $plan): string
    {
        return $plan === null ? 'none' : hash_hmac('sha256', serialize(array_diff_key($plan->getRawOriginal(), array_flip(['id', 'user_id', 'created_at', 'updated_at']))), config()->string('app.key'));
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
     * moment. One that is paused has no end until its dates are moved, and
     * grace has none while a person looks at a payment: the customer has done
     * their part, unless two others were rejected since the period ended.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeOver(Builder $query, CarbonInterface $at): Builder
    {
        $at = $at->toImmutable()->utc();

        return $query->whereNull('paused_at')->when(self::holds(), fn (Builder $query) => $query->whereNotIn('id', self::query()->waits()->select('id')))->where(fn (Builder $any) => $any
            ->where(fn (Builder $period) => $period->whereIn('status', [SubscriptionStatus::Trialing, SubscriptionStatus::Active])->where('ends_at', '<', $at))
            ->orWhere(fn (Builder $grace) => $grace->where('status', SubscriptionStatus::Grace)->where('grace_ends_at', '<', $at)
                ->when(Readiness::hasInvoices(), function (Builder $grace): void {
                    $theirs = Invoice::query()->whereColumn('saas_invoices.user_id', 'saas_subscriptions.user_id')->select('id');
                    $rejected = Payment::query()->rejected()->whereColumn('reviewed_at', '>=', 'saas_subscriptions.ends_at')->whereIn('invoice_id', $theirs)
                        ->select('status')->groupBy('status')->havingRaw('count(*) >= ?', [self::REJECTED])->toBase();
                    $grace->where(fn (Builder $any) => $any->whereNotExists((clone $theirs)->whereIn('id', Payment::query()->holding()->select('invoice_id'))->toBase())->orWhereExists($rejected));
                })));
    }

    /** The same of this one, now. */
    public function isOver(): bool
    {
        return $this->paused_at === null && $this->end()?->isPast() === true && ! $this->isHeld()
            && ! ($this->status === SubscriptionStatus::Grace && $this->isHeldByProof());
    }

    /**
     * Those that were paid by invoice and would have to be again. While
     * nobody can, they don't end either (SPEC 10.1): only what was cancelled
     * does, and what goes on for free begins again.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeHeld(Builder $query): Builder
    {
        return $query->whereIn('status', [SubscriptionStatus::Active, SubscriptionStatus::Grace])->whereNotNull('invoice_id')->whereNotNull('ends_at')->whereNull('cancelled_at')->whereNull('next_invoice_id')
            ->whereNotExists(self::nextFor(false));
    }

    /**
     * Those of them that wait now: nobody can pay in the currency of their
     * next period, and nobody could for the same again. Else what somebody
     * chose would keep their plan for good (see lapses()).
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeWaits(Builder $query): Builder
    {
        return match (true) {
            ! self::holds() => $query->whereRaw('1 = 0'),
            OwnInvoices::canPay(Midtrans::CURRENCY) => $query->held()->whereExists(self::next()->where('saas_products.currency', '!=', Midtrans::CURRENCY)->toBase())
                ->whereExists(self::same()->where('saas_products.currency', '!=', Midtrans::CURRENCY)->toBase()),
            default => $query->held(),
        };
    }

    /**
     * Those that chose something for their next period that nobody can pay
     * now, while the same again can be paid or is free: an invoice for the
     * next period would be made soon. Then that is what comes.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeLapses(Builder $query): Builder
    {
        if (! Readiness::hasInvoices() || OwnInvoices::canPayAll() || ! OwnInvoices::canPay(Midtrans::CURRENCY)) {
            return $query->whereRaw('1 = 0');
        }

        return $query->running()->whereNotNull('next_product_id')->whereNull('next_invoice_id')->whereNull('cancelled_at')->whereNull('paused_at')
            ->where('ends_at', '<=', Calendar::endOf(Calendar::day(Calendar::later(now(), app(PlanSettings::class)->renewalDays)))->utc())
            ->whereExists(self::nextFor(true)->where('saas_products.currency', '!=', Midtrans::CURRENCY))
            ->whereExists(self::same()->where(fn (Builder $any) => $any->where('saas_products.currency', Midtrans::CURRENCY)
                ->orWhereRaw("case when saas_subscriptions.interval = 'year' then saas_products.yearly_price else saas_products.monthly_price end = 0"))->toBase());
    }

    /** The same of this one, now. */
    public function isHeld(): bool
    {
        return self::holds() && $this->exists && self::query()->whereKey($this->id)->waits()->exists();
    }

    /** Whether paid plans can wait now: billing is off, or it is on and there is a currency in which nobody can pay. */
    public static function holds(): bool
    {
        return Readiness::hasInvoices() && (! app(BillingSettings::class)->billing || (app(PlanSettings::class)->plans && ! OwnInvoices::canPayAll()));
    }

    /** @return Builder<Product> what their next period is of, for within a query of subscriptions */
    private static function next(): Builder
    {
        return Product::query()->whereRaw('saas_products.id = coalesce(saas_subscriptions.next_product_id, saas_subscriptions.product_id)');
    }

    /** @return Builder<Product> what they have now, the same way */
    private static function same(): Builder
    {
        return Product::query()->whereColumn('saas_products.id', 'saas_subscriptions.product_id');
    }

    /** What their next period is of, when it has a price, or when it is free. For within a query of subscriptions. */
    public static function nextFor(bool $money): Query
    {
        return self::next()
            ->whereRaw("case when coalesce(saas_subscriptions.next_interval, saas_subscriptions.interval) = 'year' then saas_products.yearly_price else saas_products.monthly_price end ".($money ? '> 0' : '= 0'))->toBase();
    }

    /** Whether a person looks at a payment of theirs. They have done their part. */
    public function isInReview(): bool
    {
        return Readiness::hasInvoices() && Payment::query()->holding($this->user_id)->exists();
    }

    /** The same, and it counts: after two that were rejected since the end of the period another one holds nothing. */
    public function isHeldByProof(): bool
    {
        return $this->isInReview() && ($this->ends_at === null
            || Payment::query()->rejected()->of($this->user_id)->where('reviewed_at', '>=', $this->ends_at->utc())->count() < self::REJECTED);
    }

    /**
     * Until when a proof of theirs held what was over: until now, or until
     * the last of them was rejected. Null when that isn't why.
     */
    public function heldUntil(): ?CarbonImmutable
    {
        $end = $this->end();
        if ($end === null || ! Readiness::hasInvoices()) {
            return null;
        }

        return $this->isHeldByProof() ? now()->toImmutable() : Payment::query()->rejected()->of($this->user_id)->where('reviewed_at', '>=', $end->utc())->latest('reviewed_at')->first()?->reviewed_at;
    }

    /** How many days shorter a period is that they buy now, for the days of grace they had. None when that would be all of it. */
    public function owes(Interval $interval): int
    {
        $isOwed = $this->graced_until !== null && Calendar::daysSince($this->graced_until) <= self::OWED;

        return $isOwed && $this->grace_days < ($interval === Interval::Year ? 365 : 28) ? $this->grace_days : 0;
    }

    /** Until when they paid, with the period that they paid early. Null when there is none. */
    public function nextEnd(): ?CarbonImmutable
    {
        $next = $this->next_invoice_id === null ? null : Invoice::query()->find($this->next_invoice_id);

        return $next === null || $this->ends_at === null ? null : Calendar::endOfPeriod($this->ends_at, $next->interval, $this->status === SubscriptionStatus::Trialing ? $this->ends_at : $this->starts_at);
    }

    /** When what they have now ends: the grace that is running, else the period or trial. Null is never. */
    public function end(): ?CarbonImmutable
    {
        return match ($this->status) {
            SubscriptionStatus::Trialing, SubscriptionStatus::Active => $this->ends_at,
            SubscriptionStatus::Grace => $this->grace_ends_at,
            SubscriptionStatus::Ended => null,
        };
    }

    /**
     * Whether the next period starts by itself: they want one, and it costs nothing.
     *
     * @param  bool  $locked  its price as it is now, and stays until the transaction is over
     */
    public function goesOnForFree(bool $locked = false): bool
    {
        return $this->cancelled_at === null
            && Product::query()->when($locked, fn (Builder $query) => $query->lockForUpdate())->find($this->next_product_id ?? $this->product_id)?->price($this->next_interval ?? $this->interval) === 0;
    }

    /**
     * What comes at that end, for the pages.
     *
     * @return 'never'|'paid'|'held'|'same'|'next'|'grace'|'end' what they paid early, nothing while nobody can pay, the same again, what they chose, days of grace, or what everyone has
     */
    public function then(int $graceDays): string
    {
        return match (true) {
            $this->end() === null => 'never',
            $this->next_invoice_id !== null => 'paid',
            $this->cancelled_at !== null => 'end',
            $this->isHeld() => 'held',
            $this->next_product_id !== null && ($this->status === SubscriptionStatus::Active || $this->goesOnForFree()) => 'next',
            $this->goesOnForFree() => 'same',
            $this->status === SubscriptionStatus::Active && $graceDays > 0 => 'grace',
            default => 'end',
        };
    }
}
