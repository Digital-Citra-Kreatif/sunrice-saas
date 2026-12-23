<?php

declare(strict_types=1);

use Illuminate\Auth\GenericUser;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/** Belongs to users too, but isn't the app's user model. */
class OtherAccount extends Authenticatable
{
    protected $table = 'users';
}

class Portfolio extends User
{
    protected $table = 'users';

    public function sitesOf(User $user)
    {
        return $this->hasMany(Site::class, 'name', 'name')->accessibleTo($user);
    }
}

beforeEach(function () {
    $this->ana = user('Ana');
    $this->bakery = workspaces()->create($this->ana, 'Bakery');
    $this->budi = user('Budi');
    $this->garage = workspaces()->create($this->budi, 'Garage');
    [$this->bread, $this->cars] = [site('Bread', $this->bakery), site('Cars', $this->garage)];
    orphan('Orphan');
    $this->names = fn ($query): array => $query->get()->pluck('name')->sort()->values()->all();
});

it('returns nothing without a person', function (Closure $user) {
    $user = $user->call($this);

    expect(Site::query()->accessibleTo($user)->withTrashed()->count())->toBe(0)
        ->and(Site::query()->accessibleTo($user)->orWhereNotNull('sites.id')->count())->toBe(0)
        ->and(Workspace::query()->accessibleTo($user)->count())->toBe(0)
        ->and($this->bakery->roleOf($user))->toBeNull();
})->with([
    'null' => [fn () => null],
    'a new user' => [fn () => new User],
    'an unsaved user with a real id' => [fn () => (new User)->forceFill(['id' => $this->ana->id, 'email_verified_at' => now()])],
    'a deleted user' => [function () {
        $copy = user('Citra');
        $user = User::query()->find($copy->id);
        $copy->delete();

        return $user;
    }],
    'not a model' => [fn () => new GenericUser(['id' => $this->ana->id])],
    'another model with the same id' => [fn () => OtherAccount::query()->find($this->ana->id)],
]);

it('stays within the workspaces whatever is added to the query', function (Closure $build) {
    expect(($this->names)($build->call($this, Site::query())))->toBe(['Bread']);
})->with([
    'alone' => [fn ($q) => $q->accessibleTo($this->ana)],
    'orWhere after' => [fn ($q) => $q->accessibleTo($this->ana)->where('name', 'x')->orWhere('name', 'like', '%')],
    'orWhere before' => [fn ($q) => $q->where('name', 'x')->orWhere('name', 'like', '%')->accessibleTo($this->ana)],
    'orWhereNull on the workspace' => [fn ($q) => $q->accessibleTo($this->ana)->orWhereNull('workspace_id')],
    'orWhere with the other workspace' => [fn ($q) => $q->accessibleTo($this->ana)->orWhere('workspace_id', $this->garage->id)],
    'orWhereRaw' => [fn ($q) => $q->accessibleTo($this->ana)->orWhereRaw('1 = 1')],
    'orWhereHas' => [fn ($q) => $q->accessibleTo($this->ana)->orWhereHas('workspace')],
    'trash, with orWhere' => [fn ($q) => $q->withTrashed()->accessibleTo($this->ana)->orWhereNotNull('sites.id')],
    'a join' => [fn ($q) => $q->accessibleTo($this->ana)->join('saas_workspaces', 'saas_workspaces.id', '=', 'sites.workspace_id')->select('sites.*')->orWhereNotNull('saas_workspaces.id')],
    'a join on everything' => [fn ($q) => $q->accessibleTo($this->ana)->join('saas_workspaces', fn ($join) => $join->on('sites.workspace_id', '=', 'saas_workspaces.id')->orWhereRaw('1 = 1'))->select('sites.*')->distinct()],
    'a second person, who sees nothing here' => [fn ($q) => $q->accessibleTo($this->ana)->accessibleTo($this->ana)],
    'whereHas from the workspace' => [fn ($q) => $q->whereHas('workspace', fn ($w) => $w->accessibleTo($this->ana)->orWhereNotNull('saas_workspaces.id'))],
]);

it('finds no one else\'s by id, count, chunk or aggregate', function () {
    $mine = fn () => Site::query()->accessibleTo($this->ana);

    expect($mine()->find($this->cars->id))->toBeNull()
        ->and(($this->names)($mine()->orWhere('id', $this->cars->id)))->toBe(['Bread'])
        ->and($mine()->count())->toBe(1)
        ->and($mine()->max('id'))->toBe($this->bread->id)
        ->and($mine()->paginate(10)->total())->toBe(1)
        ->and($mine()->lazyById()->count())->toBe(1)
        ->and($mine()->accessibleTo($this->budi)->count())->toBe(0);
});

