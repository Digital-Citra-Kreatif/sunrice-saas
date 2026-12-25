<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * Whether customers can be let in (SPEC 2.3). Looked up in the data for every
 * request: there is no marker that could be wrong.
 *
 * @internal
 */
final class Readiness
{
    /** Bound for as long as one request or job, so a worker sees that `migrate` has run. */
    public const PLANS = 'sunrice-saas.has-plans';

    /** Whether anybody can have a plan yet, or a limit that is paused. Until `migrate` has run after an update, limits and features answer without. */
    public static function hasPlans(): bool
    {
        return app(self::PLANS) === true;
    }

    /** The same for invoices and payments. Until their tables are there nobody can have one, and all the rest works. */
    public const INVOICES = 'sunrice-saas.has-invoices';

    public static function hasInvoices(): bool
    {
        return app(self::INVOICES) === true;
    }

    /** The same for payments through Midtrans. */
    public const MIDTRANS = 'sunrice-saas.has-midtrans';

    public static function hasMidtrans(): bool
    {
        return app(self::MIDTRANS) === true;
    }

    /** The same for what customers fill in for their next invoices. Until then those say what the last one said. */
    public const INVOICE_DETAILS = 'sunrice-saas.has-invoice-details';

    public static function hasInvoiceDetails(): bool
    {
        return app(self::INVOICE_DETAILS) === true;
    }

    /** The version of Sunrice Account that is installed, or null. */
    public const ACCOUNT = 'sunrice-saas.account-version';

    /** From here on a verified address says whose account it is, which is what lets a customer in. As in composer.json. */
    public const NEEDS_ACCOUNT = '0.3.16';

    /** Composer refuses it for a new version of this package, and keeps an app that has it on an old one. A branch has no number, and is new enough. */
    public static function hasOldAccount(): bool
    {
        $version = app(self::ACCOUNT);

        return is_string($version) && preg_match('/^\d/', $version) === 1 && version_compare($version, self::NEEDS_ACCOUNT, '<');
    }

    /** Not when the app has a customer panel and its routes were cached in single tenant. */
    public static function hasRoutes(): bool
    {
        return app()->getProviders(CustomerPanelProvider::class) === [] || Route::has('sunrice.'.CustomerPanelProvider::ID.'.dashboard');
    }

    /** Not when saas:on was skipped: something is missing, or there are entities and not one workspace. */
    public static function isReady(): bool
    {
        return self::missing() === [] && (Workspace::query()->exists() || array_all(
            Saas::entities(),
            fn (Entity $entity): bool => (new $entity->model)->newQueryWithoutScopes()->doesntExist(),
        ));
    }

    /** @return list<string> all that `migrate` has yet to make: for the commands, which ask for everything */
    public static function toMigrate(): array
    {
        return [
            ...self::lookUp(), ...array_values(array_filter(['saas_sequences', 'saas_invoices', 'saas_payments', 'saas_invoice_details'], fn (string $table): bool => ! Schema::hasTable($table))),
            ...(Schema::hasTable('saas_invoices') && ! Schema::hasColumn('saas_invoices', 'paused_at') ? ['saas_invoices.paused_at'] : []),
            ...(Schema::hasTable('saas_payments') && ! Schema::hasColumn('saas_payments', 'check_at') ? ['saas_payments.check_at'] : []),
        ];
    }

    /** Bound as those above: the menu, the dashboard and the pages all ask for it. */
    public const MISSING = 'sunrice-saas.missing';

    /** @return list<string> the tables and columns without which there are no customers and no pages about them */
    public static function missing(): array
    {
        /** @var list<string> $missing */
        $missing = app(self::MISSING);

        return $missing;
    }

    /** @return list<string> the same, as it is at this moment */
    public static function lookUp(): array
    {
        $missing = array_filter(['saas_workspaces', 'saas_members', 'saas_overrides', 'saas_products', 'saas_subscriptions'], fn (string $table): bool => ! Schema::hasTable($table));
        if (! in_array('saas_overrides', $missing, true) && ! Schema::hasColumn('saas_overrides', 'paused_at')) {
            $missing[] = 'saas_overrides.paused_at';
        }
        foreach (Saas::entities() as $entity) {
            $model = new $entity->model;
            $columns = $model->getConnection()->getSchemaBuilder()->getColumnListing($model->getTable());
            foreach (array_diff(['workspace_id', 'inactive_reason'], $columns) as $column) {
                $missing[] = $model->getTable().'.'.$column;
            }
        }

        return array_values($missing);
    }

    /** @return array<string, int> how many entities have no workspace, trash included, by key and only where there are */
    public static function orphans(): array
    {
        return array_filter(array_map(fn (Entity $entity): int => $entity->orphans()->count(), Saas::entities()));
    }
}
