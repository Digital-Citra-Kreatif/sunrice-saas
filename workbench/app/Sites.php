<?php

declare(strict_types=1);

namespace Workbench\App;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;

/** What an app writes for its customers: find it in their scope, ask the ability, do it in a transaction. */
final class Sites
{
    public function create(?Authenticatable $user, int $workspace, string $name): Site
    {
        return DB::transaction(fn (): Site => Site::query()->create(['name' => $name, 'workspace_id' => $this->place($user, $workspace, EntityAbility::Create)->id]));
    }

    /** @return list<string> */
    public function export(?Authenticatable $user, int $workspace): array
    {
        return array_values(Site::query()->accessibleTo($user)->where('workspace_id', $this->place($user, $workspace, EntityAbility::Export)->id)->pluck('name')->all());
    }

    public function rename(?Authenticatable $user, int $id, string $name): void
    {
        $this->find($user, $id, EntityAbility::Update)->update(['name' => $name]);
    }

    public function copy(?Authenticatable $user, int $id): Site
    {
        return DB::transaction(fn (): Site => tap($this->find($user, $id, EntityAbility::Create)->replicate())->save());
    }

    public function delete(?Authenticatable $user, int $id): void
    {
        $this->find($user, $id, EntityAbility::Delete)->delete();
    }

    public function restore(?Authenticatable $user, int $id): void
    {
        DB::transaction(fn () => $this->find($user, $id, EntityAbility::Create)->restore());
    }

    public function switchOff(?Authenticatable $user, int $id): void
    {
        app(Activation::class)->switchOff($user, Site::query()->accessibleTo($user)->findOrFail($id));
    }

    public function switchOn(?Authenticatable $user, int $id): void
    {
        app(Activation::class)->switchOn($user, Site::query()->accessibleTo($user)->findOrFail($id));
    }

    public function deleteForGood(?Authenticatable $user, int $id): void
    {
        $this->find($user, $id, EntityAbility::ForceDelete)->forceDelete();
    }

    public function move(?Authenticatable $user, int $id, int $to): void
    {
        DB::transaction(fn () => $this->find($user, $id, EntityAbility::Move)->update(['workspace_id' => $this->place($user, $to, EntityAbility::Move)->id]));
    }

    private function find(?Authenticatable $user, int $id, EntityAbility $ability): Site
    {
        $site = Site::query()->accessibleTo($user)->withTrashed()->findOrFail($id);

        return $site->allows($user, $ability) ? $site : throw new AuthorizationException;
    }

    private function place(?Authenticatable $user, int $id, EntityAbility $ability): Workspace
    {
        $workspace = Workspace::query()->accessibleTo($user)->findOrFail($id);

        return $workspace->allowsEntity($user, 'sites', $ability) ? $workspace : throw new AuthorizationException;
    }
}
