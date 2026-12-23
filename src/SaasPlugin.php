<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Sunrice\Admin\BasePlugin;
use Sunrice\Admin\Dashboard\Widget;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Permissions\Permission;
use Sunrice\Saas\Facades\Saas;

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
        $panel->widgets(Widget::notice('saas.setup')->title('Customer area')->permission('saas.workspaces.view')->data(self::notice(...)));
    }

    /** @return array{text: string, tone: string}|null */
    private static function notice(): ?array
    {
        if (! Readiness::isReady()) {
            return ['tone' => 'danger', 'text' => __('Customers cannot get in yet: multi-tenant is on, and it is not set up. Run "php artisan saas:on".')];
        }
        $orphans = Readiness::orphans();
        if ($orphans === []) {
            return null;
        }
        $counts = implode(', ', array_map(fn (string $key): string => __(Saas::entities()[$key]->label).': '.$orphans[$key], array_keys($orphans)));

        return ['tone' => 'warning', 'text' => __('Without a workspace, so no customer can see them: :counts. Run "php artisan saas:on" to give them an owner.', ['counts' => $counts])];
    }
}
