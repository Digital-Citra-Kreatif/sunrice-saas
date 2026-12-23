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
- The MIT licence is included as a file.
