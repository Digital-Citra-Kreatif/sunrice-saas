<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use LogicException;
use Sunrice\Admin\Users\Impersonation;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Credit;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceDetails;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\Tax;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Excess;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Staff\ChangeLog;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Support\Form;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Scope;

/**
 * What somebody sees of their own plan, and may do with it. It is about the
 * person who is signed in and nobody else: no address and no form has a
 * customer or a workspace in it.
 *
 * What costs something begins with an invoice, and is theirs once it is paid.
 * options() is the only place that says what is to be had, for the page and
 * for what is sent to it.
 *
 * @internal
 */
final class OwnPlan
{
    public const ACTIONS = ['trial', 'start', 'buy', 'next', 'cancel', 'keep'];

    public function __construct(private readonly ChangeLog $log, private readonly Impersonation $impersonation) {}

    /** With plans off there is no page, and nothing to do. Nor inside Saas::only(): a plan is no part of a workspace. */
    public static function isOpen(): bool
    {
        return app(PlanSettings::class)->plans && ! Scope::isOn();
    }

    /** Where somebody with a full limit finds a larger plan, or null while there is no such page or nothing on it. */
    public static function shop(): ?string
    {
        $route = 'sunrice.'.CustomerPanelProvider::ID.'.plan.show';

        return self::isOpen() && Route::has($route) && self::products() !== [] ? route($route, absolute: false) : null;
    }

    /**
     * The plan of who has it only for a few days more, as the page says it.
     *
     * @return array<string, mixed>|null
     */
    public static function ending(?Authenticatable $user): ?array
    {
        $id = Access::id($user);
        $plan = self::isOpen() ? Subscription::of($id) : null;

        return $plan?->status === SubscriptionStatus::Grace ? self::mine($plan, (new Allowance($id))->graceDays()) : null;
    }

    /** @return array<string, mixed> */
    private static function mine(Subscription $plan, int $grace): array
    {
        $day = fn (?CarbonImmutable $moment): ?string => $moment === null ? null : Calendar::day($moment);
        $next = $plan->next_product_id === null ? null : Product::query()->find($plan->next_product_id);

        return [
            'product' => $plan->product_id, 'name' => Product::query()->find($plan->product_id)?->name, 'interval' => $plan->interval->value, 'status' => $plan->status->value,
            'end' => $day($plan->ends_at), 'graceEnd' => $day($plan->grace_ends_at), 'over' => $plan->isOver(), 'held' => $plan->isHeldByProof(),
            'then' => $plan->then($grace), 'paidUntil' => $day($plan->nextEnd()), 'cancelled' => $plan->cancelled_at !== null, 'graceDays' => $grace,
            'next' => $next === null ? null : ['name' => $next->name, 'free' => $next->price($plan->next_interval ?? $plan->interval) === 0],
        ];
    }

    /** @return array<string, mixed> */
    public function page(?Authenticatable $user): array
    {
        $id = Access::id($user);
        $allowance = new Allowance($id);
        $plan = Subscription::of($id);
        $runs = $plan !== null && $plan->status !== SubscriptionStatus::Ended;
        $grace = $allowance->graceDays();
        $sells = self::sells($id);
        $next = $plan?->next_product_id === null ? null : Product::query()->find($plan->next_product_id);
        $current = $plan === null ? null : Product::query()->find($plan->product_id);
        $products = self::products();
        // It is the same for every plan in one currency.
        $credits = $sells ? array_map(fn (Product $product): int => self::credit($plan, $product), array_column($products, null, 'currency')) : [];
        $offers = array_map(function (Product $product) use ($plan, $allowance, $credits): array {
            $credit = $credits[$product->currency] ?? null;
            $options = self::options($plan, $product, $credit);

            return [
                'id' => $product->id, 'name' => $product->name, 'description' => $product->description, 'currency' => $product->currency, 'trialDays' => $product->trial_days,
                'prices' => array_map(fn (Interval $interval): array => [
                    'interval' => $interval->value, 'price' => $product->price($interval), 'shorter' => $plan?->owes($interval) ?? 0,
                    ...self::cost($product, $interval, in_array(['buy', $interval], $options, true) ? (int) $credit : 0),
                ], self::sold($product)),
                'includes' => self::said($allowance->with($product->includes)),
                'options' => array_map(fn (array $option): array => ['what' => $option[0], 'interval' => $option[1]->value], $options),
            ];
        }, $products);

        return [
            'version' => Subscription::version($plan),
            'plan' => $runs ? self::mine($plan, $grace) : null,
            // Whether an invoice for the next period comes by itself.
            'renews' => OwnInvoices::canPay(($next ?? $current)?->currency),
            'has' => self::said($allowance->with($runs ? $plan->includes : [])),
            // What they would lose at that end as things are now, so that they can do something about it.
            'lost' => $runs && in_array($plan->then($grace), ['next', 'grace', 'end'], true) ? self::lost($id, $next !== null && $plan->cancelled_at === null ? $next->includes : []) : [],
            'products' => $offers,
            'may' => ['cancel' => self::mayCancel($plan), 'keep' => self::mayKeep($plan), 'details' => self::hasDetails($user, $plan)],
            'labels' => array_combine(Allowance::keys(), array_map(Words::key(...), Allowance::keys())),
            'features' => array_keys(Saas::features()),
            'amounts' => array_keys(Saas::amounts()),
            'invoice' => OwnInvoices::due($user),
            // Whom an invoice is made out to: as they said, else as the last time, else as the account.
            'billTo' => $sells || self::hasDetails($user, $plan) ? self::billTo($user) : null,
            'contact' => self::contact(),
            'impersonating' => $this->impersonation->active(),
        ];
    }

