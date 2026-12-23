<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Sunrice\Account\Events\Anonymized;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Tables\ActionFailed;

/**
 * Nobody who owns a workspace is deleted, or it would be nobody's. The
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

    /**
     * For every model that is about to be deleted, in the app too.
     *
     * @param  array<mixed>  $payload
     */
    public static function deleting(string $event, array $payload): void
    {
        $user = $payload[0] ?? null;
        $class = app(Panel::class)->getUserModel();
        $why = $user instanceof $class ? self::why($user) : null;
        $why === null || throw ValidationException::withMessages(['user' => $why]);
    }

    /**
     * Sunrice Account says this in the transaction that has just done it, and
     * which this undoes. That locked the user first, as whoever gives them a
     * workspace does: so read what is there now, not when it began.
     */
    public static function anonymized(Anonymized $event): void
    {
        $why = $event->user instanceof Model ? self::why($event->user, $event->email) : null;
        $why === null || throw new ActionFailed($why);
    }

    /** @param  string|null  $called  instead of their name, when that is gone */
    private static function why(Model $user, ?string $called = null): ?string
    {
        $count = self::count($user, locked: $called !== null);
        if ($count === 0) {
            return null;
        }
        $name = $called ?? $user->getAttribute('name');
        $names = Workspace::query()->where('owner_id', $user->getKey())->orderBy('name')->limit(3)->pluck('name')->implode(', ');

        return __(':name still owns :workspaces, so this account can\'t be deleted. Give each workspace to someone else first: Workspaces, open it, Transfer.', [
            'name' => is_string($name) ? $name : '',
            'workspaces' => $names.($count > 3 ? ' '.__('and :count more', ['count' => $count - 3]) : ''),
        ]);
    }
}
