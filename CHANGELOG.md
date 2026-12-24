# Changelog

## Unreleased

- The package, with the tenancy mode: `SUNRICE_MULTI_TENANT`, off by default, read by
  `Saas::multiTenant()`. In single tenant nothing in the app changes.
- `Saas::staff($panel)` adds the staff plugin to the panel, in multi-tenant only. Its permissions, and
  the roles that hold them, stay when the mode is turned off and on.
- Workspaces and their people: `saas_workspaces` and `saas_members`, empty in single tenant. The
  `Workspaces` class creates a workspace, invites, accepts, changes roles, removes, leaves, and
  offers a workspace to a member, who takes it over; `Ability` says who may do what.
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
- Staff screens, in multi-tenant only: Customers, Workspaces and Settings → Access. Staff give one customer a limit or
  feature of their own, a number or unlimited, with an end date or without, switch a workspace or what is in it
  off and on, give a workspace to someone else, and set the free limits, closed types and features of everyone. Each
  change has its own permission and needs a reason. The activity log shows who, the old and new value, and why.
  What goes out of use is shown before saving. Nobody can change what they may have themselves.
- The new permissions go to no role by themselves, "administrator" included. Super admins have them.
- New free limits are applied to everyone by queued jobs, so an app needs a queue worker.
- Whoever owns a workspace cannot be deleted from any screen or by code that deletes the model.
- The pages are in `dist/`: `php artisan sunrice:assets` publishes them.
- The customer panel, in multi-tenant only: an app extends `CustomerPanelProvider`, and signing in, the profile and
  signing out are Sunrice Account's. A first page that says what to do next, workspaces (make, rename, switch off and
  on, delete an empty one) and what is in use against the limit, with why something is not in use and what to do.
- `CustomerResource`, the base of an app's screens there. Its `query()` and `can()` are final: what somebody may see,
  export, restore or delete follows their role in the workspace of each record. The panel does not start with any other
  resource, nor with one of a model that is no entity and has no `scope()` and `allowed()`. For something that
  belongs to an entity, `within()` asks the role and state of that one.
- `Isolation::panel()` asks every route of the customer panel as everybody, and fails for a route without a case. It searches
  each answer for another workspace, and tries whether a field tells what others have. It also fails for what it could
  not run, such as an action whose form got no valid input.
- An address that changes is not verified any more, whoever changes it, in multi-tenant.
- Sunrice Account cannot take away the personal data of who still owns a workspace.
- An entity without a trash is deleted, and switched off, by the owner only.
- The name of a workspace has no web address or hidden characters in it.
- People and invitations in the customer panel: invite by email, withdraw, accept, change a role, remove, leave, and offer
  a workspace to a member, who takes it over. The link of an invitation works once, for seven days, only for the
  verified address it went to. The table has only a hash of its token. Open
  invitations are withdrawn when who sent them is removed, leaves, or may no longer send them. The list of people
  says who invited each.
- One person sends 20 invitations and offers an hour at most and 3 a day to one mailbox, which gets 20 a day from all.
  An open invitation keeps its link when its mailbox gets no more.
- Mails about an invitation, a removal, an offer and a transfer. They are queued, so an app needs a queue worker, and
  their links start with `APP_URL`. A name that looks like an address is not in them.
- Settings → Access can close making workspaces, inviting and transfer for customers. It is then refused on the server
  too, and open invitations and offers stop working.
- `CustomerTool`, the only kind of tool the AI access of the customer panel takes. It has one resource and one
  ability, and does what the person of the token may do with that resource at that moment. A read-only token
  changes nothing. No tool deletes for good.
- `CustomerLink`: a link to one record, for one person, that works for an hour and at most a week. They sign in, and
  still have to be allowed. For anyone else it is a page that doesn't exist.
- `Isolation::panel()` asks these tools and links as everybody too, and fails for one that never ran.
- Who signs in without going anywhere lands in the customer panel: `/account` opens it.
- Texts in Indonesian, the staff screens included.
- The MIT licence is included as a file.
