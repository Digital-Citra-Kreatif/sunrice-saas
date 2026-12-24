<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * Customers switching a workspace or an entity off and on, as often as they
 * like: there is never more in use than the owner may have. Who can't see it
 * gets a ModelNotFoundException, who may not switch it an
 * AuthorizationException.
 *
 * @api
 */
final class Activation
{
    /** Needs room among what is in use. What staff switched off stays off. */
    public function switchOn(?Authenticatable $actor, Model $item): void
    {
        $this->change($actor, $item, true, function (Model $item, ?string $reason, Workspace $workspace) use ($actor): void {
            $isOwner = Access::id($actor) === $workspace->owner_id;
            if ($reason === null) {
                return;
            }
            if ($reason === InactiveReason::Staff->value) {
                throw ValidationException::withMessages(['active' => $isOwner
                    ? __('Our staff switched this off. Please contact us.')
                    : __('This is not in use. Ask the owner.')]);
            }

            (new Allowance($workspace->owner_id, locked: true))->requireRoomInUse($item instanceof Workspace ? 'workspaces' : Saas::entityOf($item)->key, $isOwner);
            Reconcile::set($item::class, [$item->getKey()], null);
        });
    }

    /** It stays off until someone switches it on. */
    public function switchOff(?Authenticatable $actor, Model $item): void
    {
        $this->change($actor, $item, false, function (Model $item, ?string $reason): void {
            if ($reason === null) {
                Reconcile::set($item::class, [$item->getKey()], InactiveReason::Choice);
            } elseif (in_array($reason, InactiveReason::automatic(), true)) {
                $item->newQueryWithoutScopes()->whereKey($item->getKey())->toBase()->update(['inactive_reason' => InactiveReason::Choice->value]);
            }
        });
    }

    /** @param  Closure(Model, string|null, Workspace): void  $change  given the locked item, why it is inactive, and its locked workspace */
    private function change(?Authenticatable $actor, Model $item, bool $on, Closure $change): void
    {
        DB::transaction(function () use ($actor, $item, $on, $change): void {
            $missing = (new ModelNotFoundException)->setModel($item::class);
            $type = $item instanceof Workspace ? null : Saas::entityOf($item);
            $id = $type === null ? $item->getKey() : $item->newQueryWithoutScopes()->whereKey($item->getKey())->toBase()->value('workspace_id');
            $owner = Workspace::query()->whereKey($id)->value('owner_id');

            [$workspace, $role] = Access::lock($actor, $id, $owner);
            $locked = $type === null ? $workspace : $type->existing([(int) $workspace?->id])->whereKey($item->getKey())->lockForUpdate()->first();
            if ($workspace === null || $role === null || $locked === null || ($type !== null && (! in_array($role, $type->roles(EntityAbility::View), true) || ! Scope::has($type->key, $item->getKey())))) {
                throw $missing;
            }
            $ability = $on ? EntityAbility::Create : EntityAbility::Delete;
            $may = $type === null ? Ability::Activate->isFor($role, $workspace->isActive()) : $type->isFor($role, $ability, $workspace->isActive());
            $may || throw new AuthorizationException;
            if ($workspace->owner_id !== $owner) {
                throw ValidationException::withMessages(['active' => __('This has just been changed. Please try again.')]);
            }

            $reason = $locked->getAttributes()['inactive_reason'] ?? null;
            $change($locked, is_string($reason) ? $reason : null, $workspace);
            if ($type === null) {
                Reconcile::owner($owner, workspaces: false); // What is in it goes and comes with it.
            }
        }, 3);
    }
}
