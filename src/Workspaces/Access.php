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
 * database has them now. Nothing here is kept between two checks. Inside
 * Saas::only() no other workspace is there, for reading and for writing.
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

        return app(AccountGuard::class)->notLocked($user->newQuery()->whereKey($user->getKey())->whereNotNull('email_verified_at'));
    }

    /** The key members and owners are kept by, which getAuthIdentifier() needn't be. */
    public static function id(?Authenticatable $user): mixed
    {
        return $user instanceof Model ? $user->getKey() : null;
    }

    /**
     * The ids of the workspaces where they have one of these roles, active or not.
     * It begins with their own rows, each found by an index. One condition with
     * an "or" on all workspaces, or this union inside an "in", reads them all.
     *
     * @param  list<Role>  $roles
     */
    public static function workspaces(?Authenticatable $user, array $roles): Query
    {
        $person = self::person($user);
        if ($person === null) {
            return DB::table('saas_workspaces')->select('id')->whereRaw('1 = 0');
        }

        $id = self::id($user);
        $theirs = DB::table('saas_members')->select('workspace_id as id')->where('user_id', $id)
            ->where('role', '!=', Role::Owner->value)->whereIn('role', array_column($roles, 'value'));
        if (in_array(Role::Owner, $roles, true)) {
            $theirs->union(DB::table('saas_workspaces')->select('id')->where('owner_id', $id));
        }
        $workspaces = DB::query()->fromSub($theirs, 'reached')->select('reached.id')->whereExists($person->toBase());
        Scope::narrowToWorkspace($workspaces, 'reached.id');

        return $workspaces;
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
        if ($person === null || $workspace === null || ! Scope::holds($workspace->id)) {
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
