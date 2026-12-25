<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\Customer\State;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * What somebody uses of their own limits, in the workspaces they own. Those
 * of others, where they are a member, count for the owner and say nothing here.
 *
 * @internal
 */
final class UsageController
{
    public function __invoke(Request $request): Response
    {
        abort_if(Scope::isOn(), 404); // It is about all they own.
        $allowance = new Allowance(Access::id($request->user()));
        $owned = $allowance->workspaces();
        $all = ['workspaces' => Workspace::query()->whereKey($owned), ...array_map(fn ($entity): Builder => $entity->existing($owned), Saas::entities())];

        $usage = array_map(fn (string $key, Builder $items): array => [
            'key' => $key, 'label' => Words::key($key), 'limit' => $allowance->limit($key), 'total' => (clone $items)->count(),
            'inUse' => (clone $items)->whereNull('inactive_reason')->count(),
            'waiting' => Listing::of((clone $items)->whereNotNull('inactive_reason')->orderBy($items->getModel()->getKeyName()), fn (Collection $page): array => $page->map(fn (Model $item): array => [
                'id' => $item->getKey(), 'title' => Words::title($item), 'why' => State::of($item->getAttributes()['inactive_reason'], Role::Owner)['why'],
            ])->all(), $key.'_page'),
        ], array_keys($all), $all);

        return Inertia::render('Saas/Usage', ['usage' => $usage, 'amounts' => array_map(fn (string $key): array => [
            'key' => $key, 'label' => Words::key($key), 'limit' => $allowance->limit($key), 'used' => $allowance->used($key), 'again' => Calendar::day(Calendar::month(1)),
        ], array_keys(Saas::amounts())), 'plans' => OwnPlan::shop()]);
    }
}