    /**
     * Does one of these, if it is still what they saw.
     *
     * @param  value-of<self::ACTIONS>  $what
     * @param  array<mixed>  $input  version, and with a plan: product, interval, confirmed, and to buy one: name, address, taxNumber
     * @return Invoice|null what they have to pay first
     */
    public function change(?Authenticatable $user, string $what, array $input): ?Invoice
    {
        $this->refuseStaff();

        // Each can make an invoice, now or with the next saas:tick. Whoever wants to stop always can.
        if (in_array($what, ['buy', 'next', 'cancel', 'keep'], true) && ! Invoices::count(Access::id($user)) && $what !== 'cancel') {
            throw ValidationException::withMessages(['to' => __('You made many changes just now. Try again in an hour.')]);
        }

        $customer = $what === 'buy' ? self::customer($input) : null;

        return DB::transaction(function () use ($user, $what, $input, $customer): ?Invoice {
            $person = Access::person($user)?->lockForUpdate()->first();
            abort_if($person === null, 404);
            $id = $person->getKey();
            $now = Subscription::of($id);
            if (($input['version'] ?? null) !== Subscription::version($now)) {
                throw ValidationException::withMessages(['confirmed' => __('This has changed meanwhile. Look at it again, then save.')]);
            }
            [, $change] = self::wanted($id, $now, $what, $input);
            if ($customer !== null) {
                return self::invoice($person, $now, $input, $customer);
            }
            $before = new Allowance($id);
            [$had, $amounts] = [self::features($before), $before->amounts()];
            $change(function (Subscription $was, Subscription $plan) use ($person, $id, $what, $input, $had, $amounts): void {
                if (in_array($what, ['trial', 'start'], true)) {
                    // Staff can have changed it since we looked. Now it is locked, last as always, and nobody can.
                    $product = Product::query()->lockForUpdate()->findOrFail($plan->product_id);
                    in_array([$what, $plan->interval], self::options($was->exists ? $was : null, $product, null), true) || self::refuse();
                    // The others begin when this period ends, and what is in use by then nobody knows now.
                    $now = new Allowance($id);
                    Excess::confirm(Excess::of($id) + Allowance::less($amounts, $now->amounts()) + array_fill_keys(array_diff($had, self::features($now)), 1), $input);
                }
                $this->log->record('changed the plan of', 'customer', $id, Words::person($person)['name'], 'By the customer.', ChangeLog::changes(ChangeLog::plan($was), ChangeLog::plan($plan)));
            });

            return null;
        }, 3);
    }

