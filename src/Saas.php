<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Sunrice\Admin\Panel;

/** What apps call, through the Facades\Saas facade. */
final class Saas
{
    /**
     * Whether customers exist in this app. The only place that reads the
     * mode. Anything but a clear yes (true, 1, on, yes) is single tenant.
     */
    public function multiTenant(): bool
    {
        return filter_var(config('sunrice-saas.multi_tenant'), FILTER_VALIDATE_BOOL);
    }

    /**
     * Adds the staff screens to the app's own panel, in multi-tenant only:
     *
     *     return Saas::staff($panel->path('admin'));
     *
     * In single tenant the plugin is left out, not added empty: Sunrice Admin
     * deletes the permissions a plugin on the panel no longer declares, and
     * leaves those of a plugin it doesn't know to the roles that hold them.
     */
    public function staff(Panel $panel): Panel
    {
        return $this->multiTenant() ? $panel->plugin(SaasPlugin::make()) : $panel;
    }
}
