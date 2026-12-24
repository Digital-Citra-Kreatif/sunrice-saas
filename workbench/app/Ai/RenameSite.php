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

#[Description('Rename a site.')]
final class RenameSite extends CustomerTool
{
    protected string $name = 'rename_site';

    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Update;
    }

    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->required(), 'name' => $schema->string()->required()];
    }

    protected function run(Request $request): Response
    {
        $site = $this->find($request->get('id'));
        SiteResource::validateRecord($site, $values = $request->validate(['name' => ['required', 'string']]), 'edit');
        $site->update($values);

        return $this->json(['name' => $site->name]);
    }
}