    /**
     * Only an invoice: what they have changes when it is paid.
     *
     * @param  array<mixed>  $input
     * @param  array{name: string, address: string, tax_number: string}  $customer
     */
    private static function invoice(Model $person, ?Subscription $now, array $input, array $customer): Invoice
    {
        [$product, $interval] = self::chosen($input);
        $id = $person->getKey();
        // The owner is locked. A retry must never void the invoice it just made.
        $open = Invoice::query()->where('user_id', $id)->where('status', InvoiceStatus::Open)->first();
        if ($open !== null && ! $open->renews && $open->product_id === $product->id && $open->interval === $interval
            && $open->customer['name'] === ($customer['name'] === '' ? Words::person($person)['name'] : $customer['name'])
            && $open->customer['address'] === $customer['address'] && $open->customer['tax_number'] === $customer['tax_number']
            && ($input['replace'] ?? null) !== $open->number) {
            return $open;
        }
        if (array_key_exists('replace', $input) && $input['replace'] !== $open?->number) {
            self::refuse();
        }
        $invoice = Invoices::issue($id, $product->id, $interval, $customer);
        // Staff can have changed it since we looked. Now it is locked, and nobody can.
        in_array(['buy', $interval], self::options($now, $product->refresh(), self::credit($now, $product)), true) || self::refuse();
        Transfers::isOn() && Transfers::begin($invoice);
        InvoiceDetails::save($id, $customer);

        return $invoice;
    }

    /**
     * Whom their next invoices are made out to. One that was issued stays as it is.
     *
     * @param  array<mixed>  $input  name, address, taxNumber
     */
    public function saveDetails(?Authenticatable $user, array $input): void
    {
        $this->refuseStaff();
        $details = self::customer($input);

        DB::transaction(function () use ($user, $details): void {
            $person = Access::person($user)?->lockForUpdate()->first();
            abort_if($person === null, 404);
            self::hasDetails($user, Subscription::of($person->getKey())) || self::refuse();
            InvoiceDetails::save($person->getKey(), $details);
        }, 3);
    }

    /** Whether they can change that here: with a plan, or an invoice. Who has neither says it when they buy. */
    private static function hasDetails(?Authenticatable $user, ?Subscription $plan): bool
    {
        return OwnInvoices::canPay() && Readiness::hasInvoiceDetails() && ($plan !== null || OwnInvoices::of($user)->exists());
    }

    /** Staff who use the panel as somebody else change nothing in their name: that has a permission, a reason and a line in the log. */
    private function refuseStaff(): void
    {
        if ($this->impersonation->active()) {
            throw ValidationException::withMessages(['to' => __('You are using the panel as someone else. Change a plan on the page of the customer.')]);
        }
    }

    /**
     * Whom the invoice is made out to, when that isn't the name of the account.
     *
     * @param  array<mixed>  $input
     * @return array{name: string, address: string, tax_number: string}
     */
    private static function customer(array $input): array
    {
        /** @var array{name?: string|null, address?: string|null, taxNumber?: string|null} $valid */
        $valid = Form::validate($input, ['name' => ['nullable', 'string', 'max:100'], 'address' => ['nullable', 'string', 'max:500'], 'taxNumber' => ['nullable', 'string', 'max:50']], [], ['name' => __('name'), 'address' => __('address'), 'taxNumber' => __('tax number')]);

        return ['name' => trim($valid['name'] ?? ''), 'address' => trim($valid['address'] ?? ''), 'tax_number' => trim($valid['taxNumber'] ?? '')];
    }

    /** @return array{name: string, address: string, taxNumber: string} */
    private static function billTo(?Authenticatable $user): array
    {
        $said = InvoiceDetails::of(Access::id($user));

        return ['name' => ($said['name'] ?? '') ?: ($user instanceof Model ? Words::person($user)['name'] : ''), 'address' => $said['address'] ?? '', 'taxNumber' => $said['tax_number'] ?? ''];
    }

    /** Whether this person can buy something now. Not while somebody looks at their last payment. */
    private static function sells(mixed $id): bool
    {
        return OwnInvoices::canPay() && Payment::query()->holding($id ?? 0)->doesntExist();
    }

    /**
     * What they would not have in use any more, with what they have now.
     *
     * @param  value-of<self::ACTIONS>  $what
     * @param  array<mixed>  $input
     * @return array<string, int> how many, by key; a feature is 1, and of an amount how much less they have a month
     */
    public function impact(?Authenticatable $user, string $what, array $input): array
    {
        $id = Access::id($user);
        [$includes] = self::wanted($id, Subscription::of($id), $what, $input);

        return self::lost($id, $includes);
    }

