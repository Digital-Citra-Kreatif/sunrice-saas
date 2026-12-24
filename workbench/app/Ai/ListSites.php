<?php

declare(strict_types=1);

namespace Workbench\App\Ai;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Workspaces\EntityAbility;
use Workbench\App\Customer\SiteResource;

#[IsReadOnly]
#[Description('List the sites, each with a link to its backup.')]
final class ListSites extends CustomerTool
{
    protected string $name = 'list_sites';

    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }

    protected function run(Request $request): Response
    {
        return $this->json($this->records(fn (Builder $sites) => $sites->orderBy('id')->limit(50))
            ->map(fn (Model $site): array => [...$site->only(['id', 'name', 'workspace_id']), 'backup' => $this->link('sites.backup', $site)]));
    }
}
