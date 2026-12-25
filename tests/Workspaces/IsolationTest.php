<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\AssertionFailedError;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Testing\Isolation;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;
use Workbench\App\Sites;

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
        'rename' => [Ability::Rename, fn (?User $user, Workspace $w) => workspaces()->rename($user, $w, 'Another name')],
        'delete' => [Ability::Delete, function (?User $user, Workspace $w) {
            $w->owner->is($user) && Site::query()->withTrashed()->where('workspace_id', $w->id)->forceDelete(); // Only an empty one can go.
            workspaces()->delete($user, $w);
        }],
        'invite' => [Ability::Invite, fn (?User $user, Workspace $w) => workspaces()->invite($user, $w, 'new@example.com')],
        'invite an admin' => [Ability::GiveAdmin, fn (?User $user, Workspace $w) => workspaces()->invite($user, $w, 'new@example.com', Role::Admin)],
        'changeRole' => [Ability::RemoveAdmin, fn (?User $user, Workspace $w) => workspaces()->changeRole($user, $w, rowWith($w, Role::Admin), Role::Member)],
        'changeRole to admin' => [Ability::GiveAdmin, fn (?User $user, Workspace $w) => workspaces()->changeRole($user, $w, rowWith($w, Role::Member), Role::Admin)],
        'remove' => [Ability::RemoveMember, fn (?User $user, Workspace $w) => workspaces()->remove($user, $w, rowWith($w, Role::Member))],
        'remove an admin' => [Ability::RemoveAdmin, fn (?User $user, Workspace $w) => workspaces()->remove($user, $w, rowWith($w, Role::Admin))],
        'leave' => [Ability::Leave, fn (?User $user, Workspace $w) => workspaces()->leave($user, $w)],
        'offer' => [Ability::Transfer, fn (?User $user, Workspace $w) => workspaces()->offer($user, $w, rowWith($w, Role::Member))],
        'withdrawOffer' => [Ability::Transfer, fn (?User $user, Workspace $w) => workspaces()->withdrawOffer($user, $w)],
    ];
}

/** Every public way to do something with a site: what it is, whether with one from the trash, and how. */
function siteActions(): array
{
    $sites = app(Sites::class);

    return [
        'create' => [EntityAbility::Create, null, fn (?User $user, Workspace $w) => $sites->create($user, $w->id, 'New')],
        'export' => [EntityAbility::Export, null, fn (?User $user, Workspace $w) => $sites->export($user, $w->id)],
        'rename' => [EntityAbility::Update, false, fn (?User $user, int $id) => $sites->rename($user, $id, 'New')],
        'copy' => [EntityAbility::Create, false, fn (?User $user, int $id) => $sites->copy($user, $id)->name],
        'delete' => [EntityAbility::Delete, false, fn (?User $user, int $id) => $sites->delete($user, $id)],
        'restore' => [EntityAbility::Create, true, fn (?User $user, int $id) => $sites->restore($user, $id)],
        'switchOff' => [EntityAbility::Delete, false, fn (?User $user, int $id) => $sites->switchOff($user, $id)],
        'switchOn' => [EntityAbility::Create, false, fn (?User $user, int $id) => $sites->switchOn($user, $id)],
        'deleteForGood' => [EntityAbility::ForceDelete, true, fn (?User $user, int $id) => $sites->deleteForGood($user, $id)],
        // To a second workspace of their own, which whoever has a verified account can make.
        'move' => [EntityAbility::Move, false, function (?User $user, int $id) use ($sites) {
            $user === null || ! Workspace::query()->accessibleTo($user)->exists() && throw (new ModelNotFoundException)->setModel(Site::class, [$id]);
            $sites->move($user, $id, $user === null ? 0 : workspaces()->create($user, 'Second')->id);
        }],
    ];
}

/** The isolation test at the limits an app starts with. */
beforeEach(fn () => settings(['freeLimits' => []]));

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
    foreach (['switchOff', 'switchOn'] as $switch) {
        $isolation->action($switch, Ability::Activate, fn (?User $user, Workspace $w) => app(Activation::class)->{$switch}($user, $w));
        // Without looking for it in their scope first: this must refuse by itself.
        $isolation->entityAction("{$switch} by id", 'sites', $switch === 'switchOn' ? EntityAbility::Create : EntityAbility::Delete,
            fn (?User $user, int $id) => app(Activation::class)->{$switch}($user, (new Site)->forceFill(['id' => $id])));
    }
    foreach (siteActions() as $name => [$ability, $trashed, $action]) {
        $trashed === null ? $isolation->action("{$name} site", $ability, $action, of: 'sites') : $isolation->entityAction("{$name} site", 'sites', $ability, $action, $trashed);
    }

    $isolation->assertIsolated();

    expect(User::query()->count() + Workspace::query()->count() + Site::query()->withTrashed()->count() + DB::table('saas_overrides')->count())->toBe(0);
});

