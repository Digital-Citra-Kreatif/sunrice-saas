# Changelog

## Unreleased

- The package, with the tenancy mode: `SUNRICE_MULTI_TENANT`, off by default, read by
  `Saas::multiTenant()`. In single tenant nothing in the app changes.
- `Saas::staff($panel)` adds the staff plugin to the panel, in multi-tenant only. Its permissions, and
  the roles that hold them, stay when the mode is turned off and on. There are no staff screens yet.
- Workspaces and their people: `saas_workspaces` and `saas_members`, empty in single tenant. The
  `Workspaces` class creates a workspace, invites, accepts, changes roles, removes, leaves and
  transfers; `Ability` says who may do what.
- `accessibleTo($user)` on workspaces, members and every model that uses `BelongsToWorkspace`, and
  `Saas::entity()` to declare such a model.
- `Testing\Isolation`: a test for apps that nobody reaches another workspace.
- Limits and features: `Saas::for($owner)` answers `limit`, `used`, `remaining` and `allows`, and
  `Saas::feature()` declares a feature. An override for one person goes before the free default, which is
  1 workspace and 1 of each entity type. `saas_overrides` is a new table, empty in single tenant.
- Creating, restoring and moving an entity, creating a workspace and a transfer are refused with
  `LimitReached` when the owner has no room, also when many try at once. In multi-tenant the first
  three need a transaction.
- An entity is written first and counted after, so many first-time customers at the same moment no longer meet
  a deadlock. One that is refused leaves no row, and its `created` and `saved` events are not sent.
- `EntityAbility`: who may do what with an entity. `Saas::entity()` takes a label and what members may
  do, seeing and editing unless the app says otherwise.
- `Testing\Isolation` tests actions on entities.
- Inactive: when an owner has more than their limit, the oldest stay in use and the rest waits, and comes
  back when there is room. Nothing is deleted. `Activation` lets customers switch workspaces and entities off
  and on, `isActive()` and `active()` say what is in use, and `ActivationChanged` is sent after the commit.
- Corrected: a transaction that tries again needs a model made or loaded inside it.
- `saas:on` prepares an app for multi-tenant and finishes after it is turned on, `saas:off` shows what turning it
  off means and tells the app what is in use again. Both have `--dry-run` and can be run again. They never
  guess an owner, and nothing in use becomes inactive unless `--apply-limits` says so. The owner who gets what has no
  workspace is unlimited for it only in a first preparation; later their limit goes up just far enough. The old and
  new limit are shown.
- `Http\EnsureReady` for pages of customers: 503 while multi-tenant is on and not set up. Staff see a notice then,
  and when entities have no workspace.
- The MIT licence is included as a file.
