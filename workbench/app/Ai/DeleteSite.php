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

#[Description('Move a site to the trash. Ask first.')]
final class DeleteSite extends CustomerTool
{
    protected string $name = 'delete_site';

    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Delete;
    }

    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->required()];
    }

    protected function run(Request $request): Response
    {
        SiteResource::deleteRecord($this->find($request->get('id')));

        return $this->json(['trashed' => true]);
    }
}
