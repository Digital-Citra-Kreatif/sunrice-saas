<?php

declare(strict_types=1);

namespace Workbench\App\Ai;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Workspaces\EntityAbility;
use Workbench\App\Customer\SiteResource;

#[Description('Add a site. Without workspace_id it says which there are to choose from.')]
final class CreateSite extends CustomerTool
{
    protected string $name = 'create_site';

    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Create;
    }

    public function schema(JsonSchema $schema): array
    {
        return ['name' => $schema->string()->required(), 'workspace_id' => $schema->integer()];
    }

    protected function run(Request $request): Response
    {
        $site = SiteResource::newRecord()->fill($values = $request->validate(['name' => ['required', 'string'], 'workspace_id' => ['integer']]));
        if ($site->workspace_id === null) {
            return Response::error('Choose a workspace_id: '.json_encode($this->workspaces()));
        }
        SiteResource::validateRecord($site, $values, 'create');
        $site->save();

        return $this->json(['id' => $site->id]);
    }
}
