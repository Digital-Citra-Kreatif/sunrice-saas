<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Facades\Saas;

/**
 * How much is in use and how much there is, for the rows of a page: one
 * query for each entity type, however many rows.
 *
 * @internal
 */
final class Usage
{
    /**
     * @param  'owner_id'|'id'  $by  of the workspace
     * @param  list<int>  $ids
     * @return array<string, array<int, array{total: int, inUse: int}>> by entity type, then by id
     */
    public static function of(string $by, array $ids): array
    {
        $usage = [];
        foreach (Saas::entities() as $key => $entity) {
            $rows = DB::table('saas_workspaces')->whereIn('saas_workspaces.'.$by, $ids)
                ->joinSub($entity->outOfTrash()->select('workspace_id', 'inactive_reason')->toBase(), 'items', 'items.workspace_id', '=', 'saas_workspaces.id')
                ->groupBy('saas_workspaces.'.$by)
                ->selectRaw("saas_workspaces.{$by} as id, count(*) as total, sum(case when items.inactive_reason is null then 1 else 0 end) as in_use")->get();
            $usage[$key] = $rows->mapWithKeys(fn (object $row): array => [self::int($row, 'id') => ['total' => self::int($row, 'total'), 'inUse' => self::int($row, 'in_use')]])->all();
        }

        return $usage;
    }

    /**
     * The columns of one row.
     *
     * @param  array<string, array<int, array{total: int, inUse: int}>>  $usage
     * @return array<string, array{total: int, inUse: int}> by entity type
     */
    public static function row(array $usage, int $id): array
    {
        return array_map(fn (array $counts): array => $counts[$id] ?? ['total' => 0, 'inUse' => 0], $usage);
    }

    private static function int(object $row, string $column): int
    {
        $value = ((array) $row)[$column] ?? 0;

        return is_numeric($value) ? (int) $value : 0;
    }
}
