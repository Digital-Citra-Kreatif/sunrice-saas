<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Users\Impersonation;
use Sunrice\Saas\Calendar;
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
use Sunrice\Saas\Staff\ChangeLog;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Access;

/**
 * What somebody sees of their own plan, and may do with it. It is about the
 * person who is signed in and nobody else: no address and no form has a
 * customer or a workspace in it.
 *
 * What costs something is not to be had here. options() is the only place
 * that says what is, for the page and for what is sent to it.
 *
 * @internal
 */
final class OwnPlan
{
    public const ACTIONS = ['trial', 'start', 'next', 'cancel', 'keep'];

    public function __construct(private readonly ChangeLog $log, private readonly Impersonation $impersonation) {}

    /** With plans off there is no page, and nothing to do. */
    public static function isOpen(): bool
    {
        return app(PlanSettings::class)->plans;
    }

    /** @return array<string, mixed> */
    public function page(?Authenticatable $user): array
    {
        $id = Access::id($user);
        $allowance = new Allowance($id);
        $plan = self::of($id);
        $runs = $plan !== null && $plan->status !== SubscriptionStatus::Ended;
        $grace = $allowance->graceDays();
        $day = fn (?CarbonImmutable $moment): ?string => $moment === null ? null : Calendar::day($moment);
        $next = $plan?->next_product_id === null ? null : Product::query()->find($plan->next_product_id);

        return [
            'version' => Subscription::version($plan),
            'plan' => ! $runs ? null : [
                'product' => $plan->product_id, 'name' => Product::query()->find($plan->product_id)?->name, 'interval' => $plan->interval->value, 'status' => $plan->status->value,
                'end' => $day($plan->ends_at), 'graceEnd' => $day($plan->grace_ends_at), 'over' => $plan->isOver(),
                'then' => $plan->then($grace), 'cancelled' => $plan->cancelled_at !== null, 'graceDays' => $grace,
                'next' => $next === null ? null : ['name' => $next->name, 'free' => $next->price($plan->next_interval ?? $plan->interval) === 0],
            ],
            'has' => self::said($allowance->with($runs ? $plan->includes : [])),
            // What they would lose at that end as things are now, so that they can do something about it.
            'lost' => $runs && in_array($plan->then($grace), ['next', 'grace', 'end'], true) ? self::lost($id, $next !== null && $plan->cancelled_at === null ? $next->includes : []) : [],
            'products' => array_map(fn (Product $product): array => [
                'id' => $product->id, 'name' => $product->name, 'description' => $product->description, 'currency' => $product->currency, 'trialDays' => $product->trial_days,
                'prices' => array_map(fn (Interval $interval): array => ['interval' => $interval->value, 'price' => $product->price($interval)], self::sold($product)),
                'includes' => self::said($allowance->with($product->includes)),
                'options' => array_map(fn (array $option): array => ['what' => $option[0], 'interval' => $option[1]->value], self::options($plan, $product)),
            ], array_values(Product::query()->where('active', true)->orderBy('sort')->orderBy('id')->get()->filter(fn (Product $product): bool => self::sold($product) !== [])->all())),
            'may' => ['cancel' => self::mayCancel($plan), 'keep' => self::mayKeep($plan)],
            'labels' => array_combine(Allowance::keys(), array_map(Words::key(...), Allowance::keys())),
            'features' => array_keys(Saas::features()),
            'contact' => self::contact(),
            'impersonating' => $this->impersonation->active(),
        ];
    }

