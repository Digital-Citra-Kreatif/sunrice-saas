<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use ArrayObject;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * Makes what an owner has in use fit what they may have (SPEC 7). It deletes
 * nothing, and what someone switched off it leaves off. Run it after every
 * change to a limit or an owner: a second time changes nothing.
 *
 * @internal
 */
final class Reconcile
{
    /** Ids per update, and models in memory at once while their events are sent. */
    private const CHUNK = 500;

    /** @var ArrayObject<string, true>|null what has been looked at after the commit of the transaction that is open now */
    private static ?ArrayObject $seen = null;

    /**
     * @param  mixed  $owner  the key of a user
     * @param  bool  $workspaces  false leaves the workspaces as they are, and fits only what is in them
     */
    public static function owner(mixed $owner, bool $workspaces = true): void
    {
        if (! Saas::multiTenant() || $owner === null) {
            return;
        }

        DB::transaction(function () use ($owner, $workspaces): void {
            app(Panel::class)->getUserModel()::query()->whereKey($owner)->lockForUpdate()->first();
            $allowance = new Allowance($owner, locked: true);
            $allowance->workspaces(); // locks them, before what is in them

            $owned = fn (): Builder => Workspace::query()->where('owner_id', $owner);
            if ($workspaces) {
                self::fit($owned, $allowance->limit('workspaces'));
            }
            $active = self::ids($owned()->whereNull('inactive_reason'));
            $inactive = self::ids($owned()->whereNotNull('inactive_reason'));

            foreach (Saas::entities() as $key => $entity) {
                self::set($entity->model, self::ids($entity->existing($inactive)->whereNull('inactive_reason')), InactiveReason::Workspace);
                self::fit(fn (): Builder => $entity->existing($active), $allowance->limit($key));
            }
        }, 3);
    }

    /** @param  list<mixed>  $owners  whose rows are locked in one transaction, so always in the same order */
    public static function owners(array $owners): void
    {
        sort($owners);
        foreach ($owners as $owner) {
            self::owner($owner);
        }
    }

    /**
     * After the commit: a place of this type may have come free with the
     * owners of these workspaces.
     *
     * @param  list<mixed>  $workspaces
     */
    public static function afterCommit(Entity $entity, array $workspaces): void
    {
        $workspaces = array_filter($workspaces, fn (mixed $id): bool => $id !== null);
        if ($workspaces === []) {
            return;
        }

        DB::afterCommit(fn () => rescue(function () use ($entity, $workspaces): void {
            foreach (Workspace::query()->whereKey($workspaces)->distinct()->orderBy('owner_id')->pluck('owner_id') as $owner) {
                $waiting = $entity->existing((new Allowance($owner))->workspaces())->whereIn('inactive_reason', InactiveReason::automatic());
                if ($waiting->exists()) {
                    self::owner($owner, workspaces: false);
                }
            }
        }));
    }

    /**
     * Writes the state of these, and announces it after the commit.
     *
     * @param  class-string<Model>  $class
     * @param  list<mixed>  $ids  of which the state changes from active to inactive, or back
     */
    public static function set(string $class, array $ids, ?InactiveReason $reason): void
    {
        $seen = self::$seen ??= new ArrayObject;
        foreach (array_chunk($ids, self::CHUNK) as $chunk) {
            self::rows($class, $chunk)->toBase()->update(['inactive_reason' => $reason?->value]);

            DB::afterCommit(function () use ($class, $chunk, $reason, $seen): void {
                self::$seen = null; // What comes now is another transaction.
                // The first change of each in this transaction decides: if it was turned back since, nothing changed.
                $new = array_filter($chunk, fn (mixed $id): bool => ! isset($seen[$class.serialize($id)]));
                foreach ($new as $id) {
                    $seen[$class.serialize($id)] = true;
                }
                $models = self::rows($class, array_values($new))->whereNull('inactive_reason', not: $reason !== null)->get();
                foreach ($models as $model) {
                    $now = $model->getAttributes()['inactive_reason'] ?? null;
                    rescue(fn () => event(new ActivationChanged($model, $now === null, is_string($now) ? $now : null)));
                }
            });
        }
    }

    /**
     * Tells the app again about everything that limits have made inactive:
     * out of use in multi-tenant, in use in single tenant. Turning the mode
     * on or off changes that without changing a row.
     */
    public static function announce(): void
    {
        if (! Event::hasListeners(ActivationChanged::class)) {
            return;
        }
        $on = Saas::multiTenant();
        foreach ([Workspace::class, ...array_values(array_map(fn (Entity $entity): string => $entity->model, Saas::entities()))] as $class) {
            $waiting = (new $class)->newQueryWithoutScopes()->whereIn('inactive_reason', InactiveReason::automatic());
            foreach ($waiting->lazyById(self::CHUNK) as $model) {
                $reason = $model->getAttributes()['inactive_reason'];
                rescue(fn () => event(new ActivationChanged($model, ! $on, $on && is_string($reason) ? $reason : null)));
            }
        }
    }

    /**
     * Keeps what is active, oldest first, up to the limit. If there is room
     * left, brings back what the system took: first what went with its
     * workspace, then what was over the limit, oldest first.
     *
     * @param  Closure(): Builder<covariant Model>  $items  all that may be in use
     */
    private static function fit(Closure $items, ?int $limit): void
    {
        $class = $items()->getModel()::class;
        $room = null;
        if ($limit !== null) {
            self::set($class, self::ids(self::oldest($items()->whereNull('inactive_reason'))->skip($limit)->take(PHP_INT_MAX)), InactiveReason::Limit);
            $room = max(0, $limit - $items()->whereNull('inactive_reason')->lockForUpdate()->count());
        }

        self::set($class, self::ids(self::waiting($items())->when($room !== null, fn (Builder $query) => $query->take((int) $room))), null);

        // Its workspace is in use, and it still didn't fit.
        $items()->where('inactive_reason', InactiveReason::Workspace->value)->toBase()->update(['inactive_reason' => InactiveReason::Limit->value]);
    }

    /**
     * Those that come back when there is room, in that order.
     *
     * @param  Builder<covariant Model>  $items
     * @return Builder<covariant Model>
     */
    public static function waiting(Builder $items): Builder
    {
        return self::oldest($items->whereIn('inactive_reason', InactiveReason::automatic())
            ->orderByRaw('case inactive_reason when ? then 0 else 1 end', [InactiveReason::Workspace->value]));
    }

    /**
     * The key decides between those of the same moment, so that the order is always the same.
     *
     * @param  Builder<covariant Model>  $query
     * @return Builder<covariant Model>
     */
    public static function oldest(Builder $query): Builder
    {
        $model = $query->getModel();

        return $query->when($model->usesTimestamps(), fn (Builder $query) => $query->orderBy((string) $model->getCreatedAtColumn()))->orderBy($model->getKeyName());
    }

    /**
     * Locked, and past the snapshot of a transaction that began earlier.
     *
     * @param  Builder<covariant Model>  $query
     * @return list<mixed>
     */
    private static function ids(Builder $query): array
    {
        return array_values($query->lockForUpdate()->toBase()->pluck($query->getModel()->getKeyName())->all());
    }

    /**
     * @param  class-string<Model>  $class
     * @param  list<mixed>  $ids
     * @return Builder<Model>
     */
    private static function rows(string $class, array $ids): Builder
    {
        return (new $class)->newQueryWithoutScopes()->whereKey($ids);
    }
}
