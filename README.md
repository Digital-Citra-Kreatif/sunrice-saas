# Sunrice SaaS

Workspaces, plans, invoices and payments for SaaS products built on Sunrice.

**Status: in development. Not ready for use.**

- [SPEC.md](SPEC.md): what it does and why. Page one is a plain summary; the last section lists the decisions.
- [PLAN.md](PLAN.md): the build order, one PR per item.
- [AGENTS.md](AGENTS.md): rules for anyone, person or agent, working here.

Single tenant is the default: installed, it changes nothing until multi-tenant is turned on, and it can be turned off again.

## The staff screens

Add them to the panel in your `PanelProvider`: `return Saas::staff($panel->path('admin'));`. In multi-tenant, staff then have Customers, Workspaces and Settings → Access.

- Run `php artisan sunrice:assets` after every install and update, and keep a queue worker running: new limits for everyone are applied by jobs.
- Super admins see the screens. Give other roles the permissions under "SaaS" in Roles. No role gets them by itself.
- Set `activity.keep_days` in `config/sunrice-admin.php` to `null` if you want to keep who changed what, and why, for ever.

## Requirements

Requires `sunrice/admin`. The customer area also needs `sunrice/account`. `sunrice/cms` is optional.
