<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Mail\InvoiceMail;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Readiness;
use Throwable;

/**
 * What saas:tick does about paying (SPEC 6.4): the invoice for the next
 * period, the mails about it, and an end to what nobody pays. Each step
 * finds its own work, and looks again once the person is locked.
 *
 * @internal
 */
final class Renewals
{
    /** Days after its last day that an invoice can still be paid. */
    public const KEPT = 30;

    /** The mails, in the order in which they can come. Whoever is late sends the last one that is true, and none before it. */
    public const ISSUED = 1;

    public const ENDS = 2;

    public const GRACE = 3;

    public const LAST_DAY = 4;

    private const CHUNK = 100;

    /** @return int for how many people it failed, who are tried again the next time */
    public static function run(): int
    {
        if (! Readiness::hasInvoices()) {
            return 0;
        }
        [$last, $failed] = [0, 0];
        do {
            $people = self::due()->where('user_id', '>', $last)->orderBy('user_id')->limit(self::CHUNK)->pluck('user_id')->all();
            foreach ($people as $last) {
                try {
                    self::person($last);
                } catch (Throwable $e) {
                    report($e);
                    $failed++;
                }
            }
        } while (count($people) === self::CHUNK);

        return $failed;
    }

    /** Which mail is true of a plan now. */
    public static function stage(?Subscription $plan): int
    {
        return match (true) {
            $plan?->status === SubscriptionStatus::Grace => $plan->grace_ends_at !== null && $plan->grace_ends_at->lessThanOrEqualTo(self::within(1)) ? self::LAST_DAY : self::GRACE,
            $plan !== null && in_array($plan->status, [SubscriptionStatus::Active, SubscriptionStatus::Trialing], true)
                && $plan->ends_at !== null && $plan->ends_at->lessThanOrEqualTo(self::within(app(PlanSettings::class)->reminderDays)) => self::ENDS,
            default => self::ISSUED,
        };
    }

    /** The people for whom there is something to do. */
    private static function due(): Query
    {
        $due = self::expired(Invoice::query())->select('user_id')->toBase();
        if (self::isOn()) {
            $due->union(self::unbilled()->select('user_id')->toBase())->union(self::unreminded()->select('user_id')->toBase());
        }

        return DB::query()->fromSub($due, 'due');
    }

    private static function person(mixed $id): void
    {
        DB::transaction(function () use ($id): void {
            $person = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($id)->lockForUpdate()->firstOrFail();
            $plan = Subscription::query()->where('user_id', $id)->lockForUpdate()->first();

            self::expired(Invoice::query()->where('user_id', $id))->lockForUpdate()->get()->each(Invoices::void(...));
            if (! self::isOn() || $plan === null) {
                return;
            }
            $invoice = null;
            if (self::unbilled()->whereKey($plan->id)->lockForUpdate()->exists()) {
                if (Invoices::areMany($id)) {
                    return; // They keep changing what comes next. In an hour it is there.
                }
                $last = Invoice::query()->where('user_id', $id)->latest('id')->lockForUpdate()->first()?->customer;
                $invoice = Invoices::issue($id, $plan->next_product_id ?? $plan->product_id, $plan->next_interval ?? $plan->interval, array_diff_key($last ?? [], ['email' => 1]), renews: $plan);
                Transfers::isOn() && Transfers::begin($invoice);
            } elseif (self::unreminded()->whereKey($plan->id)->lockForUpdate()->exists()) {
                $invoice = Invoice::query()->where('user_id', $id)->where('status', InvoiceStatus::Open)->latest('id')->lockForUpdate()->firstOrFail();
                $invoice->forceFill(['reminded' => self::stage($plan)])->save();
            }
            // Noted before it is sent: rather none than two.
            $invoice === null || DB::afterCommit(fn () => rescue(fn () => Notification::send($person, new InvoiceMail($invoice))));
        }, 3);
    }

    /** Whether there is a way to pay. Without one nobody gets an invoice by themselves, or a mail about it. */
    private static function isOn(): bool
    {
        return OwnInvoices::canPay();
    }

    /**
     * Those that are too old to pay. Not while a person looks at a payment, or before saas:on has moved the day.
     *
     * @param  Builder<Invoice>  $invoices
     * @return Builder<Invoice>
     */
    private static function expired(Builder $invoices): Builder
    {
        return $invoices->where('status', InvoiceStatus::Open)->where('due_at', '<', Calendar::later(now(), -self::KEPT)->utc())->whereNull('paused_at')->whereNotIn('id', Payment::query()->waiting()->select('invoice_id'));
    }

    /**
     * The plans whose next period costs something, begins soon or should have
     * begun, and has no invoice. One for another plan that they made
     * themselves comes first, for as long as they have to pay it.
     *
     * @return Builder<Subscription>
     */
    private static function unbilled(): Builder
    {
        $next = Subscription::nextFor(true);
        Transfers::isOn() || $next->where('saas_products.currency', Midtrans::CURRENCY); // Nobody could pay another.

        return self::toPay()
            ->where(fn (Builder $any) => $any->where('status', SubscriptionStatus::Grace)->orWhere('ends_at', '<=', self::within(app(PlanSettings::class)->renewalDays)))
            ->whereExists($next)
            ->whereNotExists(self::open()->where(fn (Builder $kept) => $kept->where('renews', true)->orWhere('due_at', '>=', now('UTC')))->toBase());
    }

    /**
     * The plans with an open invoice, of which the next mail is due.
     *
     * @return Builder<Subscription>
     */
    private static function unreminded(): Builder
    {
        $before = fn (int $mail): Query => self::open()->where('reminded', '<', $mail)->toBase();

        return self::toPay()->where(fn (Builder $any) => $any
            ->where(fn (Builder $ends) => $ends->where('status', '!=', SubscriptionStatus::Grace)->where('ends_at', '<=', self::within(app(PlanSettings::class)->reminderDays))->whereExists($before(self::ENDS)))
            ->orWhere(fn (Builder $grace) => $grace->where('status', SubscriptionStatus::Grace)->whereExists($before(self::GRACE)))
            ->orWhere(fn (Builder $last) => $last->where('status', SubscriptionStatus::Grace)->where('grace_ends_at', '<=', self::within(1))->whereExists($before(self::LAST_DAY))));
    }

    /**
     * Those that go on when somebody pays: they run, have an end, and nobody
     * cancelled or paid already, or sent a proof that a person looks at.
     *
     * @return Builder<Subscription>
     */
    private static function toPay(): Builder
    {
        return Subscription::query()->running()->whereNotNull('ends_at')->whereNull('cancelled_at')->whereNull('next_invoice_id')->whereNull('paused_at')
            ->whereNotExists(self::open()->whereIn('id', Payment::query()->waiting()->select('invoice_id'))->toBase());
    }

    /** @return Builder<Invoice> of the person of a subscription */
    private static function open(): Builder
    {
        return Invoice::query()->whereColumn('saas_invoices.user_id', 'saas_subscriptions.user_id')->where('saas_invoices.status', InvoiceStatus::Open);
    }

    /** The end of the day so many days from now. */
    private static function within(int $days): CarbonImmutable
    {
        return Calendar::endOf(Calendar::day(Calendar::later(now(), $days)))->utc();
    }
}