it('finds the trash of their own workspaces only', function () {
    $this->bread->delete();
    $this->cars->delete();

    expect(Site::query()->accessibleTo($this->ana)->count())->toBe(0)
        ->and(($this->names)(Site::query()->accessibleTo($this->ana)->withTrashed()))->toBe(['Bread'])
        ->and(($this->names)(Site::query()->onlyTrashed()->accessibleTo($this->ana)->orWhereNotNull('sites.id')))->toBe(['Bread']);
});

it('narrows eager loading, counts and relations', function () {
    $sites = Site::query()->with(['workspace' => fn ($w) => $w->accessibleTo($this->ana)->orWhereNotNull('id')])->orderBy('name')->get();
    expect($sites->map(fn ($site) => $site->workspace?->name)->all())->toBe(['Bakery', null, null]);

    $counted = Site::query()->withCount(['workspace' => fn ($w) => $w->accessibleTo($this->ana)])->orderBy('name')->get();
    expect($counted->map(fn ($site) => (int) $site->workspace_count)->all())->toBe([1, 0, 0]);
});

it('narrows a relation that is defined with it', function () {
    // Laravel keeps only the wheres of such a relation in whereHas().
    User::query()->whereKey($this->ana->id)->update(['name' => 'Cars']);
    Portfolio::resolveRelationUsing('sites', fn ($portfolio) => $portfolio->sitesOf($this->ana));

    expect(Portfolio::query()->whereHas('sites')->count())->toBe(0);

    Portfolio::resolveRelationUsing('sites', fn ($portfolio) => $portfolio->sitesOf($this->budi));
    expect(Portfolio::query()->whereHas('sites')->count())->toBe(1);
});

it('breaks a mass change through the narrowed query, rather than widening it', function (Closure $change) {
    $failed = false;
    try {
        DB::transaction(fn () => $change(Site::query()->accessibleTo($this->ana)->orWhereNotNull('id')));
    } catch (Throwable) {
        $failed = true;
    }

    expect($failed)->toBeTrue()
        ->and($this->cars->refresh()->name)->toBe('Cars')
        ->and($this->cars->trashed())->toBeFalse();
})->with([
    'update' => [fn ($query) => $query->update(['name' => 'Hacked'])],
    'delete' => [fn ($query) => $query->delete()],
    'forceDelete' => [fn ($query) => $query->forceDelete()],
    'increment' => [fn ($query) => $query->increment('workspace_id')],
    'base update' => [fn ($query) => $query->toBase()->update(['name' => 'Hacked'])],
    'base delete' => [fn ($query) => $query->toBase()->delete()],
]);

it('counts a removal, a transfer and a lost verification from the next check', function () {
    $citra = user('Citra');
    $row = admit($citra, $this->bakery);
    $prepared = Site::query()->accessibleTo($citra);
    $sees = fn (User $user): array => [Site::query()->accessibleTo($user)->count(), $this->bakery->roleOf($user)?->value];
    expect($sees($citra))->toBe([1, 'member']);

    // The model in memory still says verified, as in a running job.
    User::query()->whereKey($citra->id)->update(['email_verified_at' => null]);
    expect($sees($citra))->toBe([0, null]);
    User::query()->whereKey($citra->id)->update(['email_verified_at' => now()]);
    expect($sees($citra))->toBe([1, 'member']);

    workspaces()->transfer($this->ana, $this->bakery, $row);
    expect($sees($citra))->toBe([1, 'owner'])->and($sees($this->ana))->toBe([1, 'admin']);

    workspaces()->leave($this->ana, $this->bakery);
    expect($sees($this->ana))->toBe([0, null]);

    // A query built before the removal, and run after it.
    workspaces()->transfer($citra, $this->bakery, admit($this->ana, $this->bakery->refresh()));
    workspaces()->leave($citra, $this->bakery);
    expect($prepared->count())->toBe(0);
});

it('takes only entity models that use the trait', function (string $key, string $model) {
    Saas::entity($key, $model);
})->with([
    'no trait' => ['people', User::class],
    'no model' => ['things', stdClass::class],
    'no class' => ['things', 'Nope'],
    'a key twice' => ['sites', Site::class],
    'the reserved key' => ['workspaces', Site::class],
])->throws(InvalidArgumentException::class);
