# Working on Sunrice SaaS

Read [SPEC.md](SPEC.md) and [PLAN.md](PLAN.md) first. The spec is approved.

This repository is public. Never name clients, private repositories or live sites in code, documents, commits or pull requests, and never describe an unfixed weakness of a real site.

## The owner's rules

- Lean and robust, crafted like an artisan: the smallest clear design, idiomatic Laravel, no speculative abstractions. Challenge every table, setting and class in your own draft and cut what does not earn its place. Modular means a few meaningful switches, not a switch for everything.
- Tests never construct and destroy a MySQL database per test: migrate once per process, roll back a transaction per test.
- A run of the tests stays short: about a minute. A test that takes seconds says why, or gets faster.

## Never break these

- Single tenant is the default. With the mode off, the package changes nothing in an app. Only `Saas::multiTenant()` reads the mode. Commands never write the environment value.
- Nothing is deleted because of expiry, a downgrade or a switch. It becomes inactive.
- Off never loses data or silently cuts off paying customers.
- Access is refused unless declared. Every query for a customer starts from `accessibleTo($user)`. No global scope, no stored current workspace, nothing about access kept in a session.
- `Saas::only()` only narrows. Whatever reads or writes something of a workspace or its owner for a person goes through `Workspaces\Access`, or asks `Workspaces\Scope` itself, with a row in SPEC 8.10 and a test. Limits count everything, also inside it.
- Customer screens extend `CustomerResource`, customer tools extend `CustomerTool`. Their scope and rule are final.
- Members never see plans, invoices, payments, staff notes, or anything of another workspace. "Not found" is the same for missing and forbidden.
- `workspace_id`, `owner_id`, `role`, `inactive_reason` and every id from a request are checked on the server.
- Limits are checked for the workspace's owner, in a transaction, after locking the owner's row. Lock order: users by id, workspace, subscription, invoice, payment.
- An issued invoice is never edited. Money is a whole number.
- Manual approval and gateways end in the same `SettlePayment` step, which is safe to repeat.
- Every change staff make to a customer needs its permission, a reason, and the old and new values in the log. `Staff\StaffChanges` is the only place that makes them.
- The package never knows what an entity is.
- Every text has a line in `lang/id.json`, with the same placeholders.

## How to work

- One PR per item in PLAN.md, with its acceptance checks as tests.
- A new entity, route, action, field with relations, export or tool gets its case in the isolation test in the same PR.
- A release that customers can reach needs the security review of PLAN.md first.
- Changes in Sunrice Admin are additive and do nothing in an app with one panel. Run the canary before tagging.
- Use only what Sunrice Admin and Account mark `@api`. If something is missing, change it there in its own PR.
- Never put staff screens, permissions or settings in the customer panel.
- Never read or print an app's `.env`.
- When behaviour changes, change SPEC.md in the same PR.
- Do not push, publish or create repositories unless the owner asks.

## Indonesian

Write what a good Indonesian bank app or hosting panel would say on that screen, not a translation: read what the text does, put the English away, and change the order or drop what the screen says already. Friendly, professional and short. The result comes first, "Anda" only where it is needed, a button is one to three words with the verb first. No slang, no official language. Money, dates, access and what can't be undone stay exact.

One word per thing:

| English | Indonesian |
|---|---|
| workspace, member, owner, workspace admin | workspace, anggota, pemilik, admin workspace |
| staff | tim kami (a customer reads it), admin or tim admin (staff read it) |
| plan, trial, grace period, renewal | paket, masa uji coba, masa tenggang, perpanjangan |
| limit, room within it, same as everyone | batas, kuota, standar |
| in use or on, not in use or off | aktif, nonaktif |
| billing, due date | penagihan, jatuh tempo |
| unpaid, overdue, in review, paid, void | belum dibayar, lewat jatuh tempo, sedang diperiksa, lunas, dibatalkan |
| way to pay, proof, money that came in | metode pembayaran, bukti transfer, dana |
| refund, credit for unused days | pengembalian dana, sisa nilai paket sebelumnya |
| tax, tax number | pajak, NPWP |
| withdraw (an invitation, an offer) | tarik |
| invoice, file, upgrade, server key | the same |

## Commands

```bash
vendor/bin/pest tests/Limits   # While you work: only what you touch. Or a file, or --filter="gives nobody".
composer test:quick            # Now and then: all but the walks of the isolation test. Half a minute.
composer test                  # Once, before you push: everything, on SQLite in memory. A minute.
composer lint                  # Pint (test mode); composer format fixes
composer analyse               # Larastan, level max
npm ci && npm run build        # the staff and customer pages, into dist/: commit both
npm test                       # what these pages do in a browser, without one. A few seconds.
```

Both use three processes, so that a machine with four cores can go on with something else.

- `Isolation::panel()` asks about 2,000 requests to walk past everything as everybody. That happens in full where it says something: once here, and once for the README. **An example of one leak looks at its own part**, with `->only(['sites.edit'])`, and says which message it expects.
- `admit()` and the people that `Isolation` makes up send no mail: rendering one takes longer than a small test. A test about mail invites somebody itself.

For MySQL, set `DB_CONNECTION=mysql`, `DB_HOST`, `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD`. **Its tables are dropped once at the start**, so use a database of its own. With `--parallel` each process makes one beside it, once, and leaves it there: `saas_1`, `saas_2`. Do run it: a schema change inside a test ends the test's transaction on MySQL only, and `tests/TestCase.php` then fails that test. `--exclude-group=examples` leaves out the tests of the isolation test itself, which need no real server. GitHub does that on MySQL.
