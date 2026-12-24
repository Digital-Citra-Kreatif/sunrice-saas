<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Panel;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Scope;

/**
 * What there is in somebody's workspaces, by entity type, and its pages in
 * the panel. Only the types their role sees.
 *
 * @internal
 */
final class Things
{
    /**
     * @param  int|null  $workspace  in this one only
     * @return list<array{key: string, label: string, total: int, inUse: int, list: string|null, create: string|null}>
     */
    public static function of(?Authenticatable $user, ?int $workspace = null): array
    {
        $things = [];
        foreach (Saas::entities() as $key => $entity) {
            $here = fn (EntityAbility $ability): array => array_filter(Reach::where($user, $entity, $ability), fn (int $id): bool => $workspace === null || $id === $workspace, ARRAY_FILTER_USE_KEY);
            if ($here(EntityAbility::View) === []) {
                continue;
            }
            $all = $entity->existing(array_keys($here(EntityAbility::View)));
            Scope::narrowToThings($all, $key, $all->getModel()->getQualifiedKeyName());
            $resource = self::resource($entity);
            $create = $here(EntityAbility::Create) !== [] && $resource !== null && $user instanceof Authorizable && $resource::can($user, EntityAbility::Create->value);

            $things[] = [
                'key' => $key,
                'label' => __($entity->label),
                'total' => (clone $all)->count(),
                'inUse' => $all->whereNull('inactive_reason')->count(),
                'list' => $resource === null ? null : self::url($resource, 'index', $workspace),
                'create' => $create ? self::url($resource, 'create') : null,
            ];
        }

        return $things;
    }

    /** @return class-string<CustomerResource>|null the app's screen for this type, if it has one */
    private static function resource(Entity $entity): ?string
    {
        foreach (app(Panel::class)->getResources() as $resource) {
            if (is_subclass_of($resource->class, CustomerResource::class) && $resource->class::model() === $entity->model) {
                return $resource->class;
            }
        }

        return null;
    }

    /** @param  class-string<CustomerResource>  $resource */
    private static function url(string $resource, string $page, ?int $workspace = null): ?string
    {
        $route = 'sunrice.'.CustomerPanelProvider::ID.'.'.str_replace('/', '.', $resource::path()).'.'.$page;

        return Route::has($route) ? route($route, $workspace === null ? [] : ['filters' => ['workspace_id' => [$workspace]]]) : null;
    }
}
