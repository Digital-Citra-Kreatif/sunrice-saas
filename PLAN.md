# Build plan

Follows [SPEC.md](SPEC.md). One PR per row. Each phase can be released and used on its own.

## Order

| Phase | Repository | Result |
|---|---|---|
| Before | sunrice-account | Registration can no longer give staff access. **Built separately, not planned here** |
| 0 | sunrice | An app can have a second panel |
| 1 | sunrice-saas | Tenancy mode, workspaces, members, entities, limits |
| 2 | sunrice-saas | Plans given by hand, grace |
| 3 | sunrice-saas | Invoices, bank transfer, history |
| 4 | sunrice-saas | Midtrans |
| 5 | sunrice-tickets | Support tickets |

Changes to the order first proposed:

- **Phase 0 is new.** Customer screens need the second panel. PRs 1.1 to 1.5 do not, and can be built at the same time.
- **The Account fix comes first.** The customer panel (1.6) needs the release that contains it (SPEC 13.1).
- **Overrides move from phase 2 to phase 1.** Existing customers must keep what they have when limits arrive, before plans exist.

## Every PR

- Pint, Larastan and the tests pass. The changelog is updated.
- Tests migrate **once per process** and roll back a transaction per test. They never create and drop a MySQL database per test.
- Tests of concurrency need real commits. They use the already migrated database, unique rows, and remove only those rows.
- The **isolation test** passes for every entity, route, action, export and tool (below).
- From 1.1 on, the suite also proves single tenant: with the mode off, the app has the same routes, permissions, navigation and schedule as without the package.

### The isolation test

One reusable test, `assertIsolated()`, shipped with the package so apps run it on their own entities and pages.

It builds two workspaces with two owners. In each: a workspace admin, a member, a former member, an open invitation, active and inactive entities, one in the trash, a file, an invoice and a payment. Every value in the second workspace contains a marker text. Then, as each actor of SPEC 8.1:

1. **Read.** It calls every route of the customer panel, search, filter and relation option, export, file and tool. The marker must not appear anywhere in an answer, header, message or mail to the first workspace's people.
2. **Same answer.** A record of the other workspace and one that does not exist give the same status and the same page.
3. **Write.** It sends every action and form with the other workspace's ids: record, `workspace_id`, relation and bulk. It adds `owner_id`, `role` and `inactive_reason` to each form. Nothing in either workspace changes, except what the matrix allows.
4. **Roles.** Every row of SPEC 8.2 is a case, for active and inactive.
5. **Removal.** With a page open, a token, an upload link and a queued job ready, the member is removed. All four are refused at the next use.
6. **Complete.** Routes, actions, relation fields and tools are listed from the running app. One without a case, a scope or an ability **fails the test**. A new page cannot be forgotten.

In code it is `Sunrice\Saas\Testing\Isolation`. 1.2 has the workspaces, all actors, `read()`, `find()` and `action()`, and fails for an entity type without a case and an action without an ability. It also reads everything before and after the second workspace exists: the answers must be the same, which catches a count that shows no text. Fields, routes, files and tools are added by the PR that brings them.

### Security review

Before each release that customers can reach, someone who did not write the code reviews it against SPEC section 8 and tries to break it: other people's ids, changed requests, reused and forwarded links, a removed member, two tabs, tokens at the wrong endpoint, and what error messages say. Findings are fixed and get a test before the release. This applies to 1.6, 1.8, 2.4, 3.4, 4.2, tickets, and to each app that adopts the package.

## Phase 0: named panels (sunrice repository)

Needs the owner's go-ahead, because that repository's `AGENTS.md` now says multiple panels are out of scope. PR 0.1 changes the line. The prototype (SPEC 3.7) showed the design works. It was thrown away: these PRs start clean.

