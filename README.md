# Sunrice SaaS

Workspaces, plans, invoices and payments for SaaS products built on Sunrice.

**Status: in development. Not ready for use.**

- [SPEC.md](SPEC.md): what it does and why. Page one is a plain summary; the last section lists the decisions.
- [PLAN.md](PLAN.md): the build order, one PR per item.
- [AGENTS.md](AGENTS.md): rules for anyone, person or agent, working here.

Single tenant is the default: installed, it changes nothing until multi-tenant is turned on, and it can be turned off again.

Requires `sunrice/admin`. The customer area also needs `sunrice/account`. `sunrice/cms` is optional.
