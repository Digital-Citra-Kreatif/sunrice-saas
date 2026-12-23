<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Staff\StaffPermission;
use Sunrice\Saas\Staff\Usage;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Workspace;

/** @internal */
final class WorkspacesController
{
    public function index(Request $request): Response
    {
        StaffPermission::ViewWorkspaces->require($request->user());
        /** @var array{search?: string|null, state?: string|null} $query */
        $query = $request->validate(['search' => ['nullable', 'string', 'max:200'], 'state' => ['nullable', 'in:on,off']]);
        $search = trim($query['search'] ?? '');
        $state = $query['state'] ?? null;

        $workspaces = Workspace::query()->with('owner')->withCount(['members as others' => fn (Builder $members) => $members->whereNotNull('user_id')])
            ->when($search !== '', fn (Builder $all) => $all->where(fn (Builder $either) => $either
                ->whereAny(['name', 'slug'], 'like', Customers::like($search))
                ->orWhereHas('owner', fn (Builder $owner) => Customers::search($owner, $search))))
            ->when($state !== null, fn (Builder $all) => $all->whereNull('inactive_reason', not: $state === 'off'))
            ->orderBy('name')->orderBy('id');

        return Inertia::render('Saas/Workspaces/Index', [
            'query' => ['search' => $search, 'state' => $state],
            'entities' => CustomersController::entities(),
            'workspaces' => Listing::of($workspaces, function (Collection $page): array {
                /** @var Collection<int, Workspace> $page */
                $ids = array_values($page->map(fn (Workspace $workspace): int => $workspace->id)->all());
                $usage = Usage::of('id', $ids);

                return $page->map(fn (Workspace $workspace): array => [
                    ...self::workspace($workspace), 'people' => 1 + (is_numeric($others = $workspace->getAttribute('others')) ? (int) $others : 0), 'usage' => Usage::row($usage, $workspace->id),
                ])->all();
            }),
        ]);
    }

    public function show(Request $request, Workspace $workspace): Response
    {
        $staff = $request->user();
        StaffPermission::ViewWorkspaces->require($staff);
        $members = $workspace->members()->with('user')->getQuery()->orderByRaw('case when user_id is null then 1 else 0 end')->orderBy('id');

        return Inertia::render('Saas/Workspaces/Show', [
            'workspace' => [...self::workspace($workspace), 'staff' => $workspace->inactive_reason === InactiveReason::Staff->value],
            'people' => Listing::of($members, fn (Collection $page): array => $page->map(fn (Member $member): array => [
                'id' => $member->id, 'role' => $member->role->value, 'invited' => $member->user_id === null,
                ...($member->user_id === null ? ['name' => $member->email, 'email' => ''] : array_diff_key(Words::person($member->user), ['id' => 1])),
            ])->all(), 'people'),
            'entities' => array_values(array_map(fn (Entity $entity): array => [
                'key' => $entity->key, 'label' => Words::key($entity->key),
                ...Listing::of($entity->existing([$workspace->id])->orderBy((new $entity->model)->getKeyName()), fn (Collection $page): array => $page->map(fn (Model $item): array => [
                    'id' => $item->getKey(), 'title' => Words::title($item), 'state' => Words::state($item->getAttributes()['inactive_reason']),
                    'active' => $item->getAttributes()['inactive_reason'] === null, 'staff' => $item->getAttributes()['inactive_reason'] === InactiveReason::Staff->value,
                ])->all(), $entity->key.'_page'),
            ], Saas::entities())),
            'may' => [
                'switch' => StaffPermission::SwitchWorkspaces->isFor($staff),
                'transfer' => StaffPermission::Transfer->isFor($staff),
                'customers' => StaffPermission::ViewCustomers->isFor($staff),
                'log' => $staff?->can('sunrice.activity.view') === true,
            ],
            'self' => Access::id($staff) === $workspace->owner_id,
        ]);
    }

    public function switch(Request $request, Workspace $workspace, StaffChanges $changes): RedirectResponse
    {
        return $this->switched($request, $workspace, $changes);
    }

    public function switchItem(Request $request, Workspace $workspace, string $entity, string $item, StaffChanges $changes): RedirectResponse
    {
        StaffPermission::SwitchWorkspaces->require($request->user());
        $type = Saas::entities()[$entity] ?? abort(404);

        return $this->switched($request, $type->existing([$workspace->id])->findOrFail($item), $changes);
    }

    public function transfer(Request $request, Workspace $workspace, StaffChanges $changes): RedirectResponse
    {
        $changes->transfer($request->user(), $workspace, $request->all());

        return back()->with('success', __('The workspace has a new owner.'));
    }

    public function transferImpact(Request $request, Workspace $workspace, StaffChanges $changes): JsonResponse
    {
        return response()->json($changes->transferImpact($request->user(), $workspace, $request->all()));
    }

    private function switched(Request $request, Model $item, StaffChanges $changes): RedirectResponse
    {
        StaffPermission::SwitchWorkspaces->require($request->user());
        $on = $request->validate(['on' => ['required', 'boolean:strict']])['on'] === true;
        $inUse = $changes->switch($request->user(), $item, $on, $request->all());

        return back()->with('success', match (true) {
            ! $on => __('Switched off. Only staff can switch it on again.'),
            $inUse => __('Switched on.'),
            default => __('No longer switched off by staff. It comes back when the owner has room for it.'),
        });
    }

    /** @return array<string, mixed> */
    private static function workspace(Workspace $workspace): array
    {
        return [
            'id' => $workspace->id, 'name' => $workspace->name, 'owner' => Words::person($workspace->owner),
            'state' => Words::state($workspace->inactive_reason), 'active' => $workspace->isActive(),
        ];
    }
}
