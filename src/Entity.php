<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Role;

/**
 * An entity type, as the app declared it with Saas::entity().
 *
 * @api
 */
final readonly class Entity
{
    /**
     * @param  class-string<Model>  $model
     * @param  list<EntityAbility>  $member  what members may do
     */
    public function __construct(
        public string $key,
        public string $model,
        public string $label,
        public array $member,
    ) {}

    /** @return list<Role> */
    public function roles(EntityAbility $ability): array
    {
        return match (true) {
            $ability->isOwnersOnly() => [Role::Owner],
            in_array($ability, $this->member, true) => [Role::Member, Role::Admin, Role::Owner],
            default => [Role::Admin, Role::Owner],
        };
    }

    public function isFor(Role $role, EntityAbility $ability, bool $inActiveWorkspace): bool
    {
        return in_array($role, $this->roles($ability), true) && ($inActiveWorkspace || ! $ability->needsActiveWorkspace());
    }

    /**
     * All that count in these workspaces: active or not, but not in the
     * trash. A global scope of the app would hide some.
     *
     * @param  list<mixed>  $workspaces  their ids
     * @return Builder<Model>
     */
    public function existing(array $workspaces): Builder
    {
        $model = new $this->model;
        $trash = self::trashColumn($model);

        return $model->newQueryWithoutScopes()->whereIn('workspace_id', $workspaces)
            ->when($trash !== null, fn (Builder $query) => $query->whereNull((string) $trash));
    }

    /** @return Builder<Model> those without a workspace, trash included */
    public function orphans(): Builder
    {
        return (new $this->model)->newQueryWithoutScopes()->whereNull('workspace_id');
    }

    /** Where this model keeps when it was deleted, or null when it has no trash. */
    public static function trashColumn(Model $model): ?string
    {
        $column = method_exists($model, 'getDeletedAtColumn') ? $model->getDeletedAtColumn() : null;

        return is_string($column) ? $column : null;
    }
}
