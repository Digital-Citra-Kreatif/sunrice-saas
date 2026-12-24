<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * What an owner has in use and may not have, by the limits of multi-tenant
 * and also before it is on. For saas:on and the changes of staff, so that
 * nobody loses something in use that no one was told about.
 *
 * @internal
 */
final class Excess
{
    /**
     * How many of each Reconcile would make inactive.
     *
     * @param  mixed  $owner  the key of a user
     * @param  list<string>|null  $kept  the keys whose limit is raised first, null for all: of
     *                                   those only what is in a workspace that isn't in use is lost
     * @param  array<string, int|null>  $instead  the limits to go by, where theirs is about to change
     * @param  list<int>  $and  the ids of workspaces they are about to get
     * @return array<string, int> only what there is
     */
    public static function of(mixed $owner, ?array $kept = [], array $instead = [], array $and = []): array
    {
        $allowance = new Allowance($owner);
        $limit = fn (string $key, int $now): int => max($kept === null || in_array($key, $kept, true) ? $now : 0, (array_key_exists($key, $instead) ? $instead[$key] : $allowance->limitOnceOn($key)) ?? PHP_INT_MAX);
        $all = [...$allowance->workspaces(), ...$and];
        $active = Workspace::query()->whereKey($all)->whereNull('inactive_reason')->count();
        $room = $limit('workspaces', $active);
        $inUse = self::inUse($all, $room);

        $excess = ['workspaces' => max(0, $active - $room)];
        foreach (Saas::entities() as $key => $entity) {
            $now = $entity->existing($all)->whereNull('inactive_reason')->count();
            $then = $now === 0 ? 0 : $entity->existing($inUse)->whereNull('inactive_reason')->count();
            $excess[$key] = $now - min($then, $limit($key, $then));
        }

        return array_filter($excess);
    }

    /**
     * Their limits now, and as far up as it takes to keep what they have in
     * use. Never down.
     *
     * @param  array<string, int>  $more  what they are about to get, by key
     * @return array<string, array{int|null, int|null}>
     */
    public static function limits(mixed $owner, array $more = [], bool $locked = false): array
    {
        $allowance = new Allowance($owner, $locked);
        $raise = function (string $key, Builder $inUse) use ($allowance, $more): array {
            $limit = $allowance->limitOnceOn($key);

            return [$limit, $limit === null ? null : max($limit, $inUse->whereNull('inactive_reason')->count() + ($more[$key] ?? 0))];
        };

        $all = $allowance->workspaces();
        $limits = ['workspaces' => $raise('workspaces', Workspace::query()->whereKey($all))];
        $inUse = self::inUse($all, $limits['workspaces'][1] ?? PHP_INT_MAX);
        foreach (Saas::entities() as $key => $entity) {
            $limits[$key] = $raise($key, $entity->existing($inUse)->when($locked, fn (Builder $query) => $query->lockForUpdate()));
        }

        return $limits;
    }

    /** Lets them keep what they have in use, and no more: an override where their limit is lower. */
    public static function keep(mixed $owner): void
    {
        DB::transaction(function () use ($owner): void {
            app(Panel::class)->getUserModel()::query()->whereKey($owner)->lockForUpdate()->first();
            foreach (self::limits($owner, locked: true) as $key => [$limit, $raised]) {
                $limit === $raised || self::allow($owner, $key, $raised);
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

    /**
     * Refuses to take more out of use than the person saw.
     *
     * @param  array<string, int>  $excess  how many, by key
     * @param  array<mixed>  $input  `confirmed`: how many of each they saw
     */
    public static function confirm(array $excess, array $input): void
    {
        $confirmed = is_array($input['confirmed'] ?? null) ? $input['confirmed'] : [];
        foreach ($excess as $key => $count) {
            if ($count > (int) filter_var($confirmed[$key] ?? 0, FILTER_VALIDATE_INT)) {
                throw ValidationException::withMessages(['confirmed' => __('This takes away more than was shown: it has changed meanwhile. Look at it again, then save.')]);
            }
        }
    }

    /** An override without an end. What it replaces is kept in its reason. */
    public static function allow(mixed $owner, string $key, ?int $value): void
    {
        $row = DB::table('saas_overrides')->where('user_id', $owner)->where('key', $key)->lockForUpdate()->first(['value', 'expires_at', 'reason']);
        if ($row !== null && $row->value === $value && $row->expires_at === null) {
            return;
        }

        // Rewriting the row would lose what staff had decided, and why.
        $reason = 'saas:on: keeps what was in use.'.($row === null ? '' : ' Before: '.json_encode($row));
        DB::table('saas_overrides')->updateOrInsert(['user_id' => $owner, 'key' => $key], [
            'value' => $value, 'expires_at' => null, 'reason' => Str::limit($reason, 250), 'updated_at' => now(), ...($row === null ? ['created_at' => now()] : []),
        ]);
    }
}
