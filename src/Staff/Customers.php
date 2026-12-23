<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Panel;

/**
 * Whom staff see as customers: everyone with a workspace, a membership or a
 * limit of their own, and every other account that can't open the panel. A
 * colleague without any of these isn't one.
 *
 * @internal
 */
final class Customers
{
    /** @return Builder<covariant Model> */
    public static function query(): Builder
    {
        $users = app(Panel::class)->getUserModel()::query();
        $key = $users->getModel()->getQualifiedKeyName();
        $super = config('sunrice-admin.super_admin_role', 'super-admin');

        return $users->where(fn (Builder $any) => $any
            ->whereIn($key, DB::table('saas_workspaces')->select('owner_id'))
            ->orWhereIn($key, DB::table('saas_members')->whereNotNull('user_id')->select('user_id'))
            ->orWhereIn($key, DB::table('saas_overrides')->select('user_id'))
            ->orWhere(fn (Builder $outsider) => $outsider
                ->whereDoesntHave('permissions', fn (Builder $given) => $given->where('name', Panel::ACCESS))
                ->whereDoesntHave('roles', fn (Builder $role) => $role->where('name', $super)
                    ->orWhereHas('permissions', fn (Builder $given) => $given->where('name', Panel::ACCESS)))));
    }

    /**
     * Those whose name or address has this in it.
     *
     * @param  Builder<covariant Model>  $users
     * @return Builder<covariant Model>
     */
    public static function search(Builder $users, string $text): Builder
    {
        return $users->whereAny(['name', 'email'], 'like', self::like($text));
    }

    /** What was typed, not a pattern. */
    public static function like(string $text): string
    {
        return '%'.addcslashes($text, '\\%_').'%';
    }
}
