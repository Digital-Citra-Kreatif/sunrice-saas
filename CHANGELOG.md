# Changelog

## Unreleased

- The package, with the tenancy mode: `SUNRICE_MULTI_TENANT`, off by default, read by
  `Saas::multiTenant()`. In single tenant nothing in the app changes.
- `Saas::staff($panel)` adds the staff plugin to the panel, in multi-tenant only. Its permissions, and
  the roles that hold them, stay when the mode is turned off and on. There are no staff screens yet.
