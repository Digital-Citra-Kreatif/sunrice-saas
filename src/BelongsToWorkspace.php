<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Query\Builder as Query;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Limits\Places;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;
use Throwable;

/**
 * For the model of an entity (Saas::entity()). Its table has a nullable
 * `workspace_id` and `inactive_reason`, with an index on both.
 *
 * In multi-tenant, creating, restoring and moving one to another owner need
 * room for it, and a transaction. MySQL can end one of two transactions that
 * wait for each other. To try again by itself, make or load the model inside
 * the closure:
 *
 *     DB::transaction(function () use ($values) {
 *         $site = new Site($values);
 *         $site->save();
 *     }, 3);
 *
 * One from outside believes after the first try that it was saved: the second
 * then writes nothing, and reports success.
 *
 * Whoever saves the model can't go around that, not even quietly. Writes that
 * go past the model can: insert(), upsert(), update() on a query, and the
 * extra columns of increment(). Don't use those for new rows, or for
 * `workspace_id`, `deleted_at` and `inactive_reason`. That last one is
 * changed with Limits\Activation only.
 *
 * @phpstan-require-extends Model
 *
 * @api
 */
trait BelongsToWorkspace
{
    /** The workspace it was in before it was moved or deleted, as the database had it. */
    private mixed $leftWorkspace = null;

    /** @var (Closure(): void)|null what Places::claim() left to do, until the row is written */
    private ?Closure $placeToCount = null;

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
        $id = $query->getModel()->getQualifiedKeyName();
        $type = Saas::entityOf($query->getModel());

        return Access::narrow($query, function (Query $rows) use ($workspace, $id, $type, $user): void {
            $rows->whereIn($workspace, Access::workspaces($user, $type->roles(EntityAbility::View)));
            Scope::narrowToThings($rows, $type->key, $id);
        });
    }

    /**
     * Whether they may do this with it now, as the database has it. For one
     * that isn't there yet, ask Workspace::allowsEntity().
     */
    public function allows(?Authenticatable $user, EntityAbility $ability): bool
    {
        $entity = $this->exists ? $this->newQueryWithoutScopes()->whereKey($this->getKey())->first() : null;
        $workspace = $entity === null ? null : Workspace::query()->whereKey($entity->getAttribute('workspace_id'))->first();

        $type = Saas::entityOf($this)->key;

        return $workspace !== null
            && $workspace->allowsEntity($user, $type, $ability)
            && Scope::has($type, $this->getKey())
            && ($entity->isActive() || ! $ability->needsActiveEntity());
    }

    /**
     * Whether it is in use. In single tenant there are no limits, and only
     * what someone switched off is not.
     */
    public function isActive(): bool
    {
        $reason = $this->getAttributes()['inactive_reason'] ?? null;

        return $reason === null || (! Saas::multiTenant() && in_array($reason, InactiveReason::automatic(), true));
    }

    /**
     * Those that are in use, as isActive() says.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeActive(Builder $query): Builder
    {
        $reason = $query->getModel()->qualifyColumn('inactive_reason');

        return $query->where(fn (Builder $query) => $query->whereNull($reason)
            ->when(! Saas::multiTenant(), fn (Builder $query) => $query->orWhereIn($reason, InactiveReason::automatic())));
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
        $this->placeToCount = Places::claim($this, $values);

        return $values;
    }

    /** @param  Builder<static>  $query */
    protected function performInsert(Builder $query): bool
    {
        return $this->insertAndCount(fn (): bool => parent::performInsert($query));
    }

    /**
     * @param  Builder<static>  $query
     * @param  array<mixed>|string|null  $uniqueBy
     */
    protected function performInsertOrIgnore(Builder $query, array|string|null $uniqueBy): bool
    {
        return $this->insertAndCount(fn (): bool => parent::performInsertOrIgnore($query, $uniqueBy));
    }

    /**
     * Called by Eloquent right after the row is written, also for a quiet
     * save. Nobody hears of one that there is no room for.
     *
     * @param  string  $event
     * @param  bool  $halt
     */
    protected function fireModelEvent($event, $halt = true): mixed
    {
        if ($event === 'created') {
            $this->countPlace();
        }

        return parent::fireModelEvent($event, $halt);
    }

    /**
     * What is refused leaves no row, also when the caller goes on and
     * commits, and a model that can be saved again.
     *
     * @param  Closure(): bool  $insert
     */
    private function insertAndCount(Closure $insert): bool
    {
        if (! Saas::multiTenant() || $this->getConnection()->transactionLevel() === 0) {
            return $insert(); // Places refuses the second.
        }

        $attributes = $this->getAttributes();
        try {
            return $this->getConnection()->transaction(function () use ($insert): bool {
                $inserted = $insert();
                $this->countPlace(); // For a model with a fireModelEvent() of its own.

                return $inserted;
            });
        } catch (Throwable $e) {
            $this->setRawAttributes($attributes);
            $this->exists = $this->wasRecentlyCreated = false;

            throw $e;
        } finally {
            $this->placeToCount = null;
        }
    }

    private function countPlace(): void
    {
        [$count, $this->placeToCount] = [$this->placeToCount, null];
        $count && $count();
    }

    /**
     * Called by Eloquent for every save, right before the row is written.
     *
     * @return array<string, mixed>
     */
    protected function getDirtyForUpdate(): array
    {
        $values = parent::getDirtyForUpdate();
        $count = Places::claim($this, $values);
        if (array_key_exists('workspace_id', $values)) {
            $this->rememberWorkspace();
        }
        if ($count !== null) { // Written here to count it, then once more by Eloquent.
            $this->getConnection()->transaction(function () use ($values, $count): void {
                $this->setKeysForSaveQuery($this->newModelQuery())->update($values);
                $count();
            });
        }

        return $values;
    }

    /**
     * Called by Eloquent after every save, also a quiet one.
     *
     * @param  array<mixed>  $options
     */
    protected function finishSave(array $options): void
    {
        if ($this->wasChanged(['workspace_id', (string) Entity::trashColumn($this)]) || ($this->getAttributes()['inactive_reason'] ?? null) !== null) {
            $this->giveFreePlaces();
        }
        parent::finishSave($options);
    }

    /** Not with an event: deleteQuietly() has none. */
    public function delete(): ?bool
    {
        $this->rememberWorkspace();
        $deleted = parent::delete();
        if ($deleted) {
            $this->giveFreePlaces();
        }

        return $deleted;
    }

    /** A place that comes free is for what waits for one, and so is one that this took while waiting itself. */
    private function giveFreePlaces(): void
    {
        if (Saas::multiTenant()) {
            Reconcile::afterCommit(Saas::entityOf($this), [$this->leftWorkspace, $this->getAttributes()['workspace_id'] ?? null]);
        }
    }

    /** Locked, as the write that follows does, and past the snapshot of a transaction that began earlier. */
    private function rememberWorkspace(): void
    {
        if (Saas::multiTenant()) {
            $this->leftWorkspace = $this->newQueryWithoutScopes()->whereKey($this->getKey())->lockForUpdate()->toBase()->value('workspace_id');
        }
    }
}
