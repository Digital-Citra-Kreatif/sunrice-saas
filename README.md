# Sunrice SaaS

Workspaces, plans, invoices and payments for SaaS products built on Sunrice.

**Status: in development. Not ready for use.**

- [SPEC.md](SPEC.md): what it does and why. Page one is a plain summary; the last section lists the decisions.
- [PLAN.md](PLAN.md): the build order, one PR per item.
- [AGENTS.md](AGENTS.md): rules for anyone, person or agent, working here.

Single tenant is the default: installed, it changes nothing until multi-tenant is turned on, and it can be turned off again.

## The staff screens

Add them to the panel in your `PanelProvider`: `return Saas::staff($panel->path('admin'));`. In multi-tenant, staff then have Customers, Workspaces and Settings → Access.

- Run `php artisan sunrice:assets` after every install and update, and keep a queue worker running: new limits for everyone are applied by jobs, and mails to customers are sent by them.
- Super admins see the screens. Give other roles the permissions under "SaaS" in Roles. No role gets them by itself.
- Set `activity.keep_days` in `config/sunrice-admin.php` to `null` if you want to keep who changed what, and why, for ever.

## The customer panel

Needs `sunrice/account`. Extend the provider, and register it like any service provider:

```php
final class CustomerPanelProvider extends \Sunrice\Saas\CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->brand('Acme')->resources(SiteResource::class);
    }
}
```

Each resource extends `CustomerResource`, which narrows its query to what the person may see and checks their role. `scope()` and `allowed()` can only narrow that further. Mail, jobs and uploads in a hook wait for `DB::afterCommit()`, because a save can be tried again.

### Tools for AI agents, and links

Customers can connect an AI agent when the panel has tools: `$panel->aiAccess()->tools(RenameSite::class)`. Every tool extends `CustomerTool`, and names its resource and what it does with it. `find()` and `records()` give only what the person may do that with:

```php
#[Description('Rename a site.')]
final class RenameSite extends CustomerTool
{
    protected string $name = 'rename_site';

    public static function resource(): string { return SiteResource::class; }

    public static function ability(): EntityAbility { return EntityAbility::Update; }

    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->required(), 'name' => $schema->string()->required()];
    }

    protected function run(Request $request): Response
    {
        $site = $this->find($request->get('id'));
        $site->update($request->validate(['name' => ['required', 'string', 'max:255']]));

        return $this->json(['name' => $site->name]);
    }
}
```

A link to one record, such as a download, is for one person and a while. They sign in to use it:

```php
$panel->routes(fn () => CustomerLink::guard(
    Route::get('sites/{record}/backup', DownloadBackup::class)->name('sites.backup'), SiteResource::class, EntityAbility::View,
));

CustomerLink::to('sites.backup', $site, $user, minutes: 30);
```

### The test

Add this test. It asks every route, tool and link of the panel as everybody, and fails for one without a case:

```php
Isolation::make()
    ->entity('sites', fn (Workspace $workspace, string $name) => /* a site in it, with this name */)
    ->panel(input: ['sites' => fn () => ['name' => Str::random()]])
    ->assertIsolated();
```

`input` has valid values for a new one, and for the forms of your own actions. What the test cannot run makes it fail, with the name to put in `covered` once it has a test of its own.

## Requirements

Requires `sunrice/admin`. The customer area also needs `sunrice/account`. `sunrice/cms` is optional.
