<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * What an owner has in use and may not have, by the limits of multi-tenant
 * and also before it is on. For saas:on, so that nobody loses something in
 * use because the mode was turned on.
 *
 * @internal
 */
final class Excess
{
    /**
     * How many of each Reconcile would make inactive.
     *
     * @param  mixed  $owner  the key of a user
     * @param  list<string>  $unlimited  the keys to leave out of it
     * @param  bool  $kept  after keep(): what is in a workspace that isn't in use is still lost
     * @return array<string, int> only what there is
     */
    public static function of(mixed $owner, array $unlimited = [], bool $kept = false): array
    {
        $allowance = new Allowance($owner);
        $limit = fn (string $key, int $now): int => max($kept || in_array($key, $unlimited, true) ? $now : 0, $allowance->limitOnceOn($key) ?? PHP_INT_MAX);
        $all = $allowance->workspaces();
        $active = Workspace::query()->whereKey($all)->whereNull('inactive_reason')->count();
        $room = in_array('workspaces', $unlimited, true) ? PHP_INT_MAX : $limit('workspaces', $active);
        $inUse = self::inUse($all, $room);

        $excess = ['workspaces' => max(0, $active - $room)];
        foreach (Saas::entities() as $key => $entity) {
            $now = $entity->existing($all)->whereNull('inactive_reason')->count();
            $then = $now === 0 ? 0 : $entity->existing($inUse)->whereNull('inactive_reason')->count();
            $excess[$key] = $now - min($then, $limit($key, $then));
        }

        return array_filter($excess);
    }

    /** Lets them keep what they have in use, and no more: an override where their limit is lower. */
    public static function keep(mixed $owner): void
    {
        DB::transaction(function () use ($owner): void {
            app(Panel::class)->getUserModel()::query()->whereKey($owner)->lockForUpdate()->first();
            $allowance = new Allowance($owner, locked: true);
            $raise = function (string $key, int $count) use ($allowance, $owner): int {
                $limit = $allowance->limitOnceOn($key) ?? PHP_INT_MAX;
                $limit < $count && self::allow($owner, $key, $count);

                return max($limit, $count);
            };

            $all = $allowance->workspaces();
            $inUse = self::inUse($all, $raise('workspaces', Workspace::query()->whereKey($all)->whereNull('inactive_reason')->count()));
            foreach (Saas::entities() as $key => $entity) {
                $raise($key, $entity->existing($inUse)->whereNull('inactive_reason')->lockForUpdate()->count());
            }
        }, 3);
    }

    /**
     * The workspaces that will be in use: as Reconcile chooses them, first
     * what is, then what waits.
     *
     * @param  list<int>  $workspaces
     * @return list<mixed>
     */
    private static function inUse(array $workspaces, int $room): array
    {
        $theirs = Workspace::query()->whereKey($workspaces);
        $active = Reconcile::oldest($theirs->clone()->whereNull('inactive_reason'))->pluck('id')->all();

        return array_slice([...array_values($active), ...array_values(Reconcile::waiting($theirs)->pluck('id')->all())], 0, $room);
    }

    /** An override without an end. What it replaces is kept in its reason. */
    public static function allow(mixed $owner, string $key, ?int $value): void
    {
        $row = DB::table('saas_overrides')->where('user_id', $owner)->where('key', $key)->lockForUpdate()->first(['value', 'expires_at', 'reason']);
        if ($row !== null && $row->value === $value && $row->expires_at === null) {
            return;
        }

        // Rewriting the row would lose what staff had decided, and why.
        $reason = 'saas:on: in use before there were limits.'.($row === null ? '' : ' Before: '.json_encode($row));
        DB::table('saas_overrides')->updateOrInsert(['user_id' => $owner, 'key' => $key], [
            'value' => $value, 'expires_at' => null, 'reason' => Str::limit($reason, 250), 'updated_at' => now(), ...($row === null ? ['created_at' => now()] : []),
        ]);
    }
}
