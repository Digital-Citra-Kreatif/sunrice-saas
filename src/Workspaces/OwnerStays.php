<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Translation\FileLoader;
use Illuminate\Translation\Translator;
use Illuminate\Validation\ValidationException;
use Sunrice\Account\Events\Anonymized;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Tables\ActionFailed;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceDetails;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Readiness;

/**
 * Nobody who owns a workspace is deleted, or it would be nobody's, and
 * nobody who has or had a plan or an invoice: that stays on record. The
 * panel's Delete, one or many, hears why from refuse(), any other code from
 * the model itself. The foreign key is there for what goes around the model.
 * Nor does Sunrice Account take away their personal data meanwhile.
 *
 * @internal
 */
final class OwnerStays
{
    public static function count(Model $user, bool $locked = false): int
    {
        // Without the table, multi-tenant is on and `migrate` has yet to run: nobody owns anything, and staff go on working.
        return Schema::hasTable('saas_workspaces') ? Workspace::query()->where('owner_id', $user->getKey())->when($locked, fn (Builder $query) => $query->sharedLock())->count() : 0;
    }

    /** What the panel shows as a message. */
    public static function refuse(Model $user): void
    {
        $why = self::why($user);
        $why === null || throw new ActionFailed($why);
    }

    /** For every model that is about to be deleted, in the app too. */
    public static function deleting(mixed $user): void
    {
        $class = app(Panel::class)->getUserModel();
        $why = $user instanceof $class ? (Saas::multiTenant() ? self::why($user) : self::kept($user)) : null;
        $why === null || throw ValidationException::withMessages(['user' => $why]);
    }

    /**
     * Sunrice Account says this in the transaction that has just done it, and
     * which this undoes. That locked the user first, as whoever gives them a
     * workspace does: so read what is there now, not when it began.
     *
     * In single tenant nothing is refused: nobody there can give a workspace
     * to somebody else. It stays, for when the app is multi-tenant again.
     */
    public static function anonymized(Anonymized $event): void
    {
        $why = $event->user instanceof Model && Saas::multiTenant() ? self::why($event->user, $event->email) : null;
        $why === null || throw new ActionFailed($why);
        // An open invitation has their address, and nothing else of theirs.
        Schema::hasTable('saas_members') && Member::query()->whereNull('user_id')->where('email', Str::lower(trim($event->email)))->delete();
        if ($event->user instanceof Model && Schema::hasTable('saas_subscriptions')) {
            InvoiceDetails::forget($event->user->getKey());
            Subscriptions::end($event->user->getKey()); // Nobody is left to use it, or to pay.
            Readiness::hasInvoices() && Transfers::forget($event->user->getKey());
        }
    }

    /**
     * In single tenant: only what the database would refuse, so not when the
     * row stays in the trash. Its text is read here, since the app doesn't
     * load those of the package then.
     */
    private static function kept(Model $user): ?string
    {
        $goes = ! method_exists($user, 'isForceDeleting') || $user->isForceDeleting();
        if (! $goes || ! array_any(
            ['saas_workspaces' => 'owner_id', 'saas_subscriptions' => 'user_id', 'saas_invoices' => 'user_id'],
            fn (string $column, string $table): bool => Schema::hasTable($table) && DB::table($table)->where($column, $user->getKey())->exists(),
        )) {
            return null;
        }
        $name = $user->getAttribute('name');
        $texts = new Translator(new FileLoader(new Filesystem, dirname(__DIR__, 2).'/lang'), app()->getLocale());

        return $texts->get(__(':name has workspaces, a plan or invoices from when this app was multi-tenant. Those are kept, so this account can\'t be deleted. Lock it instead.'), ['name' => is_string($name) ? $name : '']);
    }

    /** @param  string|null  $called  instead of their name, when that is gone */
    private static function why(Model $user, ?string $called = null): ?string
    {
        $count = self::count($user, locked: $called !== null);
        $name = $called ?? $user->getAttribute('name');
        $name = is_string($name) ? $name : '';
        if ($count === 0 && $called === null && Schema::hasTable('saas_subscriptions') && Subscription::query()->where('user_id', $user->getKey())->exists()) {
            return __(':name has a plan, or had one, and that is kept, so this account can\'t be deleted. Lock it instead.', ['name' => $name]);
        }
        if ($count === 0 && $called === null && Schema::hasTable('saas_invoices') && Invoice::query()->where('user_id', $user->getKey())->exists()) {
            return __(':name has invoices, and those are kept, so this account can\'t be deleted. Lock it instead.', ['name' => $name]);
        }
        if ($count === 0) {
            return null;
        }
        $names = Workspace::query()->where('owner_id', $user->getKey())->orderBy('name')->limit(3)->pluck('name')->implode(', ');

        return __(':name still owns :workspaces, so this account can\'t be deleted. Give each workspace to someone else first: Workspaces, open it, Transfer.', [
            'name' => $name,
            'workspaces' => $names.($count > 3 ? ' '.__('and :count more', ['count' => $count - 3]) : ''),
        ]);
    }
}