    /**
     * What they can do with this product. What has a price can be tried once,
     * or be chosen for the next period when it is less than what they have:
     * that period is paid like any other, and until then gives no more. Who
     * has nothing that was paid and still runs can buy any. Who has can buy
     * more, or a year instead of a month, and gets the days that are left off
     * the price: never one that would then cost nothing.
     *
     * @param  int|null  $credit  what comes off its price, or null when there is no way to pay
     * @return list<array{'trial'|'start'|'buy'|'next', Interval}>
     */
    private static function options(?Subscription $plan, Product $product, ?int $credit): array
    {
        // Between its end and the next run of saas:tick it isn't known what follows.
        if (! $product->active || $plan?->isOver() === true) {
            return [];
        }
        $status = $plan->status ?? SubscriptionStatus::Ended;
        $hasPeriod = $plan?->ends_at !== null && in_array($status, [SubscriptionStatus::Active, SubscriptionStatus::Trialing], true);
        // Not in place of days that were paid, also when something free comes after them.
        $costNothing = $hasPeriod && $status === SubscriptionStatus::Active && $plan->invoice_id === null && Product::query()->find($plan->product_id)?->price($plan->interval) === 0;
        $hasFree = $costNothing && $plan->goesOnForFree();
        $isPaid = $status === SubscriptionStatus::Active && ! $costNothing;
        // What comes after this period is settled once it is paid, or somebody looks at that.
        $mayChoose = $hasPeriod && $plan->next_invoice_id === null && ($credit !== null || ! $plan->isInReview()); // Who can buy has nothing in review.
        $mayTry = $product->trial_days > 0 && app(PlanSettings::class)->trials && $plan?->trialed_at === null
            && ($status === SubscriptionStatus::Ended || $hasFree);

        $options = [];
        foreach (self::sold($product) as $interval) {
            $isFree = $product->price($interval) === 0;
            if ($mayTry && ! $isFree) {
                $options[] = ['trial', $interval];
                $mayTry = false; // The period it would be followed by is chosen when it is paid.
            }
            if ($isFree && in_array($status, [SubscriptionStatus::Ended, SubscriptionStatus::Grace], true)) {
                $options[] = ['start', $interval];
            }
            $isNow = $plan !== null && $plan->product_id === $product->id && $plan->interval === $interval;
            $isMore = $plan !== null && $plan->product_id === $product->id ? $interval === Interval::Year && ! $isNow : $plan !== null && Allowance::isMore($product->includes, $plan->includes);
            if ($credit !== null && ! $isFree && OwnInvoices::canPay($product->currency) && (! $isPaid || ($hasPeriod && $isMore)) && $credit < $product->price($interval)) {
                $options[] = ['buy', $interval];
            }
            $isNext = $plan !== null && $plan->next_product_id === $product->id && $plan->next_interval === $interval;
            $isLess = $plan !== null && (self::isLess($product, $plan) || ($plan->product_id === $product->id && $interval === Interval::Month));
            if ($mayChoose && ! $isNow && ! $isNext && ($isFree || ($status === SubscriptionStatus::Active && $isLess && (! BillingSettings::isOn() || OwnInvoices::canPay($product->currency))))) {
                $options[] = ['next', $interval];
            }
        }

        return $options;
    }

    /** For days that were paid and would not be used. */
    private static function credit(?Subscription $plan, Product $product): int
    {
        $settings = app(BillingSettings::class);

        return Credit::sum(Credit::of($plan, $product->currency, $settings->taxRate, $settings->taxIncluded));
    }

    /** @return array{credit: int, total: int} what comes off the price, and what there is to pay with the tax */
    private static function cost(Product $product, Interval $interval, int $credit): array
    {
        $settings = app(BillingSettings::class);

        return ['credit' => $credit, 'total' => Tax::of((int) $product->price($interval) - $credit, $settings->taxRate, $settings->taxIncluded)->total];
    }

    /** Less of something, and of nothing more. */
    private static function isLess(Product $product, Subscription $plan): bool
    {
        return Allowance::isMore($plan->includes, $product->includes) && ! Allowance::isMore($product->includes, $plan->includes);
    }

    /** A trial ends by itself, and what has no end only staff can end. */
    private static function mayCancel(?Subscription $plan): bool
    {
        return $plan?->status === SubscriptionStatus::Active && $plan->ends_at !== null && $plan->cancelled_at === null && ! $plan->isOver();
    }

