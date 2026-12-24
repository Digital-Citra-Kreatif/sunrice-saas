<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;

/**
 * Whom staff see as customers: everyone with a workspace, a membership, a
 * plan, an invoice or a limit of their own, and every other account that can't open the panel. A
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
            ->orWhereIn($key, DB::table('saas_subscriptions')->select('user_id'))
            ->when(Readiness::hasInvoices(), fn (Builder $billed) => $billed->orWhereIn($key, DB::table('saas_invoices')->select('user_id')))
            ->orWhere(fn (Builder $outsider) => $outsider
                ->whereDoesntHave('permissions', fn (Builder $given) => $given->where('name', Panel::ACCESS))
                ->whereDoesntHave('roles', fn (Builder $role) => $role->where('name', $super)
                    ->orWhereHas('permissions', fn (Builder $given) => $given->where('name', Panel::ACCESS)))));
    }

    /**
     * Plans that were paid and are over, and that stay because billing is
     * off: staff decide about each, or turn it on again.
     *
     * @return Builder<Subscription>
     */
    public static function held(): Builder
    {
        $over = now()->toImmutable()->utc();

        return Subscription::query()->when(Subscription::holds(), fn (Builder $held) => $held->held()->where('ends_at', '<', $over), fn (Builder $none) => $none->whereRaw('1 = 0'));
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
