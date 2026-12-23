<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Facades\Saas;

/**
 * Who reaches a workspace: the owner and the accepted members, as the
 * database has them now. Nothing here is kept between two checks.
 *
 * @internal
 */
final class Access
{
    /**
     * The person's own row, while they may be a customer at all: multi-tenant,
     * a saved user, not locked, with a verified address. Null for anyone else.
     *
     * @return Builder<covariant Model>|null
     */
    public static function person(?Authenticatable $user): ?Builder
    {
        return Saas::multiTenant() ? self::customer($user) : null;
    }

    /**
     * The same, whatever the mode: for saas:on, which runs before it is on.
     *
     * @return Builder<covariant Model>|null
     */
    public static function customer(?Authenticatable $user): ?Builder
    {
        $model = app(Panel::class)->getUserModel();
        if (! $user instanceof $model || ! $user->exists) {
            return null;
        }
        // state(), not isLocked(): that one is cached. Unlike the rest, a lock is read when a query
        // is built, not when it runs: Sunrice Admin has no public query for it.
        if (app(AccountGuard::class)->state($user)?->locked_at !== null) {
            return null;
        }

        return $user->newQuery()->whereKey($user->getKey())->whereNotNull('email_verified_at');
    }

    /** The key members and owners are kept by, which getAuthIdentifier() needn't be. */
    public static function id(?Authenticatable $user): mixed
    {
        return $user instanceof Model ? $user->getKey() : null;
    }

    /**
     * The ids of the workspaces where they have one of these roles, active or not.
     *
     * @param  list<Role>  $roles
     */
    public static function workspaces(?Authenticatable $user, array $roles): Query
    {
        $workspaces = DB::table('saas_workspaces as reached')->select('reached.id');
        $person = self::person($user);
        if ($person === null) {
            return $workspaces->whereRaw('1 = 0');
        }

        $id = self::id($user);

        return $workspaces->whereExists($person->toBase())->where(function (Query $query) use ($id, $roles): void {
            foreach ($roles as $role) {
                $role === Role::Owner
                    ? $query->orWhere('reached.owner_id', $id)
                    : $query->orWhereExists(fn (Query $members) => $members->from('saas_members as membership')
                        ->whereColumn('membership.workspace_id', 'reached.id')
                        ->where('membership.user_id', $id)
                        ->where('membership.role', $role->value));
            }
        });
    }

    /**
     * Narrows a query to the rows that meet the condition, whatever is added
     * to it later. The condition is put on the table itself, so that an
     * `orWhere()` after it can't let other rows back in, and among the
     * wheres, the only part Laravel keeps when it merges a relation's query
     * into another one (`whereHas()`).
     *
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $query
     * @param  Closure(Query): mixed  $condition  with qualified columns
     * @return Builder<TModel>
     */
    public static function narrow(Builder $query, Closure $condition): Builder
    {
        $base = $query->getQuery();
        $rows = $base->newQuery();
        $rows->from = $base->from;
        $rows->bindings['from'] = $base->bindings['from'];
        $condition($rows);

        $base->bindings['from'] = [];
        $base->fromSub($rows, $query->getModel()->getTable());
        $condition($base);

        return $query;
    }

    /**
     * For a write: locks the people, by id, then the workspace, and only then
     * looks at the role of the one who acts.
     *
     * @param  mixed  $workspace  its id
     * @param  mixed  $other  the id of another user it is about
     * @return array{Workspace|null, Role|null}
     */
    public static function lock(?Authenticatable $actor, mixed $workspace, mixed $other = null): array
    {
        $people = app(Panel::class)->getUserModel()::query();
        $people->whereKey(array_filter([self::id($actor), $other]))->orderBy($people->getModel()->getKeyName())->lockForUpdate()->get();
        $locked = Workspace::query()->whereKey($workspace)->lockForUpdate()->first();

        return [$locked, self::role($actor, $locked, lock: true)];
    }

    /**
     * Their role in this workspace, given as read just now. With $lock, for a
     * write: the rows it depends on are locked, and read past the snapshot of
     * a transaction that began earlier.
     */
    public static function role(?Authenticatable $user, ?Workspace $workspace, bool $lock = false): ?Role
    {
        $person = self::person($user)?->when($lock, fn (Builder $query) => $query->lockForUpdate())->first();
        if ($person === null || $workspace === null) {
            return null;
        }
        if ($workspace->owner_id === $person->getKey()) {
            return Role::Owner;
        }
        $role = $workspace->members()->where('user_id', $person->getKey())
            ->when($lock, fn (Builder $query) => $query->lockForUpdate())->first()?->role;

        return $role === Role::Owner ? null : $role;
    }
}