| PR | Contents | Accepted when |
|---|---|---|
| 0.1 | The recording script. Panel id, `Panels` registry, switch on `RouteMatched`, `Panels::run()`, jobs always on the default panel | See "one panel is unchanged" below |
| 0.2 | A second provider: path, guard, access rule, sign-in hook, route names, error pages, activity `via`. Empty by default | Every staff route is absent from the second panel. A customer gets no staff page, and a super admin's customer sign-in has no staff rights. Boot fails without an access rule, without a guard of its own, or with overlapping paths. After sign-in, people return to the page they asked for |
| 0.3 | Resources in a named panel: `Resource::can()` only, no permissions, own search, dashboard and preferences | The role editor and permission table are the same with and without a second panel. A resource without `can()` fails at boot |
| 0.4 | Look: `brand()`, `logo()`, `theme()`, `layout()`, `replacePages()`, `accountUrls()` | Changing Settings → Branding or the staff theme does not change the customer panel, and the reverse. A custom layout still shows messages and form errors. Sign-out ends on Account's page |
| 0.5 | Optional MCP endpoint and AI access page for a named panel. Token column `panel` | A token works only at its own panel. The tool list has only listed tools. Existing tokens work as before. |

**One panel is unchanged.** Written in 0.1 *before* the change, and kept:

1. A recorded list of every route (name, address, middleware, defaults), permission, navigation item and shared page property of a test app with one panel. It must be identical after each PR.
2. `app(Panel::class)` returns the same object in a request, a job, a command and a mail. The container still calls it shared, and no extra route or queue listener exists.
3. Two providers with the default id still fail with today's message.
4. Cached routes give the same result, and a cache made by the version before still works.
5. The existing test suites of Admin and CMS pass without edits. Account and Commerce pass against the branch, also without edits. The same run without the change is kept beside it.
6. `afterResolving(Panel::class)` callbacks run once. Account relies on it.
7. Customer request, staff request, plain page, worker job, inline job and failing job, in one process and with either provider first: each sees the right panel.

**Before the release: the canary** of SPEC 13.4, on local copies of one CMS and one Commerce site. No tag until both compare clean and going back has been tried.

## Phase 1: mode, workspaces and limits

| PR | Contents | Accepted when |
|---|---|---|
| 1.1 | Package skeleton, CI, test base, the mode, `Saas::staff()` | Mode off: nothing differs from an app without the package except empty tables. Permissions and roles survive on, off, on |
| 1.2 | Workspaces, members, roles, `accessibleTo`, **the isolation test** | A stranger finds nothing by list, id or slug. An entity type registered without the trait fails |
| 1.3 | Entities, member abilities, features, defaults, overrides, `Saas::for()`, enforcement | **Twenty simultaneous creations with one place left give exactly one.** Same for restore and transfer. Creating outside a transaction fails loudly |
| 1.4 | Inactive, `Reconcile`, `ActivationChanged` | Lowering then raising a limit returns the same items. `choice` and `staff` items stay off. The event comes once per item, after commit |
| 1.5 | `saas:on` and `saas:off` for workspaces and entities | A dry run changes nothing. Running twice changes nothing more. On, off, new entities, on again: all are back, none lost. On without preparation: customers get 503, the staff panel and public site work. **One orphan added later by a bulk insert closes nothing**: customers keep working and cannot see it, staff get a notice. A new, empty app is open at once |
| 1.6a | Customer panel: base provider with `EnsureReady` first, `CustomerResource`, workspaces, usage, the switch for creating workspaces on the Access page (SPEC 10.1), Indonesian texts. *Needs 0.4 and the Account fix* | The matrix of SPEC 8.2 is tested for entities and workspaces, for everyone in 8.1. `Isolation::panel()` asks every route, found from the router |
| 1.6b | People and invitations: invite, accept, roles, remove, leave, the transfer offer, and the switches for inviting and transfer | A workspace admin cannot touch another admin, the owner or their own role. Expired, reused, withdrawn and wrong-address invitations are refused |
| 1.7 | Staff plugin: Customers, Workspaces, overrides with reason, Access settings, user deletion | Saving a limit runs `Reconcile` for all owners in a job. No reason, no change. The log shows old, new and reason. A feature switched off for everyone wins over an override. Closing an entity type makes nothing inactive. Nobody changes their own limits. An owner of a workspace cannot be deleted from any screen |
| 1.8 | `CustomerTool` and signed links. *Needs 0.5* | Tokens of each kind of SPEC 8.2, removal, and links used by someone else |

## Phase 2: plans by hand

