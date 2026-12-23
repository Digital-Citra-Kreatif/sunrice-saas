<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Tests\Concurrency\ConcurrencyTestCase;
use Sunrice\Saas\Tests\MultiTenantTestCase;
use Sunrice\Saas\Tests\TestCase;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

pest()->extend(TestCase::class)->in('Feature');
// Who may do what, whatever the limits: tests/Limits is about those.
pest()->extend(MultiTenantTestCase::class)->beforeEach(fn () => settings(['freeLimits' => ['workspaces' => null, 'sites' => null]]))->in('Workspaces');
pest()->extend(MultiTenantTestCase::class)->in('Limits');
pest()->extend(ConcurrencyTestCase::class)->in('Concurrency');

/** Someone with a verified address: ana@example.com for "Ana". */
function user(string $name, array $attributes = []): User
{
    return User::query()->create(['name' => $name, 'email' => Str::slug($name).'@example.com', 'password' => 'secret-pass', 'email_verified_at' => now(), ...$attributes]);
}

function workspaces(): Workspaces
{
    return app(Workspaces::class);
}

/** Lets someone in the way they get in: invited by the owner, and accepted. Gives the id of their row. */
function admit(User $user, Workspace $workspace, Role $role = Role::Member): int
{
    $id = workspaces()->invite($workspace->owner, $workspace, $user->email, $role)->id;
    workspaces()->accept($user, $id);

    return $id;
}

function site(string $name, Workspace $workspace): Site
{
    return Site::query()->create(['name' => $name, 'workspace_id' => $workspace->id]);
}

/** What staff decide for everyone. */
function settings(array $values): void
{
    app(AccessSettings::class)->fill($values)->save();
}

/** What staff decide for one person. */
function override(User $user, string $key, mixed $value, ?DateTimeInterface $until = null): void
{
    DB::table('saas_overrides')->updateOrInsert(['user_id' => $user->id, 'key' => $key], ['value' => $value, 'expires_at' => $until, 'reason' => 'A test']);
}

/** A row as a bulk import leaves it: past the model. */
function orphan(string $name): Site
{
    return Site::query()->findOrFail(DB::table('sites')->insertGetId(['name' => $name]));
}

/** Not in use for this reason (null: in use), as if it had always been so. */
function inactive(Model $model, ?string $reason): void
{
    $model->newQueryWithoutScopes()->whereKey($model->getKey())->toBase()->update(['inactive_reason' => $reason]);
    $model->refresh();
}