    /** Undo what they chose for after this period. */
    private static function mayKeep(?Subscription $plan): bool
    {
        return $plan !== null && in_array($plan->status, [SubscriptionStatus::Active, SubscriptionStatus::Trialing], true)
            && ($plan->cancelled_at !== null || ($plan->next_product_id !== null && ! $plan->isInReview())) && ! $plan->isOver();
    }

    /**
     * What they would have, and what makes the change.
     *
     * @param  array<mixed>  $input
     * @return array{array<string, int|null>, Closure(Closure(Subscription, Subscription): void): mixed}
     */
    private static function wanted(mixed $id, ?Subscription $now, string $what, array $input): array
    {
        if ($what === 'cancel') {
            self::mayCancel($now) || self::refuse();

            return [[], fn (Closure $changed) => Subscriptions::next($id, cancel: true, changed: $changed)];
        }
        if ($what === 'keep') {
            $now !== null && self::mayKeep($now) || self::refuse();

            return [$now->includes ?? [], fn (Closure $changed) => Subscriptions::next($id, changed: $changed)];
        }

        [$product, $interval] = self::chosen($input);
        in_array([$what, $interval], self::options($now, $product, $what === 'buy' && self::sells($id) ? self::credit($now, $product) : null), true) || self::refuse();

        return [$product->includes, fn (Closure $changed) => match ($what) {
            'trial' => Subscriptions::trial($id, $product, $interval, $changed),
            'start' => Subscriptions::start($id, $product, $interval, changed: $changed),
            'buy' => throw new LogicException('Nobody gets this before it is paid.'),
            default => Subscriptions::next($id, $product, $interval, changed: $changed),
        }];
    }

    /**
     * The plan and the period that were sent.
     *
     * @param  array<mixed>  $input
     * @return array{Product, Interval}
     */
    private static function chosen(array $input): array
    {
        /** @var array{product: int, interval: string} $wanted */
        $wanted = Form::validate($input, ['product' => ['required', 'integer:strict'], 'interval' => ['required', 'string']], [], ['product' => __('plan'), 'interval' => __('period')]);

        return [Product::query()->find($wanted['product']) ?? self::refuse(), Interval::tryFrom($wanted['interval']) ?? self::refuse()];
    }

    private static function refuse(): never
    {
        throw ValidationException::withMessages(['to' => __('This is not possible now. Load the page again.')]);
    }

    /**
     * @param  array<string, int|null>  $includes  of what they would have instead
     * @return array<string, int>
     */
    private static function lost(mixed $id, array $includes): array
    {
        $allowance = new Allowance($id);
        $then = $allowance->with($includes);
        $features = array_filter(self::features($allowance), fn (string $key): bool => $then[$key] !== 1);

        return Excess::of($id, instead: $then) + Allowance::less($allowance->amounts(), $then) + array_fill_keys($features, 1);
    }

    /** @return list<string> the keys of what is on for them */
    private static function features(Allowance $allowance): array
    {
        return array_values(array_filter(array_keys(Saas::features()), $allowance->allows(...)));
    }

    /**
     * For people. A feature that is off for everyone isn't mentioned.
     *
     * @param  array<string, int|null>  $may
     * @return list<array{label: string, feature: bool, value: int|null, monthly?: true}>
     */
    private static function said(array $may): array
    {
        $may = array_diff_key($may, array_flip(app(AccessSettings::class)->disabledFeatures));

        return array_map(Words::included(...), array_keys($may), $may);
    }

    /** @return list<Product> what is for sale */
    private static function products(): array
    {
        return array_values(Product::query()->where('active', true)->orderBy('sort')->orderBy('id')->get()->filter(fn (Product $product): bool => self::sold($product) !== [])->all());
    }

    /** @return list<Interval> with a price. A plan without one is only given by staff, and customers don't see it */
    private static function sold(Product $product): array
    {
        return array_values(array_filter(Interval::cases(), fn (Interval $interval): bool => $product->price($interval) !== null));
    }

    /** @return array{text: string, url: string|null}|null whom to ask for what needs payment, as the app says it */
    private static function contact(): ?array
    {
        $contact = config('sunrice-saas.contact');
        if (! is_string($contact) || trim($contact) === '') {
            return null;
        }

        return ['text' => $contact, 'url' => match (true) {
            preg_match('#^https?://#i', $contact) === 1 => $contact,
            filter_var($contact, FILTER_VALIDATE_EMAIL) !== false => "mailto:{$contact}",
            default => null,
        }];
    }
}
