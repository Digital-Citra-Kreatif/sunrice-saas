<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Override;
use Sunrice\Saas\Staff\AccessForm;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Staff\StaffPermission;
use Sunrice\Saas\Staff\Usage;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Workspace;

/** @internal */
final class CustomersController
{
    public function index(Request $request): Response
    {
        StaffPermission::ViewCustomers->require($request->user());
        /** @var array{search?: string|null, own?: string|null} $query */
        $query = $request->validate(['search' => ['nullable', 'string', 'max:200'], 'own' => ['nullable', 'in:1']]);
        $search = trim($query['search'] ?? '');
        $own = ($query['own'] ?? null) === '1';

        $customers = Customers::query()
            ->when($search !== '', fn (Builder $users) => Customers::search($users, $search))
            ->when($own, fn (Builder $users) => $users->whereIn($users->getModel()->getQualifiedKeyName(), Override::query()->current()->select('user_id')));
        $customers->orderBy('name')->orderBy($customers->getModel()->getKeyName());

        return Inertia::render('Saas/Customers/Index', [
            'query' => ['search' => $search, 'own' => $own],
            'entities' => self::entities(),
            'customers' => Listing::of($customers, function (Collection $users): array {
                $people = array_values($users->map(Words::person(...))->all());
                $ids = array_column($people, 'id');
                $usage = Usage::of('owner_id', $ids);
                $workspaces = Workspace::query()->whereIn('owner_id', $ids)->get(['owner_id'])->countBy('owner_id');
                $own = Override::query()->current()->whereIn('user_id', $ids)->pluck('user_id')->all();

                return array_map(fn (array $person): array => [
                    ...$person,
                    'workspaces' => $workspaces[$person['id']] ?? 0,
                    'usage' => Usage::row($usage, $person['id']),
                    'own' => in_array($person['id'], $own, true),
                ], $people);
            }),
        ]);
    }

    public function show(Request $request, int $customer): Response
    {
        $staff = $request->user();
        StaffPermission::ViewCustomers->require($staff);
        $user = $this->find($customer);
        $theirs = Workspace::query()->where(fn (Builder $any) => $any->where('owner_id', $customer)
            ->orWhereIn('id', DB::table('saas_members')->where('user_id', $customer)->select('workspace_id')));
        $roles = DB::table('saas_members')->where('user_id', $customer)->pluck('role', 'workspace_id');

        return Inertia::render('Saas/Customers/Show', [
            'customer' => Words::person($user),
            'limits' => $this->limits($customer),
            'features' => $this->features($customer),
            'suggested' => now(Calendar::zone())->addMonth()->toDateString(),
            // Their names are for who may see workspaces.
            'workspaces' => StaffPermission::ViewWorkspaces->isFor($staff) ? Listing::of($theirs->orderBy('name')->orderBy('id'), fn (Collection $page): array => $page->map(fn (Model $workspace): array => [
                'id' => $workspace->getKey(), 'name' => $workspace->getAttribute('name'),
                'role' => $workspace->getAttribute('owner_id') === $customer ? 'owner' : ($roles[$workspace->getKey()] ?? 'member'),
                'state' => Words::state($workspace->getAttribute('inactive_reason')), 'active' => $workspace->getAttribute('inactive_reason') === null,
            ])->all()) : null,
            'may' => [
                'override' => StaffPermission::Override->isFor($staff),
                'log' => $staff?->can('sunrice.activity.view') === true,
            ],
            'self' => Access::id($staff) === $customer,
        ]);
    }

    public function override(Request $request, int $customer, StaffChanges $changes): RedirectResponse
    {
        StaffPermission::Override->require($request->user());
        $changes->override($request->user(), $this->find($customer), $request->all());

        return back()->with('success', __('Saved. What they may have has changed.'));
    }

    public function impact(Request $request, int $customer, StaffChanges $changes): JsonResponse
    {
        StaffPermission::Override->require($request->user());

        return response()->json($changes->overrideImpact($request->user(), $this->find($customer), $request->all()));
    }

    /** @return list<array{key: string, label: string}> */
    public static function entities(): array
    {
        return array_map(fn (string $key): array => ['key' => $key, 'label' => Words::key($key)], array_keys(Saas::entities()));
    }

    private function find(int $id): Model
    {
        return Customers::query()->findOrFail($id);
    }

    /** @return list<array<string, mixed>> */
    private function limits(int $customer): array
    {
        $allowance = new Allowance($customer);
        $workspaces = Workspace::query()->where('owner_id', $customer);
        $usage = Usage::row(Usage::of('owner_id', [$customer]), $customer);
        $usage['workspaces'] = ['total' => $workspaces->count(), 'inUse' => $workspaces->clone()->whereNull('inactive_reason')->count()];
        $own = $this->own($customer);

        return array_map(fn (string $key): array => [
            'key' => $key, 'label' => Words::key($key), 'limit' => $allowance->limit($key), 'free' => $allowance->withoutOverride($key),
            ...$usage[$key], 'own' => $own[$key] ?? null,
        ], ['workspaces', ...array_keys(Saas::entities())]);
    }

    /** @return list<array<string, mixed>> */
    private function features(int $customer): array
    {
        $allowance = new Allowance($customer);
        $settings = app(AccessSettings::class);
        $own = $this->own($customer);

        return array_map(fn (string $key): array => [
            'key' => $key, 'label' => Words::key($key), 'on' => $allowance->allows($key), 'everyone' => AccessForm::feature($settings, $key), 'own' => $own[$key] ?? null,
        ], array_keys(Saas::features()));
    }

    /** @return array<string, array<string, mixed>> what staff decided for them, by key */
    private function own(int $customer): array
    {
        $overrides = Override::query()->current()->where('user_id', $customer)->get();
        $people = app(Panel::class)->getUserModel()::query()->whereKey($overrides->pluck('created_by')->filter()->all())->get();

        return $overrides->mapWithKeys(fn (Override $own): array => [$own->key => [
            'value' => $own->value,
            'until' => $own->expires_at === null ? null : Calendar::day($own->expires_at),
            'reason' => $own->reason,
            'by' => $own->created_by === null ? null : Words::person($people->find($own->created_by))['name'],
            'on' => $own->updated_at === null ? null : Calendar::day($own->updated_at),
        ]])->all();
    }
}
