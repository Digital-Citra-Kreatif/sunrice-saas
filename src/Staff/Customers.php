<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;

/**
 * Whom staff see as customers: everyone with a workspace, a membership, a
 * plan, an invoice or a limit of their own, and every other account that
 * can't open the panel. A colleague without any of these isn't one.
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
        $staff = self::staff();
        // Only of these it has to be known whether they are a customer too. To look for all who are one reads everybody.
        $both = $users->clone()->whereKey($staff)->where(fn (Builder $any) => $any
            ->whereIn($key, DB::table('saas_workspaces')->select('owner_id'))
            ->orWhereIn($key, DB::table('saas_members')->whereNotNull('user_id')->select('user_id'))
            ->orWhereIn($key, DB::table('saas_overrides')->select('user_id'))
            ->orWhereIn($key, DB::table('saas_subscriptions')->select('user_id'))
            ->when(Readiness::hasInvoices(), fn (Builder $billed) => $billed->orWhereIn($key, DB::table('saas_invoices')->select('user_id'))))->pluck($key);

        return $users->whereNotIn($key, $staff->diff($both));
    }

    /** @return Collection<int, mixed> the keys of who can open the staff panel, by a role or by themselves */
    private static function staff(): Collection
    {
        $users = app(Panel::class)->getUserModel()::query();
        $key = $users->getModel()->getQualifiedKeyName();
        $may = fn (Builder $given) => $given->where('name', Panel::ACCESS);

        // The roles first: they are few, and in one question the database would go by all people.
        $role = $users->getRelation('roles')->getRelated();
        $roles = $role->newQuery()->where('name', config('sunrice-admin.super_admin_role', 'super-admin'))->orWhereHas('permissions', $may)->pluck($role->getKeyName());

        return $users->clone()->whereHas('permissions', $may)->pluck($key)
            ->concat($users->whereHas('roles', fn (Builder $role) => $role->whereKey($roles))->pluck($key));
    }

    /**
     * Plans that were paid and are over, and that stay because nobody can pay
     * for the next period: staff decide about each, or see to it that they can.
     *
     * @return Builder<Subscription>
     */
    public static function held(): Builder
    {
        $over = now()->toImmutable()->utc();

        return Subscription::query()->waits()->where('ends_at', '<', $over);
    }

    /**
     * Those with this text in one of the columns: as it was typed, not a
     * pattern. SQLite has no escape character of its own, so it is named.
     *
     * @template TModel of Model
     *
     * @param  Builder<covariant TModel>  $query
     * @param  list<'name'|'email'|'slug'|'number'>  $columns
     * @return Builder<covariant TModel>
     */
    public static function search(Builder $query, string $text, array $columns = ['name', 'email']): Builder
    {
        $like = self::like($text);

        return $query->where(function (Builder $any) use ($columns, $like): void {
            foreach ($columns as $column) {
                $any->orWhereRaw("{$column} like ? escape '!'", [$like]);
            }
        });
    }

    private static function like(string $text): string
    {
        return '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $text).'%';
    }

    /**
     * Invoices by their number, by who has them now, or by the name that is on them.
     *
     * @param  Builder<Invoice>  $query
     * @return Builder<Invoice>
     */
    public static function searchInvoices(Builder $query, string $text): Builder
    {
        $people = self::search(app(Panel::class)->getUserModel()::query(), $text);
        $name = DB::getDriverName() === 'sqlite' ? "json_extract(customer, '$.name')" : "json_unquote(json_extract(customer, '$.name'))";

        return $query->where(fn (Builder $any) => self::search($any, $text, ['number'])
            ->orWhereIn('user_id', $people->select($people->getModel()->getKeyName()))
            // MySQL minds capitals in what comes out of JSON.
            ->orWhereRaw("lower({$name}) like ? escape '!'", [mb_strtolower(self::like($text))]));
    }
}
