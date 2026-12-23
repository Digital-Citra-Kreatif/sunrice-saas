<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Override;

/**
 * How many people a change of the Access settings takes something from.
 * Counted by the database, in one query for each key. When a limit changes,
 * the limits of everyone are applied, so also what was over them already
 * goes: with an override that expired, for one.
 *
 * @internal
 */
final class AccessImpact
{
    /** @return array<string, int> by key, only where there are */
    public static function of(AccessSettings $now, AccessSettings $new): array
    {
        $people = [];
        if (self::changesLimits($now, $new)) {
            foreach (self::limits($new) as $key => $limit) {
                $people[$key] = self::over($key, $limit);
            }
        }
        foreach (array_keys(Saas::features()) as $key) {
            $people[$key] = self::without($key, AccessForm::feature($now, $key), AccessForm::feature($new, $key));
        }

        return array_filter($people);
    }

    /** Whether anybody may have more or less: a default that is written out changes nothing. */
    public static function changesLimits(AccessSettings $now, AccessSettings $new): bool
    {
        return self::limits($now) !== self::limits($new);
    }

    /** @return array<string, int|null> what the app declares now, by key */
    private static function limits(AccessSettings $settings): array
    {
        $limits = [];
        foreach (['workspaces', ...array_keys(Saas::entities())] as $key) {
            $limits[$key] = array_key_exists($key, $settings->freeLimits) ? $settings->freeLimits[$key] : 1;
        }

        return $limits;
    }

    /** People with more in use than this, or than what they have of their own. Null is unlimited in both: nothing is more. */
    private static function over(string $key, ?int $limit): int
    {
        $inUse = $key === 'workspaces'
            ? DB::table('saas_workspaces')->whereNull('inactive_reason')
            : DB::query()->fromSub(Saas::entities()[$key]->outOfTrash()->whereNull('inactive_reason')->select('workspace_id')->toBase(), 'used')
                ->join('saas_workspaces', 'saas_workspaces.id', '=', 'used.workspace_id');

        return DB::query()->fromSub($inUse
            ->leftJoinSub(Override::query()->current()->where('key', $key)->select('user_id', 'value')->toBase(), 'own', 'own.user_id', '=', 'saas_workspaces.owner_id')
            ->select('saas_workspaces.owner_id')->groupBy('saas_workspaces.owner_id')
            ->havingRaw('count(*) > case when max(own.user_id) is null then ? else max(own.value) end', [$limit]), 'people')->count();
    }

    /** Owners who have a feature now and lose it. */
    private static function without(string $key, string $now, string $new): int
    {
        $owners = DB::table('saas_workspaces')->distinct();

        return match (true) {
            $now === 'off' || $now === $new || $new === 'everyone' => 0,
            // Whoever was given it loses it too, whoever was refused it had nothing.
            $new === 'off' => ($now === 'everyone' ? self::withOwn($owners->clone(), $key, false)->count('owner_id') : 0) + self::withOwn($owners, $key, true, 1)->count('owner_id'),
            default => self::withOwn($owners, $key, false)->count('owner_id'),
        };
    }

    /** Only those with, or without, an override that counts now. */
    private static function withOwn(Query $query, string $key, bool $has, ?int $value = null): Query
    {
        $own = Override::query()->current()->where('key', $key)->when($value !== null, fn (Builder $overrides) => $overrides->where('value', $value));

        return $query->whereIn('saas_workspaces.owner_id', $own->select('user_id'), not: ! $has);
    }
}
