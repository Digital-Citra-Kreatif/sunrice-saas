<?php

declare(strict_types=1);

use Spatie\Permission\Models\Role as StaffRole;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\User;

/** The actors of SPEC 8.1, each with the workspace they try to reach. */
function actor(string $who): array
{
    $workspace = workspaces()->create(user('Olga Owner'), 'Bakery');
    $user = $who === 'guest' ? null : user('Someone');

    match ($who) {
        'guest', 'stranger' => null,
        'other owner' => workspaces()->create($user, 'Bakery'),
        'invited' => workspaces()->invite($workspace->owner, $workspace, $user->email, Role::Admin),
        'member' => admit($user, $workspace),
        'admin' => admit($user, $workspace, Role::Admin),
        'owner' => workspaces()->transfer($workspace->owner, $workspace, admit($user, $workspace)),
        'former member' => workspaces()->remove($workspace->owner, $workspace, admit($user, $workspace)),
        'former owner' => (function () use ($user, $workspace) {
            workspaces()->transfer($workspace->owner, $workspace, admit($user, $workspace));
            $olga = User::query()->firstWhere('name', 'Olga Owner');
            workspaces()->transfer($user, $workspace, $workspace->members()->firstWhere('user_id', $olga->id)->id);
            expect($workspace->roleOf($user))->toBe(Role::Admin); // not removed yet: a workspace admin
            workspaces()->remove($olga, $workspace, $workspace->members()->firstWhere('user_id', $user->id)->id);
        })(),
        'super admin' => $user->assignRole(StaffRole::findOrCreate('super-admin')),
        'unverified member' => [admit($user, $workspace, Role::Admin), $user->update(['email_verified_at' => null])],
        'locked member' => [admit($user, $workspace, Role::Admin), app(AccountGuard::class)->lock($user)],
    };

    return [$user, $workspace->refresh()];
}

const NOBODY = ['guest', 'stranger', 'other owner', 'invited', 'former member', 'former owner', 'super admin', 'unverified member', 'locked member'];

/** SPEC 8.2, written out by hand: who may, and whether it is still possible in an inactive workspace. */
const MATRIX = [
    'View' => [['member', 'admin', 'owner'], true],
    'SeeContacts' => [['admin', 'owner'], true],
    'Rename' => [['admin', 'owner'], false],
    'Invite' => [['admin', 'owner'], false],
    'RemoveMember' => [['admin', 'owner'], true],
    'GiveAdmin' => [['owner'], false],
    'RemoveAdmin' => [['owner'], true],
    'Leave' => [['member', 'admin'], true],
    'Transfer' => [['owner'], true],
    'Delete' => [['owner'], true],
    'Activate' => [['owner'], true],
];

it('allows exactly the matrix', function (string $who) {
    [$user, $workspace] = actor($who);
    expect(array_column(Ability::cases(), 'name'))->toBe(array_keys(MATRIX));

    foreach ([null, 'limit'] as $inactive) {
        $workspace->forceFill(['inactive_reason' => $inactive])->save();
        foreach (MATRIX as $ability => [$allowed, $whenInactive]) {
            $may = in_array($who, $allowed, true) && ($inactive === null || $whenInactive);
            expect($workspace->allows($user, constant(Ability::class."::{$ability}")))->toBe($may, "{$who}: {$ability}, ".($inactive ?? 'active'));
        }
    }
})->with([...NOBODY, 'member', 'admin', 'owner']);

it('finds a workspace, its people and invitations only for who may see them', function (string $who) {
    [$user, $workspace] = actor($who);
    admit(user('Budi'), $workspace);
    workspaces()->invite($workspace->owner, $workspace, 'open@example.com');
    $belongs = ! in_array($who, NOBODY, true);
    $mine = fn () => Workspace::query()->accessibleTo($user);
    $people = fn () => Member::query()->accessibleTo($user)->where('workspace_id', $workspace->id);

    expect($mine()->pluck('id')->contains($workspace->id))->toBe($belongs)
        ->and($mine()->find($workspace->id) !== null)->toBe($belongs)
        ->and($mine()->firstWhere('slug', $workspace->slug) !== null)->toBe($belongs)
        ->and($workspace->roleOf($user)?->value)->toBe($belongs ? $who : null)
        ->and($people()->whereNotNull('user_id')->exists())->toBe($belongs)
        ->and($people()->where('email', 'open@example.com')->exists())->toBe(in_array($who, ['admin', 'owner'], true));
})->with([...NOBODY, 'member', 'admin', 'owner']);

it('gives nobody anything in single tenant', function (string $who) {
    [$user, $workspace] = actor($who);
    site('Shop', $workspace);

    $this->deploy(multiTenant: false);

    expect(Workspace::query()->accessibleTo($user)->count())->toBe(0)
        ->and($workspace->roleOf($user))->toBeNull()
        ->and($workspace->allows($user, Ability::View))->toBeFalse();
})->with(['member', 'admin', 'owner']);
