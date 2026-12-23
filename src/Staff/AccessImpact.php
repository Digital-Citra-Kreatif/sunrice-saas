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
 * Counted by the database, in one query for each key that is lowered.
 *
 * @internal
 */
final class AccessImpact
{
    /** @return array<string, int> by key, only where there are */
    public static function of(AccessSettings $now, AccessSettings $new): array
    {
        $people = [];
        foreach (['workspaces', ...array_keys(Saas::entities())] as $key) {
            [$from, $to] = array_map(fn (AccessSettings $settings): ?int => array_key_exists($key, $settings->freeLimits) ? $settings->freeLimits[$key] : 1, [$now, $new]);
            if ($to !== null && ($from === null || $to < $from)) {
                $people[$key] = self::over($key, $to);
            }
        }
        foreach (array_keys(Saas::features()) as $key) {
            $people[$key] = self::without($key, AccessForm::feature($now, $key), AccessForm::feature($new, $key));
        }

        return array_filter($people);
    }

    /** People with more in use, who have nothing of their own for it. */
    private static function over(string $key, int $limit): int
    {
        $inUse = $key === 'workspaces'
            ? DB::table('saas_workspaces')->whereNull('inactive_reason')
            : DB::query()->fromSub(Saas::entities()[$key]->outOfTrash()->whereNull('inactive_reason')->select('workspace_id')->toBase(), 'used')
                ->join('saas_workspaces', 'saas_workspaces.id', '=', 'used.workspace_id');

        return DB::query()->fromSub(self::withOwn($inUse, $key, false)->select('saas_workspaces.owner_id')->groupBy('saas_workspaces.owner_id')->havingRaw('count(*) > ?', [$limit]), 'people')->count();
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
