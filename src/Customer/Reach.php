<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Illuminate\Contracts\Auth\Authenticatable;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Http\Customer\InCustomerPanel;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * One workspace somebody belongs to now, and as what.
 *
 * @internal
 */
final readonly class Reach
{
    private function __construct(public int $id, public string $name, public Role $role, public bool $active) {}

    /**
     * All of them, with one query: a list asks for every row.
     *
     * @return array<int, self> by the id of the workspace, in the order of their names
     */
    public static function of(?Authenticatable $user): array
    {
        $id = Access::id($user);

        return InCustomerPanel::once('reach '.serialize($id).Scope::key(), function () use ($user, $id): array {
            $reached = [];
            $workspaces = Workspace::query()->accessibleTo($user)->orderBy('name')->orderBy('id')
                ->with(['members' => fn ($members) => $members->where('user_id', $id)])->get();
            foreach ($workspaces as $workspace) {
                $role = $workspace->owner_id === $id ? Role::Owner : $workspace->members->first(fn (Member $member): bool => $member->role !== Role::Owner)?->role;
                if ($role !== null) {
                    $reached[$workspace->id] = new self($workspace->id, $workspace->name, $role, $workspace->isActive());
                }
            }

            return $reached;
        });
    }

    /**
     * Those where they may do this with entities of this type.
     *
     * @return array<int, string> the names by id
     */
    public static function where(?Authenticatable $user, Entity $entity, EntityAbility $ability): array
    {
        $allowed = array_filter(self::of($user), fn (self $reach): bool => $entity->isFor($reach->role, $ability, $reach->active));

        return array_map(fn (self $reach): string => $reach->name, $allowed);
    }
}