| PR | Contents | Accepted when |
|---|---|---|
| 2.1 | Products, subscriptions, snapshots, resolution order | Editing a product changes nobody's limits until their next period |
| 2.2 | `saas:tick`: expiry, grace, trials, override expiry: remove, log and reconcile | Running it twice changes nothing. After a week without it, nobody lost access early and grace is full length |
| 2.3 | Staff actions: plan, dates, status, grace per user | Each needs its own permission and a reason |
| 2.4 | Customer page: plan, trial, free plan, downgrade, cancel. The page Plan rules: plans, trials, grace. Reminders come with 3.3 | Off and on again loses nothing and ends nobody that day. Members and workspace admins see nothing of it |
| 2.5 | `saas:off` pauses, `saas:on` moves the dates | Thirty days left before, thirty days left after, whatever the time between. Changing only the config value ends nobody |

## Phase 3: invoices and bank transfer

| PR | Contents | Accepted when |
|---|---|---|
| 3.1 | Invoices, numbering, tax, snapshots, print page | Simultaneous invoices have no gap or duplicate. A number format that could give one twice is refused, and tax is 0% until staff set it (SPEC 6.5). Changing a product, customer or seller changes no issued invoice |
| 3.2 | Payments, `SettlePayment`, bank transfer, review | Two staff approving at once give one period. Proofs cannot be opened by others, workspace admins included |
| 3.3 | Renewal, reminders, upgrade credit, late payment | No day is paid twice, lost, or given for nothing, whatever changes between invoice and payment. Every row of SPEC 6.4 has a test, including 31 January and the time zone boundary |
| 3.4 | History for both sides, refunds recorded, the Billing page | With Billing off: pending payments settle, history is visible, paid customers are held |
| 3.5 | `saas:off` with paying customers | It lists them, refuses without the exact number and while proofs wait |

## Phase 4: Midtrans

| PR | Contents | Accepted when |
|---|---|---|
| 4.1 | Client, Snap, webhook | Bad signature refused. Repeated, reordered and wrong-amount messages behave as in SPEC 6.4 and 11.3. The page is closed when the invoice is paid or replaced in another way |
| 4.2 | Status checks for missed messages, switch, staff view | With the webhook blocked, the invoice still settles. The override header is sent with each page. **A payment that arrives in single tenant is recorded, mailed to the seller and listed** |
| 4.3 | What the security review of 4.1 and 4.2 found | Each finding has a test. Money that changes after it came is never silent, no plan ends because nobody can pay, and staff can end everything that waits |

The owner releases 0.4.0 without a try in the sandbox. The README tells each shop to do that itself, with a list, and asks for one real payment of a small amount.

## Phase 4b: for packages that build on this one

| PR | Contents | Accepted when |
|---|---|---|
| 4b.1 | `Saas::only()`: a call held to one workspace, or to chosen things in it (SPEC 8.10) | It only narrows. Without it every answer and the number of queries are the same. Every row of SPEC 8.10 has a test, and each rule taken out makes one fail |
| 4b.2 | `Saas::amount()`: so much of something a month, in plans, for everyone and for one customer (SPEC 5.4) | Not set is 0, for existing plans too. Every place that shows it has a test and says "per month". It never takes anything out of use. A smaller plan says what is lost. Without an amount every screen is the same |

## Phase 5: tickets

A separate package, `sunrice/tickets`, with its own short spec first. It uses workspaces, the two panels and the isolation test, and `sunrice/saas` does not know about it.

## Main risks

| Risk | Answer |
|---|---|
| A customer reaches another customer's or staff data | Final scope and rule in one base class, the isolation test, a separate security review, an empty panel with its own guard |
| Phase 0 changes an existing app | Recorded lists written before the change, other packages' suites unedited, the canary before the tag |
| Someone turns the mode off with paying customers | The command lists and refuses. Paid days pause. Late payments are recorded |
| Servers disagree while the mode changes | Prepare before, finish after: both commands are run twice. Customers see 503, not data |
| Limits passed by simultaneous requests | Row lock, locking count, real concurrency test |
| A scheduler or switch cuts off paying customers | Status is the truth, grace is never backdated, held subscriptions |
