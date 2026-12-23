<?php

declare(strict_types=1);

use Illuminate\Support\Str;
use Sunrice\Saas\Tests\Concurrency\ConcurrencyTestCase;
use Sunrice\Saas\Tests\MultiTenantTestCase;
use Sunrice\Saas\Tests\TestCase;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

pest()->extend(TestCase::class)->in('Feature');
pest()->extend(MultiTenantTestCase::class)->in('Workspaces');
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

function site(string $name, ?Workspace $workspace = null): Site
{
    return Site::query()->create(['name' => $name, 'workspace_id' => $workspace?->id]);
}
