<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Sunrice\Admin\BasePlugin;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Permissions\Permission;

/**
 * The staff screens. Apps add them with Saas::staff($panel), which looks at
 * the mode, so composer.json doesn't offer this class to `sunrice:install`
 * (extra.laravel.sunrice-plugins).
 *
 * @internal
 */
final class SaasPlugin extends BasePlugin
{
    public function id(): string
    {
        return 'saas';
    }

    public function register(Panel $panel): void
    {
        $panel->permissions(Permission::make('saas.workspaces.view', 'View workspaces', 'SaaS'));
    }
}
