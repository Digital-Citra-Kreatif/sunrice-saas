<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Override;
use Sunrice\Saas\Plans\Subscription;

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
    /** What an owner may have, as Allowance says it for one: the override, the plan, the default to bind. MySQL gives the null of JSON as a text. */
    private const MAY = 'case when max(own.user_id) is not null then max(own.value) when max(plan.user_id) is not null then max(cast(nullif(plan.value, \'null\') as signed)) else ? end';

    /** @return array<string, int> by key, only where there are */
    public static function of(AccessSettings $now, AccessSettings $new): array
    {
        $people = [];
        if (self::changesLimits($now, $new)) {
            foreach (self::limits($new) as $key => $limit) {
                $people[$key] = self::over($key, $limit);
            }
        }
        foreach (array_keys(Saas::amounts()) as $key) {
            $people[$key] = Allowance::less([$key => $now->limit($key)], [$key => $new->limit($key)]) === [] ? 0 : self::byDefault($key)->getCountForPagination();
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
            $limits[$key] = $settings->limit($key);
        }

        return $limits;
    }

    /** People with more in use than they may have, when this is the default. Null is unlimited: nothing is more. */
    private static function over(string $key, ?int $limit): int
    {
        $inUse = $key === 'workspaces'
            ? DB::table('saas_workspaces')->whereNull('inactive_reason')
            : DB::query()->fromSub(Saas::entities()[$key]->outOfTrash()->whereNull('inactive_reason')->select('workspace_id')->toBase(), 'used')
                ->join('saas_workspaces', 'saas_workspaces.id', '=', 'used.workspace_id');

        return self::owners($inUse, $key)->havingRaw('count(*) > '.self::MAY, [$limit])->getCountForPagination();
    }

    /** Owners who have a feature now and lose it. */
    private static function without(string $key, string $now, string $new): int
    {
        if ($now === 'off' || $now === $new || $new === 'everyone') {
            return 0;
        }

        return ($new === 'off'
            ? self::owners(DB::table('saas_workspaces'), $key)->havingRaw(self::MAY.' = 1', [(int) ($now === 'everyone')]) // Whoever was given it loses it too, whoever was refused it had nothing.
            : self::byDefault($key))->getCountForPagination();
    }

    /** Owners who have what everyone has: staff and their plan say nothing about this key. */
    private static function byDefault(string $key): Query
    {
        return self::owners(DB::table('saas_workspaces'), $key)->havingRaw('max(own.user_id) is null and max(plan.user_id) is null');
    }

    /** One row for each owner, with what staff and their plan say about this key. */
    private static function owners(Query $workspaces, string $key): Query
    {
        $includes = "includes->{$key}";

        return $workspaces->select('saas_workspaces.owner_id')->groupBy('saas_workspaces.owner_id')
            ->leftJoinSub(Override::query()->current()->where('key', $key)->select('user_id', 'value')->toBase(), 'own', 'own.user_id', '=', 'saas_workspaces.owner_id')
            ->leftJoinSub(Subscription::query()->running()->whereJsonContainsKey($includes)->select('user_id', $includes.' as value')->toBase(), 'plan', 'plan.user_id', '=', 'saas_workspaces.owner_id');
    }
}
