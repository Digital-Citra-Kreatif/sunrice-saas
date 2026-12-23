<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Query\Builder as Query;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Places;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * For the model of an entity (Saas::entity()). Its table has a nullable
 * `workspace_id` and `inactive_reason`, with an index on both.
 *
 * In multi-tenant, creating, restoring and moving one to another owner need
 * room for it, and a transaction. Let that one try again,
 * DB::transaction(..., 3): when two new customers add their first at the same
 * moment, MySQL may end one of the two.
 *
 * Whoever saves the model can't go around that, not even quietly. Writes that
 * go past the model can: insert(), upsert(), and update() on a query. Don't
 * use those for new rows, or for `workspace_id` and `deleted_at`.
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
     * to, if their role there sees this type. Nothing for a guest, and never
     * a row without a workspace.
     * For reading: a mass update() or delete() on it is an error.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeAccessibleTo(Builder $query, ?Authenticatable $user): Builder
    {
        $workspace = $query->getModel()->qualifyColumn('workspace_id');
        $roles = Saas::entityOf($query->getModel())->roles(EntityAbility::View);

        return Access::narrow($query, fn (Query $rows) => $rows->whereIn($workspace, Access::workspaces($user, $roles)));
    }

    /**
     * Whether they may do this with it now, as the database has it. For one
     * that isn't there yet, ask Workspace::allowsEntity().
     */
    public function allows(?Authenticatable $user, EntityAbility $ability): bool
    {
        $entity = $this->exists ? $this->newQueryWithoutScopes()->whereKey($this->getKey())->first() : null;
        $workspace = $entity === null ? null : Workspace::query()->whereKey($entity->getAttribute('workspace_id'))->first();

        return $workspace !== null
            && $workspace->allowsEntity($user, Saas::entityOf($this)->key, $ability)
            && ($entity->getAttribute('inactive_reason') === null || ! $ability->needsActiveEntity());
    }

    /** What the owner of its workspace may have, whoever is signed in. No limits in single tenant. */
    public function plan(): Allowance
    {
        return Saas::for(Saas::multiTenant() ? $this->workspace()->first()?->owner : null);
    }

    /**
     * Called by Eloquent for every save, right before the row is written.
     *
     * @return array<mixed>
     */
    protected function getAttributesForInsert(): array
    {
        $values = parent::getAttributesForInsert();
        Places::claim($this, $values);

        return $values;
    }

    /**
     * Called by Eloquent for every save, right before the row is written.
     *
     * @return array<string, mixed>
     */
    protected function getDirtyForUpdate(): array
    {
        $values = parent::getDirtyForUpdate();
        Places::claim($this, $values);

        return $values;
    }
}
