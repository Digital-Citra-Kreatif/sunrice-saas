<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use stdClass;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * What one person may have, and has, as the database has it now: the answer
 * of Saas::for($owner). In single tenant there are no limits.
 *
 * @api
 */
final readonly class Allowance
{
    /** @internal in place of a number that there isn't: the highest that a browser can hold */
    public const int UNLIMITED = 2 ** 53 - 1;

    /**
     * @internal use Saas::for()
     *
     * @param  mixed  $owner  the key of a user. Nobody (null) has nothing
     * @param  bool  $locked  for a write that holds the lock on the owner's row: reads past the
     *                        snapshot of a transaction that began earlier, and locks what it counts
     */
    public function __construct(private mixed $owner, private bool $locked = false) {}

    /** How many "workspaces" or of an entity type they may have, or how much of an amount each month. Null is unlimited. */
    public function limit(string $key): ?int
    {
        return Saas::multiTenant() ? $this->limitOnceOn($key) : null;
    }

    /** @internal their limit in multi-tenant, also while it is off */
    public function limitOnceOn(string $key): ?int
    {
        if ($this->owner === null || ($key !== 'workspaces' && ! isset(Saas::entities()[$key]) && ! isset(Saas::amounts()[$key]))) {
            return 0;
        }

        return $this->value($key);
    }

    /** @internal what they may have when staff decided nothing for them: by their plan, else as everyone */
    public function withoutOverride(string $key): ?int
    {
        return self::planned($this->plan()->includes ?? [], $key);
    }

    /** The plan they have now. */
    private function plan(): ?Subscription
    {
        return ! Readiness::hasPlans() ? null : Subscription::query()->running()->where('user_id', $this->owner)
            ->when($this->locked, fn (Builder $query) => $query->lockForUpdate())->first();
    }

    /**
     * @internal their limits and features if this were in their plan
     *
     * @param  array<string, int|null>  $includes
     * @return array<string, int|null> by key; a feature is 0 or 1
     */
    public function with(array $includes): array
    {
        $own = $this->overrides()->pluck('value', 'key');
        $may = [];
        foreach (self::keys() as $key) {
            $may[$key] = $own->has($key) ? self::whole($own[$key]) : self::planned($includes, $key);
        }

        return $may;
    }

    /**
     * @internal whether a plan with this gives more of anything than one with that
     *
     * @param  array<string, int|null>  $includes
     * @param  array<string, int|null>  $than
     */
    public static function isMore(array $includes, array $than): bool
    {
        return array_any(self::keys(), fn (string $key): bool => (self::planned($includes, $key) ?? PHP_INT_MAX) > (self::planned($than, $key) ?? PHP_INT_MAX));
    }

    /**
     * @internal
     *
     * @return list<string> all that a plan can say something about
     */
    public static function keys(): array
    {
        return [...self::limits(), ...array_keys(Saas::features())];
    }

    /**
     * @internal
     *
     * @return list<string> what is a number or unlimited
     */
    public static function limits(): array
    {
        return ['workspaces', ...array_keys(Saas::entities()), ...array_keys(Saas::amounts())];
    }

    /**
     * @internal
     *
     * @return array<string, int|null> what they have of each amount a month
     */
    public function amounts(): array
    {
        $has = [];
        foreach (array_keys(Saas::amounts()) as $key) {
            $has[$key] = $this->limitOnceOn($key);
        }

        return $has;
    }

    /**
     * @internal how much less of each amount a month somebody has after a change
     *
     * @param  array<string, int|null>  $now
     * @param  array<string, int|null>  $then  what isn't in it stays as it is
     * @return array<string, int> only what gets less; UNLIMITED for what was
     */
    public static function less(array $now, array $then): array
    {
        $less = [];
        foreach (array_intersect_key($then, $now) as $key => $limit) {
            $less[$key] = match (true) {
                $limit === null => 0,
                $now[$key] === null => self::UNLIMITED,
                default => max(0, $now[$key] - $limit),
            };
        }

        return array_filter($less);
    }

    /** @param  array<string, mixed>  $includes */
    private static function planned(array $includes, string $key): ?int
    {
        return array_key_exists($key, $includes) ? self::whole($includes[$key]) : self::free($key);
    }

    /** @internal what everyone may have without a plan: how many, or 0 and 1 for a feature */
    public static function free(string $key): ?int
    {
        $settings = app(AccessSettings::class);
        if (isset(Saas::features()[$key])) {
            return (int) in_array($key, $settings->freeFeatures, true);
        }

        return $settings->limit($key);
    }

    /** How many they have in all the workspaces they own: active or not, but not in the trash. Of an amount, how much they used this month. */
    public function used(string $key): int
    {
        if ($this->owner === null) {
            return 0;
        }
        if ($key !== 'workspaces' && ! isset(Saas::entities()[$key])) {
            return (Saas::amounts()[$key] ?? null)?->used($this->owner) ?? 0;
        }

        return $this->owned($key)->when($this->locked, fn (Builder $query) => $query->lockForUpdate())->count();
    }

    /** How many more they can add, or use this month. Null is unlimited. */
    public function remaining(string $key): ?int
    {
        $limit = $this->limit($key);
        if (Saas::multiTenant() && $this->isClosed($key)) {
            return 0;
        }

        return $limit === null ? null : max(0, $limit - $this->used($key));
    }

    public function allows(string $feature): bool
    {
        if (! Saas::multiTenant()) {
            return true;
        }
        if ($this->owner === null || ! isset(Saas::features()[$feature]) || in_array($feature, app(AccessSettings::class)->disabledFeatures, true)) {
            return false;
        }

        return $this->value($feature) === 1;
    }

    /**
     * What the plan is called that they have now, in a trial and in grace too.
     * Null without one, and in single tenant. It is about their money: show it
     * to them and to staff, and not to others in their workspaces.
     */
    public function planName(): ?string
    {
        $plan = Saas::multiTenant() ? $this->plan() : null;

        return $plan === null ? null : Product::query()->find($plan->product_id)?->name;
    }

    /** @internal how long they keep their plan after a period: what staff set for them, else what is for everyone */
    public function graceDays(): int
    {
        return self::whole($this->override('grace_days')->value ?? app(PlanSettings::class)->graceDays) ?? 0;
    }

    /**
     * @internal
     *
     * @return list<int> the ids of the workspaces they own
     */
    public function workspaces(): array
    {
        return array_values(Workspace::query()->where('owner_id', $this->owner)
            ->when($this->locked, fn (Builder $query) => $query->lockForUpdate())->get(['id'])->map(fn (Workspace $workspace): int => $workspace->id)->all());
    }

    /**
     * Why there is no room for one more, or null when there is.
     *
     * @internal
     *
     * @param  Authenticatable|null  $asker  who is told: only the owner hears numbers
     * @param  bool  $written  the one it is about has been written already
     */
    public function refusal(string $key, ?Authenticatable $asker, bool $written = false): ?string
    {
        $things = Str::lower(self::label($key));
        if ($this->isClosed($key)) {
            return __('No new :things can be added at the moment.', ['things' => $things]);
        }

        $limit = $this->limit($key);
        $used = $limit === null ? 0 : $this->used($key) - (int) $written;

        /** @var string|null $why */
        $why = match (true) {
            $limit === null || $used < $limit => null,
            $this->owner !== Access::id($asker) => __('This workspace cannot take more :things. Ask its owner.', ['things' => $things]),
            Scope::isOn() => __('There is no room for more :things.', ['things' => $things]), // They count what is outside it too.
            default => __('There is no room for more. :things: :used of :limit.', ['things' => self::label($key), 'used' => $used, 'limit' => $limit]),
        };

        return $why;
    }

    /**
     * Refuses when there is no room for one more.
     *
     * @internal
     *
     * @param  Authenticatable|null  $asker  who is told: only the owner hears numbers
     * @param  bool  $written  the one it is about has been written already, and is refused with its transaction
     */
    public function requireRoom(string $key, string $field, ?Authenticatable $asker, bool $written = false): void
    {
        $why = $this->refusal($key, $asker, $written);
        if ($why !== null) {
            throw LimitReached::withMessages([$field => $why]);
        }
    }

    /**
     * Refuses to switch one on when as many are in use as the limit. A closed
     * type is no reason: nothing is added.
     *
     * @internal
     */
    public function requireRoomInUse(string $key, bool $isOwner): void
    {
        $limit = $this->limit($key);
        $used = $limit === null ? 0 : $this->owned($key)->whereNull('inactive_reason')->lockForUpdate()->count();
        if ($limit !== null && $used >= $limit) {
            throw LimitReached::withMessages(['active' => match (true) {
                ! $isOwner => __('There is no room to switch this on. Ask the owner.'),
                Scope::isOn() => __('There is no room for more :things.', ['things' => Str::lower(self::label($key))]),
                default => __('There is no room to switch this on. :things in use: :used of :limit.', ['things' => self::label($key), 'used' => $used, 'limit' => $limit]),
            }]);
        }
    }

    /** Whether nobody can add to this entity type. The limit stays what it is. */
    private function isClosed(string $key): bool
    {
        return in_array($key, app(AccessSettings::class)->closedEntities, true);
    }

    /** @return Builder<covariant Model> */
    private function owned(string $key): Builder
    {
        return $key === 'workspaces'
            ? Workspace::query()->where('owner_id', $this->owner)
            : Saas::entities()[$key]->existing($this->workspaces());
    }

    private static function label(string $key): string
    {
        return __(Saas::entities()[$key]->label ?? 'Workspaces');
    }

    /** The first that answers: the override, the plan, the free default. */
    private function value(string $key): ?int
    {
        $override = $this->override($key);

        return $override === null ? $this->withoutOverride($key) : self::whole($override->value);
    }

    /** What staff gave them, while it counts. */
    private function override(string $key): ?stdClass
    {
        return $this->overrides()->where('key', $key)->when($this->locked, fn (Query $query) => $query->lockForUpdate())->first(['value']);
    }

    private function overrides(): Query
    {
        return DB::table('saas_overrides')->where('user_id', $this->owner)->where(fn (Query $query) => $query->whereNull('expires_at')->orWhere('expires_at', '>', now())
            ->when(Readiness::hasPlans(), fn (Query $query) => $query->orWhereNotNull('paused_at')));
    }

    /** @internal whatever can't be read as a limit is none at all, never unlimited */
    public static function whole(mixed $value): ?int
    {
        return $value === null ? null : max(0, (int) filter_var($value, FILTER_VALIDATE_INT));
    }
}