    /**
     * Does one of these, if it is still what they saw.
     *
     * @param  value-of<self::ACTIONS>  $what
     * @param  array<mixed>  $input  version, and with a plan: product, interval, confirmed
     */
    public function change(?Authenticatable $user, string $what, array $input): void
    {
        // Staff who use the panel as somebody else change nothing in their name: that has a permission, a reason and a line in the log.
        if ($this->impersonation->active()) {
            throw ValidationException::withMessages(['to' => __('You are using the panel as someone else. Change a plan on the page of the customer.')]);
        }

        DB::transaction(function () use ($user, $what, $input): void {
            $person = Access::person($user)?->lockForUpdate()->first();
            abort_if($person === null, 404);
            $id = $person->getKey();
            $now = self::of($id);
            if (($input['version'] ?? null) !== Subscription::version($now)) {
                throw ValidationException::withMessages(['confirmed' => __('This has changed meanwhile. Look at it again, then save.')]);
            }
            [, $change] = self::wanted($id, $now, $what, $input);
            $had = self::features(new Allowance($id));
            $change(function (Subscription $was, Subscription $plan) use ($person, $id, $what, $input, $had): void {
                if (in_array($what, ['trial', 'start'], true)) {
                    // Staff can have changed it since we looked. Now it is locked, last as always, and nobody can.
                    $product = Product::query()->lockForUpdate()->findOrFail($plan->product_id);
                    in_array([$what, $plan->interval], self::options($was->exists ? $was : null, $product), true) || self::refuse();
                    // The others begin when this period ends, and what is in use by then nobody knows now.
                    Excess::confirm(Excess::of($id) + array_fill_keys(array_diff($had, self::features(new Allowance($id))), 1), $input);
                }
                $this->log->record('changed the plan of', 'customer', $id, Words::person($person)['name'], 'By the customer.', ChangeLog::changes(ChangeLog::plan($was), ChangeLog::plan($plan)));
            });
        }, 3);
    }

    /**
     * What they would not have in use any more, with what they have now.
     *
     * @param  value-of<self::ACTIONS>  $what
     * @param  array<mixed>  $input
     * @return array<string, int> how many, by key; a feature is 1
     */
    public function impact(?Authenticatable $user, string $what, array $input): array
    {
        $id = Access::id($user);
        [$includes] = self::wanted($id, self::of($id), $what, $input);

        return self::lost($id, $includes);
    }

    /**
     * What they can do with this product. What has a price can only be tried
     * once, or be chosen for the next period when it is less than what they
     * have: that period is paid like any other, and until then gives no more.
     *
     * @return list<array{'trial'|'start'|'next', Interval}>
     */
    private static function options(?Subscription $plan, Product $product): array
    {
        // Between its end and the next run of saas:tick it isn't known what follows.
        if (! $product->active || $plan?->isOver() === true) {
            return [];
        }
        $status = $plan->status ?? SubscriptionStatus::Ended;
        $hasPeriod = $plan?->ends_at !== null && in_array($status, [SubscriptionStatus::Active, SubscriptionStatus::Trialing], true);
        // Not in place of days that were paid, also when something free comes after them.
        $hasFree = $hasPeriod && $status === SubscriptionStatus::Active && $plan->goesOnForFree() && Product::query()->find($plan->product_id)?->price($plan->interval) === 0;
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
            $isNext = $plan !== null && $plan->next_product_id === $product->id && $plan->next_interval === $interval;
            if ($hasPeriod && ! $isNow && ! $isNext && ($isFree || ($status === SubscriptionStatus::Active && self::isLess($product, $plan)))) {
                $options[] = ['next', $interval];
            }
        }

        return $options;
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
            && ($plan->cancelled_at !== null || $plan->next_product_id !== null) && ! $plan->isOver();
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

        /** @var array{product: int, interval: string} $wanted */
        $wanted = Validator::validate($input, ['product' => ['required', 'integer:strict'], 'interval' => ['required', 'string']], [], ['product' => __('plan'), 'interval' => __('period')]);
        $product = Product::query()->find($wanted['product']);
        $interval = Interval::tryFrom($wanted['interval']);
        if ($product === null || $interval === null || ! in_array([$what, $interval], self::options($now, $product), true)) {
            self::refuse();
        }

        return [$product->includes, fn (Closure $changed) => match ($what) {
            'trial' => Subscriptions::trial($id, $product, $interval, $changed),
            'start' => Subscriptions::start($id, $product, $interval, changed: $changed),
            default => Subscriptions::next($id, $product, $interval, changed: $changed),
        }];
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

        return Excess::of($id, instead: $then) + array_fill_keys($features, 1);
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
     * @return list<array{label: string, feature: bool, value: int|null}>
     */
    private static function said(array $may): array
    {
        $may = array_diff_key($may, array_flip(app(AccessSettings::class)->disabledFeatures));

        return array_map(fn (string $key): array => ['label' => Words::key($key), 'feature' => isset(Saas::features()[$key]), 'value' => $may[$key]], array_keys($may));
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

    private static function of(mixed $id): ?Subscription
    {
        return Subscription::query()->where('user_id', $id)->first();
    }
}
