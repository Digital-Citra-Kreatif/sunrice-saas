<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\AssertionFailedError;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Testing\Isolation;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

function isolation(): Isolation
{
    return Isolation::make()->entity('sites', fn (Workspace $workspace, string $name) => site($name, $workspace));
}

/** The id of someone's row in a workspace, or one that doesn't exist. */
function rowWith(Workspace $workspace, Role $role): int
{
    return $workspace->members()->whereNotNull('user_id')->where('role', $role)->value('id') ?? 0;
}

/** Every public way to change who belongs to a workspace. */
function membershipActions(): array
{
    return [
        'invite' => [Ability::Invite, fn (?User $user, Workspace $w) => workspaces()->invite($user, $w, 'new@example.com')],
        'invite an admin' => [Ability::GiveAdmin, fn (?User $user, Workspace $w) => workspaces()->invite($user, $w, 'new@example.com', Role::Admin)],
        'changeRole' => [Ability::RemoveAdmin, fn (?User $user, Workspace $w) => workspaces()->changeRole($user, $w, rowWith($w, Role::Admin), Role::Member)],
        'changeRole to admin' => [Ability::GiveAdmin, fn (?User $user, Workspace $w) => workspaces()->changeRole($user, $w, rowWith($w, Role::Member), Role::Admin)],
        'remove' => [Ability::RemoveMember, fn (?User $user, Workspace $w) => workspaces()->remove($user, $w, rowWith($w, Role::Member))],
        'remove an admin' => [Ability::RemoveAdmin, fn (?User $user, Workspace $w) => workspaces()->remove($user, $w, rowWith($w, Role::Admin))],
        'leave' => [Ability::Leave, fn (?User $user, Workspace $w) => workspaces()->leave($user, $w)],
        'transfer' => [Ability::Transfer, fn (?User $user, Workspace $w) => workspaces()->transfer($user, $w, rowWith($w, Role::Member))],
    ];
}

it('keeps workspaces, people, entities and every action apart', function () {
    $isolation = isolation()
        ->read('people', fn (?User $user) => Member::query()->accessibleTo($user)->with('workspace')->get())
        ->read('names of people', fn (?User $user) => Member::query()->accessibleTo($user)->with('user')->get()->map(fn (Member $m) => $m->user?->name)->all())
        ->read('number of sites', fn (?User $user) => Site::query()->accessibleTo($user)->count())
        ->find('workspace by slug', 'workspaces', fn (?User $user, int $id) => Workspace::query()->accessibleTo($user)
            ->firstWhere('slug', Workspace::query()->find($id)?->slug ?? 'none') ?? throw new ModelNotFoundException('No such workspace.'));
    foreach (membershipActions() as $name => [$ability, $action]) {
        $isolation->action($name, $ability, $action);
    }

    $isolation->assertIsolated();

    expect(User::query()->count() + Workspace::query()->count() + Site::query()->withTrashed()->count())->toBe(0);
});

it('has a case for every action on a workspace', function () {
    $methods = array_diff(array_map(fn (ReflectionMethod $m) => $m->getName(), (new ReflectionClass(Workspaces::class))->getMethods(ReflectionMethod::IS_PUBLIC)), ['create', 'accept']);

    // create() is in no workspace yet, accept() is about an invitation: both in WorkspacesTest.
    expect(array_values(array_diff($methods, array_keys(membershipActions()))))->toBe([]);
});

