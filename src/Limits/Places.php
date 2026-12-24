<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use LogicException;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Customer\InCustomerPanel;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * An entity takes a place of the owner of its workspace when it is created,
 * restored or moved there. This decides whether it may, one write at a time
 * for each owner.
 *
 * @internal
 */
final class Places
{
    /**
     * Before the entity is written. Gives what is left to do once it is: to
     * count. Counting first would lock the place in the index where the next
     * customer's goes, and two of them would wait for each other (SPEC 5.3).
     *
     * @param  array<mixed>  $values  the columns about to be written
     * @return (Closure(): void)|null
     */
    public static function claim(Model $entity, array $values): ?Closure
    {
        if (Saas::multiTenant() && $entity->exists && array_key_exists('inactive_reason', $values)) {
            throw new LogicException('The inactive_reason of '.$entity::class.' is changed with '.Activation::class.', never saved.');
        }
        if (! Saas::multiTenant() || ($entity->exists && array_intersect_key($values, ['workspace_id' => 1, (string) Entity::trashColumn($entity) => 1]) === [])) {
            return null;
        }
        $type = Saas::entityOf($entity);
        if ($entity->getConnection()->transactionLevel() === 0) {
            throw new LogicException('Creating, restoring or moving '.$entity::class.' needs a transaction: DB::transaction(fn () => ...). Without one, two at once could both take the last place.');
        }

        [$id, $trashed] = $destination = self::destination($entity, $values);
        self::authorize($type, $entity, $id, $trashed);
        if ($trashed) { // The trash takes no place.
            self::destination($entity, $values, lock: true) === $destination || self::refuse(__('This has just been changed. Please try again.'));
            self::authorize($type, $entity, $id, $trashed, lock: true);

            return null;
        }
        if ($id === null) {
            Readiness::isReady() && self::refuse(__('Choose a workspace.'));

            return null;
        }

        $owner = Workspace::query()->whereKey($id)->value('owner_id');
        [$workspace] = Access::lock(InCustomerPanel::now() ? Auth::user() : null, $id, $owner);
        $workspace ?? throw (new ModelNotFoundException)->setModel(Workspace::class);
        if ($workspace->owner_id !== $owner || self::destination($entity, $values, lock: true) !== $destination) {
            self::refuse(__('This has just been changed. Please try again.')); // Locking another owner now would break the order.
        }
        self::authorize($type, $entity, $id, $trashed, lock: true); // Their role can have ended since the first look.
        $workspace->isActive() || self::refuse(__('This workspace is not in use.'));

        $allowance = new Allowance($owner, locked: true);
        $counted = $entity->exists
            && $type->existing($allowance->workspaces())->whereKey(self::key($entity))->lockForUpdate()->first() !== null;

        return $counted ? null : fn () => $allowance->requireRoom($type->key, 'workspace_id', Auth::user(), written: true);
    }

    /**
     * In the customer panel, whatever form or handler saves it: only where
     * the one who is signed in may add one, or move it, themselves. With
     * $lock as it is now, past the snapshot of the transaction. Inside
     * Saas::only() it stays in there, whatever panel this is and whoever saves it.
     */
    private static function authorize(Entity $type, Model $entity, mixed $to, bool $trashed, bool $lock = false): void
    {
        if (! InCustomerPanel::now() && ! Scope::isOn()) {
            return;
        }
        $from = $entity->exists ? $entity->newQueryWithoutScopes()->whereKey(self::key($entity))->toBase()->when($lock, fn (Query $query) => $query->lockForUpdate())->value('workspace_id') : $to;
        $isChosen = $trashed && $entity->exists ? Scope::has($type->key, self::key($entity)) : Scope::allows($type->key, EntityAbility::Create);
        if (! Scope::holds($from) || ! Scope::holds($to) || ! $isChosen) {
            throw (new ModelNotFoundException)->setModel($entity::class);
        }
        $moves = $from != $to; // One of them can be the text of a form.
        if (! InCustomerPanel::now() || $to === null || ($trashed && $entity->exists && ! $moves)) {
            return; // The first is refused below, the second is a delete.
        }
        foreach ($moves ? [$from, $to] : [$to] as $id) {
            [$workspace, $role] = $lock ? Access::lock(Auth::user(), $id) : [$found = Workspace::query()->whereKey($id)->first(), Access::role(Auth::user(), $found)];
            if ($workspace === null || $role === null) {
                throw (new ModelNotFoundException)->setModel(Workspace::class);
            }
            $type->isFor($role, $moves ? EntityAbility::Move : EntityAbility::Create, $workspace->isActive()) || throw new AuthorizationException;
        }
    }

    /**
     * The workspace it will be in, and whether in the trash. What isn't
     * written stays as the database has it: the model may be long out of date.
     *
     * @param  array<mixed>  $values
     * @return array{mixed, bool}
     */
    private static function destination(Model $entity, array $values, bool $lock = false): array
    {
        $trash = Entity::trashColumn($entity);
        if ($entity->exists) {
            $values += (array) $entity->newQueryWithoutScopes()->toBase()->where($entity->getKeyName(), self::key($entity))
                ->when($lock, fn (Query $query) => $query->lockForUpdate())->first();
        }

        return [$values['workspace_id'] ?? null, $trash !== null && ($values[$trash] ?? null) !== null];
    }

    /** The key it is saved under, as Laravel does. */
    private static function key(Model $entity): mixed
    {
        return $entity->getRawOriginal($entity->getKeyName()) ?? $entity->getKey();
    }

    private static function refuse(string $why): never
    {
        throw ValidationException::withMessages(['workspace_id' => $why]);
    }
}
