<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Staff\Words;

/**
 * The only place that issues or voids an invoice. Who may ask for one, and
 * for which plan, is for the caller to check. Every amount comes from the
 * product and the settings, as they are at that moment.
 *
 * @internal
 */
final class Invoices
{
    /** Each has a number, and they stay for good. */
    private const PER_HOUR = 10;

    /**
     * For one period of this product. Another one that was open becomes void:
     * nobody has two to pay. Refused while a person looks at a payment of it.
     *
     * What they paid and will not use comes off, unless it is a renewal: then
     * they use all of it first. It always leaves something to pay.
     *
     * @param  mixed  $user  the key of a user
     * @param  array{name?: string, address?: string, tax_number?: string}  $customer  whom it is made out to, instead of the name of the account
     * @param  Subscription|null  $renews  the plan it is the next period of
     */
    public static function issue(mixed $user, int $product, Interval $interval, array $customer = [], ?Subscription $renews = null): Invoice
    {
        return DB::transaction(function () use ($user, $product, $interval, $customer, $renews): Invoice {
            $person = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($user)->lockForUpdate()->firstOrFail();
            $settings = app(BillingSettings::class);
            $sold = Product::taken($product);
            $plan = $renews ?? Subscription::query()->where('user_id', $person->getKey())->lockForUpdate()->first()?->resume();
            $invoice = self::draft($sold, $interval, $plan, $renews !== null);
            ['name' => $name, 'email' => $email] = Words::person($person);
            $now = now()->toImmutable();
            $number = InvoiceNumber::take($settings);
            // Only now: this can lock the place where the next person's invoice goes, and they wait for the number already.
            foreach (Invoice::query()->where('user_id', $person->getKey())->where('status', InvoiceStatus::Open)->lockForUpdate()->get() as $open) {
                self::void($open) || throw ValidationException::withMessages(['to' => __('We are still looking at your payment of :number. You can choose another plan after that.', ['number' => $open->number])]);
            }
            $due = Calendar::endOf(Calendar::day(Calendar::later($now, $settings->daysToPay)));

            $invoice->forceFill([
                'number' => $number, 'user_id' => $person->getKey(), 'status' => InvoiceStatus::Open, 'reminded' => Renewals::stage($plan),
                'customer' => ['name' => $name, 'email' => $email, 'address' => '', 'tax_number' => '', ...array_filter($customer, fn (string $said): bool => $said !== '')],
                'seller' => ['name' => $settings->sellerName, 'email' => $settings->sellerEmail, 'address' => $settings->sellerAddress, 'tax_number' => $settings->sellerTaxNumber],
                // Nobody is late for a period that hasn't begun.
                'issued_at' => $now, 'due_at' => $renews?->ends_at === null ? $due : $due->max($renews->ends_at),
            ]);
            $invoice->save();

            return $invoice;
        }, 3);
    }

    /**
     * What one would say now: for what, and every amount. Not saved, and
     * without a number or a customer.
     *
     * @param  Subscription|null  $plan  what they have now
     * @param  bool  $renews  whether it is for the period after that
     */
    public static function draft(Product $sold, Interval $interval, ?Subscription $plan, bool $renews): Invoice
    {
        $settings = app(BillingSettings::class);
        $price = $sold->price($interval);
        $credits = $renews ? [] : Credit::of($plan, $sold->currency, $settings->taxRate, $settings->taxIncluded);
        $credit = Credit::sum($credits);
        if (! BillingSettings::isOn() || $price === null || $price - $credit < 1) {
            throw ValidationException::withMessages(['to' => __('This is not possible now. Load the page again.')]);
        }
        $sums = Tax::of($price - $credit, $settings->taxRate, $settings->taxIncluded);

        return (new Invoice)->forceFill([
            'product_id' => $sold->id, 'interval' => $interval, 'product' => ['name' => $sold->name, 'includes' => array_map(Allowance::whole(...), $sold->includes)],
            'lines' => [['name' => $sold->name, 'interval' => $interval->value, 'amount' => $price], ...array_map(fn (array $one): array => ['name' => $one['invoice']->number, 'interval' => 'credit', 'amount' => -$one['amount']], $credits)],
            'renews' => $renews, 'credit' => $credit,
            'currency' => $sold->currency, 'subtotal' => $sums->subtotal, 'tax_rate' => $settings->taxRate, 'tax_included' => $settings->taxIncluded, 'tax' => $sums->tax, 'total' => $sums->total,
        ]);
    }

    /**
     * Counts what makes an invoice, or lets saas:tick make one: each has a
     * number, and they stay for good.
     *
     * @return bool whether this is still within what one person can do in an hour
     */
    public static function count(mixed $user): bool
    {
        RateLimiter::hit(self::key($user), 3600);

        return ! self::areMany($user);
    }

    public static function areMany(mixed $user): bool
    {
        return RateLimiter::attempts(self::key($user)) > self::PER_HOUR;
    }

    private static function key(mixed $user): string
    {
        return 'saas-invoices:'.(is_scalar($user) ? $user : '');
    }

    /**
     * It keeps its number, and nobody has to pay it any more.
     *
     * @param  Invoice  $open  locked, with the person before it
     * @return bool not while a person looks at a payment of it
     */
    public static function void(Invoice $open): bool
    {
        $payments = Payment::query()->where('invoice_id', $open->id)->lockForUpdate()->get();
        if ($payments->contains(fn (Payment $payment): bool => $payment->waits())) {
            return false;
        }
        $payments->where('status', PaymentStatus::Pending)->each(fn (Payment $payment) => $payment->forceFill(['status' => PaymentStatus::Failed])->save());

        return $open->forceFill(['status' => InvoiceStatus::Void, 'voided_at' => now()])->save();
    }

    /** Whoever has one to pay has as many days for it as before the app was single tenant. With the person locked. */
    public static function resume(mixed $user): void
    {
        if (Readiness::hasInvoices()) {
            Invoice::query()->where('user_id', $user)->where('status', InvoiceStatus::Open)->whereNotNull('paused_at')->lockForUpdate()->get()
                ->each(fn (Invoice $open): bool => $open->forceFill(['due_at' => $open->due(), 'paused_at' => null])->save());
        }
    }

    /**
     * What comes after this period is something else now, or begins on another
     * day: the invoice for it is void, and the next saas:tick issues the
     * right one. Not when they sent a proof already.
     *
     * @param  bool  $all  also one for a plan they chose themselves: paying it would end what they have now without an end
     */
    public static function withdraw(mixed $user, bool $all = false): void
    {
        if (Readiness::hasInvoices()) {
            Invoice::query()->where('user_id', $user)->where('status', InvoiceStatus::Open)->when(! $all, fn (Builder $open) => $open->where('renews', true))->lockForUpdate()->get()->each(self::void(...));
        }
    }

    /** The one they still have to pay that starts a plan in place of what they have. */
    public static function purchase(mixed $user): ?Invoice
    {
        return Readiness::hasInvoices() ? Invoice::query()->where('user_id', $user)->where('status', InvoiceStatus::Open)->where('renews', false)->latest('id')->first() : null;
    }
}