/** Each of these is a mistake someone could make. */
it('catches a planted leak', function (Closure $plant, string $message) {
    expect(fn () => $plant(isolation())->assertIsolated())->toThrow(AssertionFailedError::class, $message);
    expect(User::query()->count())->toBe(0);
})->with([
    'an entity type without a case' => [fn () => Isolation::make(), 'no case'],
    'a query without scope' => [fn (Isolation $i) => $i->read('sites', fn () => Site::query()->get()), 'shows another workspace'],
    'an ungrouped orWhere' => [fn (Isolation $i) => $i->read('search', fn (?User $user) => Site::query()
        ->whereIn('workspace_id', Workspace::query()->accessibleTo($user)->select('id'))->where('name', 'x')->orWhere('name', 'like', '%s%')->get()), 'shows another workspace'],
    'a count of everything' => [fn (Isolation $i) => $i->read('total', fn () => Site::query()->count()), 'changes with what is in another workspace'],
    'a count shown to a member of nothing' => [fn (Isolation $i) => $i->read('total', fn (?User $user) => $user === null ? DB::table('sites')->count() : 0), 'changes with what is in another workspace'],
    'an address shown to a member' => [fn (Isolation $i) => $i->read('people', fn (?User $user) => Member::query()
        ->whereIn('workspace_id', Workspace::query()->accessibleTo($user)->select('id'))->get()), 'shows an email address or invitation'],
    'a former member who still gets in' => [fn (Isolation $i) => $i->read('cached', function (?User $user) {
        return $user?->name === 'Former member' ? Site::query()->get() : [];
    }), 'shows another workspace'],
    'a query that was not run' => [fn (Isolation $i) => $i->read('sites', fn () => Site::query()), 'can\'t read an answer'],
    'find without scope' => [fn (Isolation $i) => $i->find('open', 'sites', fn (?User $user, int $id) => Site::query()->findOrFail($id)), 'answers differently'],
    'a different answer for missing and forbidden' => [fn (Isolation $i) => $i->find('open', 'sites', function (?User $user, int $id) {
        $site = Site::query()->withTrashed()->findOrFail($id);

        return Site::query()->accessibleTo($user)->withTrashed()->find($id) ?? abort(403);
    }), 'answers differently'],
    'a different text for missing and forbidden' => [fn (Isolation $i) => $i->find('open', 'sites', fn (?User $user, int $id) => Site::query()->accessibleTo($user)->find($id)
        ?? abort(404, Site::query()->withTrashed()->whereKey($id)->exists() ? 'Not yours.' : 'Not found.')), 'answers differently'],
    'a page that opens for nobody' => [fn (Isolation $i) => $i->find('open', 'sites', fn () => abort(404)), 'doesn\'t open'],
    'an action without an ability' => [fn (Isolation $i) => $i->action('rename', null, fn () => null), 'names no ability'],
    'an action that checks nothing' => [fn (Isolation $i) => $i->action('rename', Ability::Rename, fn (?User $user, Workspace $w) => $w->update(['name' => 'X'])), 'changes a workspace they don\'t belong to'],
    'an action that checks only the role' => [fn (Isolation $i) => $i->action('rename', Ability::Rename, function (?User $user, Workspace $w) {
        $user !== null && Workspace::query()->accessibleTo($user)->exists() || throw new ModelNotFoundException;
        Member::query()->where('user_id', $user->id)->where('role', 'member')->exists() && abort(403);
        $w->update(['name' => 'X']);
    }), 'changes a workspace they don\'t belong to'],
    'an action a member may do too' => [fn (Isolation $i) => $i->action('rename', Ability::Rename, function (?User $user, Workspace $w) {
        Workspace::query()->accessibleTo($user)->findOrFail($w->id)->update(['name' => 'X']);
    }), 'who may not do it, changes something'],
    'an action that says "forbidden" to strangers' => [fn (Isolation $i) => $i->action('rename', Ability::Rename, fn (?User $user, Workspace $w) => $w->allows($user, Ability::Rename)
        ? $w->update(['name' => 'X']) : abort(403)), 'isn\'t "not found"'],
    'an action with the wrong ability' => [fn (Isolation $i) => $i->action('leave', Ability::Rename, fn (?User $user, Workspace $w) => workspaces()->leave($user, $w)), 'is refused'],
    'an action that changes too much' => [fn (Isolation $i) => $i->action('clear', Ability::Delete, function (?User $user, Workspace $w) {
        $w->roleOf($user) !== null || throw (new ModelNotFoundException)->setModel(Workspace::class, [$w->id]);
        $w->allows($user, Ability::Delete) || abort(403);
        Site::query()->withTrashed()->forceDelete();
    }), 'changes another workspace too'],
]);

it('lets no model replace the scope unnoticed', function () {
    $open = new class extends Site
    {
        protected $table = 'sites';

        public function scopeAccessibleTo(Builder $query, ?Authenticatable $user): Builder
        {
            return $query;
        }
    };
    Saas::entity('open', $open::class);

    expect(fn () => isolation()->entity('open', fn (Workspace $w, string $name) => $open::query()->create(['name' => $name, 'workspace_id' => $w->id]))->assertIsolated())
        ->toThrow(AssertionFailedError::class, 'shows another workspace');
});
