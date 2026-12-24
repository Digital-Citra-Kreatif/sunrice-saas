<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use InvalidArgumentException;
use LogicException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/** What apps call, through the Facades\Saas facade. */
final class Saas
{
    /** @var array<string, Entity> */
    private array $entities = [];

    /** @var array<string, string> */
    private array $features = [];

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
     *     Saas::entity('sites', Site::class, 'Sites', member: ['view', 'update']);
     *
     * Members may do what the list says: "create", "delete" and "export" can
     * be added, on purpose. Without "view" the type isn't there for them.
     *
     * @param  list<string>  $member
     */
    public function entity(string $key, string $model, ?string $label = null, array $member = ['view', 'update']): void
    {
        if (! is_a($model, Model::class, true) || ! in_array(BelongsToWorkspace::class, class_uses_recursive($model), true)) {
            throw new InvalidArgumentException("The entity \"{$key}\" needs a model that uses ".BelongsToWorkspace::class.", which {$model} isn't.");
        }
        $abilities = array_map(fn (string $name): ?EntityAbility => EntityAbility::tryFrom($name), $member);
        foreach ($abilities as $i => $ability) {
            if ($ability === null || $ability->isOwnersOnly()) {
                throw new InvalidArgumentException("Members can't be given \"{$member[$i]}\" on \"{$key}\": only view, update, create, delete and export.");
            }
        }
        if ($abilities !== [] && ! in_array(EntityAbility::View, $abilities, true)) {
            throw new InvalidArgumentException("Members who may do something with \"{$key}\" need \"view\" too.");
        }

        $this->reserve($key);
        $this->entities[$key] = new Entity($key, $model, $label ?? Str::headline($key), $abilities);
    }

    /** Something a plan can include, declared in a service provider: Saas::feature('custom_domain', 'Custom domain'). */
    public function feature(string $key, ?string $label = null): void
    {
        $this->reserve($key);
        $this->features[$key] = $label ?? Str::headline($key);
    }

    /** @return array<string, Entity> by key */
    public function entities(): array
    {
        return $this->entities;
    }

    /** @return array<string, string> the labels by key */
    public function features(): array
    {
        return $this->features;
    }

    /** @internal the type of this entity, also for a class that extends the declared one */
    public function entityOf(Model $model): Entity
    {
        $match = fn (Closure $is): ?Entity => array_find($this->entities, $is);

        return $match(fn (Entity $entity): bool => $entity->model === $model::class)
            ?? $match(fn (Entity $entity): bool => $model instanceof $entity->model)
            ?? throw new LogicException($model::class.' uses '.BelongsToWorkspace::class.' and isn\'t declared with Saas::entity().');
    }

    /**
     * Whether this person may be a customer now, as the database has them:
     * multi-tenant, not locked, and with a verified address. The customer
     * panel lets in the same people. A job or a mail can ask it too. It says
     * nothing about a workspace: that is $workspace->roleOf($user).
     */
    public function isCustomer(?Authenticatable $user): bool
    {
        return Access::person($user)?->exists() === true;
    }

    /**
     * Runs the closure with one workspace, or with chosen things in it, as if
     * there were no others:
     *
     *     Saas::only($workspace, null, fn () => app(ListSites::class)->handle($request));
     *     Saas::only($workspace, ['sites' => [12, 15]], fn () => …);
     *
     * It gives no right: what somebody may not do, they may not do here. With
     * things chosen, there is nothing but those, and nothing can be added. One
     * inside another gives what both allow. It ends with the closure, whatever
     * happens in it, so nothing that does its work later may be returned.
     *
     * It narrows whatever asks who may do what: accessibleTo(), allows(),
     * CustomerResource, CustomerTool, Workspaces, Activation, and where an
     * entity is created, restored or moved. Not a query that starts from the
     * model or was made before, and not a job that runs later: give that the
     * ids of what was found. Limits still count all the owner has.
     *
     * @template TResult
     *
     * @param  Workspace|int  $workspace  or its id. One that doesn't exist has nothing in it
     * @param  array<string, non-empty-list<int|string>>|null  $things  ids by the key of the entity, null for all in the workspace
     * @param  Closure(): TResult  $do
     * @return TResult
     */
    public function only(Workspace|int $workspace, ?array $things, Closure $do): mixed
    {
        return Scope::during($workspace, $things, $do);
    }

    /** What this owner of workspaces may have. Ask it for the owner, whoever is signed in. */
    public function for(?Model $owner): Allowance
    {
        $user = app(Panel::class)->getUserModel();

        return new Allowance($owner instanceof $user && $owner->exists ? $owner->getKey() : null);
    }

    /** Limits, features and overrides share their keys, and the database doesn't tell "Sites" from "sites". */
    private function reserve(string $key): void
    {
        if (preg_match('/^[a-z0-9_-]{1,64}$/D', $key) !== 1) {
            throw new InvalidArgumentException("The key \"{$key}\" may have lowercase letters, digits, _ and -, and 64 of them.");
        }
        if (in_array($key, ['workspaces', 'grace_days'], true) || isset($this->entities[$key]) || isset($this->features[$key])) {
            throw new InvalidArgumentException("The key \"{$key}\" is taken.");
        }
    }
}
