<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Credit;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Override;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Staff\AccessForm;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Staff\Products;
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
        /** @var array{search?: string|null, show?: string|null} $query */
        $query = $request->validate(['search' => ['nullable', 'string', 'max:200'], 'show' => ['nullable', Rule::in(['own', 'held', ...array_column(SubscriptionStatus::cases(), 'value')])]]);
        $search = trim($query['search'] ?? '');
        $show = $query['show'] ?? null;

        $customers = Customers::query()
            ->when($search !== '', fn (Builder $users) => Customers::search($users, $search))
            ->when($show !== null, fn (Builder $users) => $users->whereIn($users->getModel()->getQualifiedKeyName(), (match ($show) {
                'own' => self::decided(),
                'held' => Customers::held(),
                default => Subscription::query()->where('status', $show),
            })->select('user_id')));
        $customers->orderBy('name')->orderBy($customers->getModel()->getKeyName());

        return Inertia::render('Saas/Customers/Index', [
            'query' => ['search' => $search, 'show' => $show],
            // Only while there can be any.
            'holds' => Subscription::holds(),
            'entities' => self::entities(),
            'customers' => Listing::of($customers, function (Collection $users): array {
                $people = array_values($users->map(Words::person(...))->all());
                $ids = array_column($people, 'id');
                $usage = Usage::of('owner_id', $ids);
                $workspaces = Workspace::query()->whereIn('owner_id', $ids)->get(['owner_id'])->countBy('owner_id');
                $own = self::decided()->whereIn('user_id', $ids)->pluck('user_id')->all();
                $plans = Subscription::query()->whereIn('user_id', $ids)->get(['user_id', 'product_id', 'status'])->keyBy('user_id');
                $names = Product::query()->whereKey($plans->pluck('product_id')->unique()->all())->pluck('name', 'id');

                return array_map(fn (array $person): array => [
                    ...$person,
                    'workspaces' => $workspaces[$person['id']] ?? 0,
                    'usage' => Usage::row($usage, $person['id']),
                    'own' => in_array($person['id'], $own, true),
                    'plan' => $names[$plans[$person['id']]->product_id ?? 0] ?? null,
                    'status' => $plans[$person['id']]->status ?? null,
                ], $people);
            }),
        ]);
    }

    public function show(Request $request, int $customer): Response
    {
        $staff = $request->user();
        StaffPermission::ViewCustomers->require($staff);
        $user = $this->find($customer);
        $roles = DB::table('saas_members')->where('user_id', $customer)->pluck('role', 'workspace_id');
        // By their ids, so that both are found by an index: with a query in it this reads every workspace.
        $theirs = Workspace::query()->where(fn (Builder $any) => $any->where('owner_id', $customer)->orWhereIn('id', $roles->keys()));
        $plan = Subscription::of($customer);
        $name = $plan === null ? null : Product::query()->find($plan->product_id)?->name;
        // What their plan says something about, for the rows that go by it.
        $by = $plan !== null && in_array($plan->status, SubscriptionStatus::running(), true) ? array_map(fn (): ?string => $name, $plan->includes) : [];
        $own = $this->own($customer);
        $open = Invoices::purchase($customer);
        $left = fn (?CarbonImmutable $until): ?string => $until === null || Calendar::daysBetween(now(), $until) < 1 ? null : Calendar::day($until);
        $may = fn (StaffPermission $permission): bool => $permission->isFor($staff);

        return Inertia::render('Saas/Customers/Show', [
            'customer' => Words::person($user),
            'plan' => $plan === null ? null : [
                'name' => $name, 'interval' => $plan->interval->value, 'status' => $plan->status->value,
                'end' => $plan->ends_at === null ? null : Calendar::day($plan->ends_at),
                'graceEnd' => $plan->grace_ends_at === null ? null : Calendar::day($plan->grace_ends_at),
                'next' => $plan->next_product_id ?? $plan->product_id, 'nextInterval' => ($plan->next_interval ?? $plan->interval)->value,
                'chosen' => $plan->next_product_id === null ? null : Product::query()->find($plan->next_product_id)?->name,
                'then' => $plan->then((new Allowance($customer))->graceDays()), 'cancelled' => $plan->cancelled_at !== null,
                // What staff would take away. Today is used.
                'paid' => $left(Credit::until($plan)), 'nextPaid' => $left($plan->nextEnd()),
            ],
            'open' => $open === null ? null : ['number' => $open->number, 'plan' => $open->product['name'], 'waits' => Payment::query()->where('invoice_id', $open->id)->waiting()->exists()],
            'plansOff' => ! app(PlanSettings::class)->plans,
            'version' => Subscription::version($plan),
            'products' => $may(StaffPermission::Plan) || $may(StaffPermission::Status) || $may(StaffPermission::CreateInvoices) ? Products::choices() : [],
            'grace' => ['days' => (new Allowance($customer))->graceDays(), 'everyone' => app(PlanSettings::class)->graceDays, 'own' => $own['grace_days'] ?? null],
            'limits' => $this->limits($customer, $own, $by),
            'features' => $this->features($customer, $own, $by),
            'invoices' => ! Readiness::hasInvoices() || ! $may(StaffPermission::ViewInvoices) ? null : Paper::rows(Invoice::query()->where('user_id', $customer)->latest('id')->limit(5)->get()),
            'suggested' => now(Calendar::zone())->addMonth()->toDateString(),
            // Their names are for who may see workspaces.
            'workspaces' => $may(StaffPermission::ViewWorkspaces) ? Listing::of($theirs->orderBy('name')->orderBy('id'), fn (Collection $page): array => $page->map(fn (Model $workspace): array => [
                'id' => $workspace->getKey(), 'name' => $workspace->getAttribute('name'),
                'role' => $workspace->getAttribute('owner_id') === $customer ? 'owner' : ($roles[$workspace->getKey()] ?? 'member'),
                'state' => Words::state($workspace->getAttribute('inactive_reason')), 'active' => $workspace->getAttribute('inactive_reason') === null,
            ])->all()) : null,
            'may' => [
                'override' => $may(StaffPermission::Override), 'plan' => $may(StaffPermission::Plan), 'dates' => $may(StaffPermission::Dates),
                'status' => $may(StaffPermission::Status), 'grace' => $may(StaffPermission::Grace),
                'invoice' => $may(StaffPermission::CreateInvoices) && OwnInvoices::canPay(),
                'log' => $staff?->can('sunrice.activity.view') === true,
            ],
            'self' => Access::id($staff) === $customer,
        ]);
    }

    public function override(Request $request, int $customer, StaffChanges $changes): RedirectResponse
    {
        StaffPermission::forOverride($request->input('key'))->require($request->user());
        $changes->override($request->user(), $this->find($customer), $request->all());

        return back()->with('success', __('Saved. What they may have has changed.'));
    }

    public function impact(Request $request, int $customer, StaffChanges $changes): JsonResponse
    {
        StaffPermission::forOverride($request->input('key'))->require($request->user());

        return response()->json($changes->overrideImpact($request->user(), $this->find($customer), $request->all()));
    }

    /** @param  'plan'|'status'|'dates'  $what */
    public function plan(Request $request, int $customer, string $what, StaffChanges $changes): RedirectResponse
    {
        StaffPermission::forPlan($what)->require($request->user());
        $changes->plan($request->user(), $this->find($customer), $what, $request->all());

        return back()->with('success', __('Saved. What they may have has changed.'));
    }

    /** @param  'plan'|'status'|'dates'  $what */
    public function planImpact(Request $request, int $customer, string $what, StaffChanges $changes): JsonResponse
    {
        StaffPermission::forPlan($what)->require($request->user());

        return response()->json($changes->planImpact($request->user(), $this->find($customer), $what, $request->all()));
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

    /** @return Builder<Override> what staff decided of limits and features: the days of grace are of a plan */
    private static function decided(): Builder
    {
        return Override::query()->current()->where('key', '!=', 'grace_days');
    }

    /**
     * @param  array<string, array<string, mixed>>  $own
     * @param  array<string, string|null>  $by  the name of their plan, by key
     * @return list<array<string, mixed>>
     */
    private function limits(int $customer, array $own, array $by): array
    {
        $allowance = new Allowance($customer);
        $workspaces = Workspace::query()->where('owner_id', $customer);
        $usage = Usage::row(Usage::of('owner_id', [$customer]), $customer);
        $usage['workspaces'] = ['total' => $workspaces->count(), 'inUse' => $workspaces->clone()->whereNull('inactive_reason')->count()];

        return array_map(fn (string $key): array => [
            'key' => $key, 'label' => Words::key($key), 'limit' => $allowance->limit($key), 'free' => $allowance->withoutOverride($key),
            ...$usage[$key] ?? ['total' => $used = $allowance->used($key), 'inUse' => $used], 'own' => $own[$key] ?? null, 'plan' => $by[$key] ?? null, ...Words::monthly($key),
        ], Allowance::limits());
    }

    /**
     * @param  array<string, array<string, mixed>>  $own
     * @param  array<string, string|null>  $by
     * @return list<array<string, mixed>>
     */
    private function features(int $customer, array $own, array $by): array
    {
        $allowance = new Allowance($customer);
        $settings = app(AccessSettings::class);

        return array_map(fn (string $key): array => [
            'key' => $key, 'label' => Words::key($key), 'on' => $allowance->allows($key), 'free' => $allowance->withoutOverride($key) === 1,
            'off' => AccessForm::feature($settings, $key) === 'off', 'own' => $own[$key] ?? null, 'plan' => $by[$key] ?? null,
        ], array_keys(Saas::features()));
    }

    /** @return array<string, array<string, mixed>> what staff decided for them, by key */
    private function own(int $customer): array
    {
        $overrides = Override::query()->current()->where('user_id', $customer)->get()->each(fn (Override $own) => $own->resume());
        $people = app(Panel::class)->getUserModel()::query()->whereKey($overrides->pluck('created_by')->filter()->all())->get();

        return $overrides->mapWithKeys(fn (Override $own): array => [$own->key => [
            'value' => $own->value,
            'until' => $own->expires_at === null ? null : Calendar::day($own->expires_at),
            'reason' => $own->reason,
            'by' => $own->created_by === null ? null : Words::person($people->find($own->created_by))['name'],
            'on' => $own->created_at === null ? null : Calendar::day($own->created_at),
        ]])->all();
    }
}
