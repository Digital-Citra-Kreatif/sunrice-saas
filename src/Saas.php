<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Database\Eloquent\Model;
use InvalidArgumentException;
use Sunrice\Admin\Panel;

/** What apps call, through the Facades\Saas facade. */
final class Saas
{
    /** @var array<string, class-string<Model>> */
    private array $entities = [];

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

    /**
     * Something the app keeps in workspaces, declared in a service provider:
     *
     *     Saas::entity('sites', Site::class);
     */
    public function entity(string $key, string $model): void
    {
        if (! is_a($model, Model::class, true) || ! in_array(BelongsToWorkspace::class, class_uses_recursive($model), true)) {
            throw new InvalidArgumentException("The entity \"{$key}\" needs a model that uses ".BelongsToWorkspace::class.", which {$model} isn't.");
        }
        if ($key === 'workspaces' || isset($this->entities[$key])) {
            throw new InvalidArgumentException("The entity key \"{$key}\" is taken.");
        }
        $this->entities[$key] = $model;
    }

    /** @return array<string, class-string<Model>> the entity models by key */
    public function entities(): array
    {
        return $this->entities;
    }
}
