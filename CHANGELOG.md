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
- `EntityAbility`: who may do what with an entity. `Saas::entity()` takes a label and what members may
  do, seeing and editing unless the app says otherwise.
- `Testing\Isolation` tests actions on entities.
- The MIT licence is included as a file.