it('has a case for every action on a workspace', function () {
    $methods = array_diff(array_map(fn (ReflectionMethod $m) => $m->getName(), (new ReflectionClass(Workspaces::class))->getMethods(ReflectionMethod::IS_PUBLIC)), ['create', 'accept', 'invitation', 'takeOver', 'couldNotMail']);

    // create() is in no workspace yet, accept() is about an invitation: both in
    // WorkspacesTest, as takeOver(), which is only for whom it is offered to.
    // couldNotMail() is no action, and about no workspace.
    expect(array_values(array_diff($methods, array_keys(membershipActions()))))->toBe([])
        ->and(array_keys(siteActions()))->toEqualCanonicalizing(array_map(fn (ReflectionMethod $m) => $m->getName(), (new ReflectionClass(Sites::class))->getMethods(ReflectionMethod::IS_PUBLIC)));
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
    'the plan of the owner' => [fn (Isolation $i) => $i->read('plan', fn (?User $user) => DB::table('saas_products')
        ->whereIn('id', DB::table('saas_subscriptions')->whereIn('user_id', Workspace::query()->accessibleTo($user)->select('owner_id'))->select('product_id'))->pluck('name')), 'shows the plan of the owner'],
    'a limit of the owner' => [fn (Isolation $i) => $i->read('limits', fn (?User $user) => DB::table('saas_products')
        ->whereIn('id', DB::table('saas_subscriptions')->whereIn('user_id', Workspace::query()->accessibleTo($user)->select('owner_id'))->select('product_id'))->pluck('includes')), 'shows a limit of the owner'],
    'a limit of somebody else' => [fn (Isolation $i) => $i->read('limits', fn () => DB::table('saas_subscriptions')->pluck('includes')), 'shows a limit of someone they have nothing to do with'],
    'the invoice of the owner' => [fn (Isolation $i) => $i->read('invoices', fn (?User $user) => DB::table('saas_invoices')
        ->whereIn('user_id', Workspace::query()->accessibleTo($user)->select('owner_id'))->pluck('number')), 'shows an invoice or the billing details of the owner'],
    'the billing details of the owner' => [fn (Isolation $i) => $i->read('invoices', fn (?User $user) => DB::table('saas_invoices')
        ->whereIn('user_id', Workspace::query()->accessibleTo($user)->select('owner_id'))->pluck('customer')->map(fn (string $customer): mixed => json_decode($customer)->address)), 'shows an invoice or the billing details of the owner'],
    'what the owner pays' => [fn (Isolation $i) => $i->read('invoices', fn (?User $user) => DB::table('saas_invoices')
        ->whereIn('user_id', Workspace::query()->accessibleTo($user)->select('owner_id'))->pluck('total')), 'or what they pay'],
    'the proof of a payment of the owner' => [fn (Isolation $i) => $i->read('proofs', fn (?User $user) => DB::table('saas_payments')->whereIn('invoice_id', DB::table('saas_invoices')
        ->whereIn('user_id', Workspace::query()->accessibleTo($user)->select('owner_id'))->select('id'))->pluck('proof_path')->map(fn (string $path): ?string => Storage::disk('local')->get($path))), 'shows an invoice or the billing details of the owner'],
    'an action that takes the proof of the owner away' => [fn (Isolation $i) => $i->action('rename', Ability::Rename, function (?User $user, Workspace $w) {
        DB::table('saas_payments')->whereIn('invoice_id', DB::table('saas_invoices')->where('user_id', $w->owner_id)->select('id'))->update(['proof_path' => null]);
        throw (new ModelNotFoundException)->setModel(Workspace::class, [$w->id]);
    }), 'changes a workspace they don\'t belong to'],
    'an action that voids the invoice of the owner' => [fn (Isolation $i) => $i->action('rename', Ability::Rename, function (?User $user, Workspace $w) {
        DB::table('saas_invoices')->where('user_id', $w->owner_id)->update(['status' => 'void']);
        throw (new ModelNotFoundException)->setModel(Workspace::class, [$w->id]);
    }), 'changes a workspace they don\'t belong to'],
    'the invoice details of the owner' => [fn (Isolation $i) => $i->read('details', fn (?User $user) => DB::table('saas_invoice_details')
        ->whereIn('user_id', Workspace::query()->accessibleTo($user)->select('owner_id'))->pluck('address')), 'shows an invoice or the billing details of the owner'],
    'an action that changes the invoice details of the owner' => [fn (Isolation $i) => $i->action('rename', Ability::Rename, function (?User $user, Workspace $w) {
        DB::table('saas_invoice_details')->where('user_id', $w->owner_id)->update(['name' => 'Other']);
        throw (new ModelNotFoundException)->setModel(Workspace::class, [$w->id]);
    }), 'changes a workspace they don\'t belong to'],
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
    'an entity action without an ability' => [fn (Isolation $i) => $i->entityAction('rename', 'sites', null, fn () => null), 'names no ability'],
    'an entity action of an unknown type' => [fn (Isolation $i) => $i->entityAction('rename', 'shops', EntityAbility::Update, fn () => null), 'needs an entity type'],
    'an entity action by id alone' => [fn (Isolation $i) => $i->entityAction('delete', 'sites', EntityAbility::Delete, fn (?User $user, int $id) => Site::query()->findOrFail($id)->delete()),
        'changes a workspace they don\'t belong to'],
    'an entity action every member may do' => [fn (Isolation $i) => $i->entityAction('delete', 'sites', EntityAbility::Delete, fn (?User $user, int $id) => Site::query()->accessibleTo($user)->findOrFail($id)->delete()),
        'done by a member, who may not do it, changes something'],
    'an entity action an admin may do too' => [fn (Isolation $i) => $i->entityAction('forget', 'sites', EntityAbility::ForceDelete, function (?User $user, int $id) {
        $site = Site::query()->accessibleTo($user)->findOrFail($id);
        $site->allows($user, EntityAbility::Delete) ? $site->forceDelete() : abort(403);
    }), 'done by a workspace admin, who may not do it, changes something'],
    'an entity action that says "forbidden" to strangers' => [fn (Isolation $i) => $i->entityAction('delete', 'sites', EntityAbility::Delete, function (?User $user, int $id) {
        $site = Site::query()->findOrFail($id);
        $site->allows($user, EntityAbility::Delete) ? $site->delete() : abort(403);
    }), 'isn\'t "not found"'],
    'an entity action that refuses quietly' => [fn (Isolation $i) => $i->entityAction('delete', 'sites', EntityAbility::Delete, function (?User $user, int $id) {
        $site = Site::query()->accessibleTo($user)->findOrFail($id);
        $site->allows($user, EntityAbility::Delete) && $site->delete();
    }), 'isn\'t refused'],
    'a restore without scope' => [fn (Isolation $i) => $i->entityAction('restore', 'sites', EntityAbility::Create, fn (?User $user, int $id) => Site::query()->onlyTrashed()->findOrFail($id)->restore(), trashed: true),
        'changes a workspace they don\'t belong to'],
    'creating in any workspace' => [fn (Isolation $i) => $i->action('create', EntityAbility::Create, fn (?User $user, Workspace $w) => site('New', Workspace::query()->findOrFail($w->id)), of: 'sites'),
        'changes a workspace they don\'t belong to'],
    'creating by a member' => [fn (Isolation $i) => $i->action('create', EntityAbility::Create, fn (?User $user, Workspace $w) => site('New', Workspace::query()->accessibleTo($user)->findOrFail($w->id)), of: 'sites'),
        'done by a member, who may not do it, changes something'],
    'an export for members' => [fn (Isolation $i) => $i->action('export', EntityAbility::Export, fn (?User $user, Workspace $w) => Site::query()
        ->where('workspace_id', Workspace::query()->accessibleTo($user)->findOrFail($w->id)->id)->pluck('name')->all(), of: 'sites'), 'done by a member, who may not do it, isn\'t refused'],
])->group('isolation', 'examples');

it('follows the list of what members may do', function (array $member) {
    $this->app->instance(Sunrice\Saas\Saas::class, $saas = new Sunrice\Saas\Saas);
    Saas::clearResolvedInstances();
    $saas->entity('sites', Site::class, member: $member);
    $isolation = isolation();
    foreach (siteActions() as $name => [$ability, $trashed, $action]) {
        $trashed === null ? $isolation->action($name, $ability, $action, of: 'sites') : $isolation->entityAction($name, 'sites', $ability, $action, $trashed);
    }
    $isolation->assertIsolated();

    if ($member === []) {
        expect(fn () => $isolation->read('all', fn (?User $user) => Site::query()->whereIn('workspace_id', Workspace::query()->accessibleTo($user)->select('id'))->get())->assertIsolated())
            ->toThrow(AssertionFailedError::class, 'shows an entity type that isn\'t for them');
    }
})->with([[[]], [['view']], [['view', 'update', 'create', 'delete', 'export']]]);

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
