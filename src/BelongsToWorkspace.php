<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Query\Builder as Query;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * For the model of an entity (Saas::entity()). Its table has a nullable
 * `workspace_id`.
 *
 * @phpstan-require-extends Model
 *
 * @api
 */
trait BelongsToWorkspace
{
    /** @return BelongsTo<Workspace, $this> */
    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class, 'workspace_id');
    }

    /**
     * What this person may see now: everything in the workspaces they belong
     * to. Nothing for a guest, and never a row without a workspace.
     * For reading: a mass update() or delete() on it is an error.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeAccessibleTo(Builder $query, ?Authenticatable $user): Builder
    {
        $workspace = $query->getModel()->qualifyColumn('workspace_id');

        return Access::narrow($query, fn (Query $rows) => $rows->whereIn($workspace, Access::workspaces($user)));
    }
}
