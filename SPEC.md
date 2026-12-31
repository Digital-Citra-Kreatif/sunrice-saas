# Sunrice SaaS: specification

Status: approved on 23 December 2026, with the recommendations in section 15. Being built. The build order is in [PLAN.md](PLAN.md).

## 1. Summary

`sunrice/saas` gives an app the parts every SaaS product needs: workspaces with members, plans with limits, invoices, payments and subscriptions. The app brings only its own thing (a site, for a hosting product).

**Single tenant is the default.** Installed and left alone, the package changes nothing: no customer area, no limits, no scheduled work, no new screens. Multi-tenant is turned on on purpose, with one config value and one command, and can be turned off again without losing anything (sections 2.2 and 2.3).

**How it works for a customer.** They register, create a workspace, invite people and create things in it. A plan says how many workspaces and things they may have (**capacity**) and which features they get (**capability**). They choose a plan, get an invoice, pay by bank transfer or Midtrans, and the plan starts. The plan belongs to the person who owns the workspaces. Members use the owner's capacity and pay nothing.

**What a member can reach.** Only the workspaces they belong to, and there only what their role allows. By default a member may see and edit things but not create, delete or export them. They never see the plan, invoices, payments or anything about other workspaces. Whatever has no declared rule is refused, not shown (section 8).

**What happens when they stop paying.** They get reminders, then a grace period with nothing taken away. After that the free limits apply, and whatever no longer fits becomes **inactive**: still there, readable and exportable, but not in use. Nothing is deleted. Paying again brings it back.

**How it works for staff.** They manage products, review transfer proofs and see every invoice and payment. For any customer they can change the plan, dates, status, limits, features and grace period by hand. Every such change needs a permission and a reason, and is logged with the old and new values.

**Where people work.** One app has two panels built from the same Sunrice Admin code:

| | Staff panel | Customer panel |
|---|---|---|
| Address (example) | `/admin` | `/app` |
| Sign-in | the panel's own login | Sunrice Account's sign-in page |
| Session guard | `web` | `account` |
| Who may enter | people with `sunrice.access` | verified accounts |
| Built-in screens | all, as today | none, until opted in |
| Look | Settings → Branding, as today | its own brand, theme and layout |

Sunrice Admin allows one panel per app today, so **named panels** must be added to it first (section 3). An app with one panel must not notice.

**Size.** Nine SaaS tables and two shared Notifications tables, one mode, a short page of switches, two commands and one scheduled task. The app talks to one small API: *how many, how many left, is this allowed*.

**Packages.** Requires `sunrice/admin`. The customer panel also needs `sunrice/account`, but Composer only suggests it: Account's public pages go live as soon as it is installed, and installing this package must change nothing. It has to be 0.3.16 or newer, from where on a verified address says whose account it is: Composer refuses an older one beside this version, `saas:on` doesn't prepare an app that has one, and in an app that is on already both `saas:on` and the dashboard say so, and customers go on. `sunrice/cms` is optional. `sunrice/commerce` is not involved.

**Tested, not only read.** The panel design was built as a throwaway prototype and run against the existing test suites (section 3.7).

### Sources

Existing code was read at these commits and is cited as `repo:path`.

| Short name | Repository | Commit |
|---|---|---|
| `admin:` | sunrice, folder `packages/admin/` | 57234af (0.8.23) |
| `account:` | sunrice-account | ef3f949 (0.3.13) |
| `commerce:` | sunrice-commerce | c497e36 (0.6.152) |
| `midtrans:` | sunrice-commerce-midtrans | 8883d9d (0.3.2) |

## 2. Words and tenancy mode

### 2.1 Words

| Word | Meaning |
|---|---|
| Owner | The user a workspace belongs to. Their plan pays for it. |
| Member | A user invited into a workspace, with the role `admin` or `member`. |
| Entity | Something the app keeps in a workspace and wants counted: a site. |
| Capacity key | A quantity limit: `workspaces`, or an entity type such as `sites`. |
| Amount | So much of something each month, such as exports. An app or package declares it and keeps count (5.4). |
| Feature key | A yes/no capability, such as `custom_domain`. |
| Product | A plan for sale: prices, limits, features. |
| Subscription | What one user has now. One row per user, kept for life. |
| Inactive | Kept but not in use. Never means deleted. |
| Mode | Single tenant or multi-tenant, for the whole app. |
| Orphan | An entity without a workspace. Normal in single tenant. |

### 2.2 Tenancy mode

One value decides: `sunrice-saas.multi_tenant`, from `SUNRICE_MULTI_TENANT`, default `false`. Only `Saas::multiTenant()` reads it.

**Single tenant, with the package installed**

| Part | What it does |
|---|---|
| Customer panel | Its provider registers nothing. Admin then has one panel and never loads the code for a second |
| Staff panel | The SaaS plugin is **not added**, so there are no screens, permissions, settings or widgets. An app adds it with `Saas::staff($panel)`, which looks at the mode |
| Limits and features | Everything is unlimited and allowed. The trait's checks do nothing |
| Entities | Work as before. `workspace_id` is ignored and new rows leave it empty |
| Scheduled work | None |
| Routes | None |
| Tables | `migrate` creates the nine SaaS tables and the shared Notifications tables, empty. This is the only visible difference |

One exception: when Midtrans keys are configured, the webhook route and the check for pending payments (`saas:midtrans`) stay in both modes, so late money is never lost. An app that never sold anything has no keys, so it has neither.

Leaving the plugin out, instead of adding an empty one, matters. Admin deletes the permissions of a plugin that is on the panel but no longer declares them (`admin:src/Actions/Permissions/SyncPermissions.php`). Left out, `saas.*` permissions and the roles that hold them stay as they are, also when someone edits a role (`admin:src/Users/RoleResource.php`).

### 2.3 Two commands

`saas:on` and `saas:off`. Both have `--dry-run`, can be repeated, print what they did and what comes next, and exit with an error when something is missing. The dry run is the readiness check, so there is no third command.

**They never write the environment value.** With several servers, containers or a cached config, a command cannot know where the value lives or whether all servers have it. It prints the exact line and steps instead.

**Turning on**

| Step | Who | What happens |
|---|---|---|
| 1 | Deploy | Install, `migrate`. Still single tenant |
| 2 | `saas:on --owner=you@example.com --dry-run` | Checks tables and entity columns, and later package versions, scheduler, log retention and the customer panel, each with the PR that needs it. Counts orphans, and shows who gets them, how many members will see them, the owner's limit before and after, and who has more in use than the limits allow |
| 3 | Same, without `--dry-run` | Creates a workspace for that owner (or uses `--workspace=slug`) and puts the orphans in it, trash included. The limit of the owner goes up so that nothing of it is switched off: without a limit in a first preparation, else just high enough (below) |
| 4 | Operator, every server | Set the value, `optimize` where the config or the routes are cached, restart queue workers |
| 5 | `saas:on` again, same options | Picks up what was created meanwhile, moves the dates of what was paused, applies limits, says "ready". Not while the customer panel has no routes, because they were cached before the switch |

**The owner's limit.** What the orphans need is never taken out of use, and never more is given than that:

- *First preparation*: the mode is off and there is not one workspace yet. The entities are from before there were limits, so the owner gets an unlimited override for those types.
- *Any other time*: the limit goes up to what the owner then has in use, orphans included, and no further. A limit that is high enough, or unlimited, stays as it is, with its end date and reason.

The mode alone is not enough to tell these apart. An app can be turned off after months with customers and prepared again, and then a customer with a limit would become unlimited for good because staff added something meanwhile. The command prints the old and the new limit and warns when it goes up, because an override goes before any plan (section 5.1). An app that was switched on unprepared gets the second kind: everything stays in use, and staff raise the limit when more is needed.

An app that already has workspaces, copies them with its own migration first. `saas:on` then finds no orphans.

**It never guesses, and looks before it changes anything.** When an answer is missing it says so, exits with an error, and has changed nothing:

- *Whose are the orphans?* Always named: `--owner` or `--workspace`. An owner without a workspace gets one, an owner with one gets them there, and an owner with more has to be asked for with `--workspace`. The account has to be verified and not locked, and the workspace in use.
- *What about people who have more in use than the limits allow?* They are listed with what would become inactive. `--keep` gives each an override for what they have in use now, without an end. What an earlier override said is kept in the reason. `--apply-limits` lets it become inactive. To prevent it in another way, raise the free limits first. So turning the mode on never takes something out of use that nobody was told about. Answer this before the switch: from then on limits count. What limits had made inactive before the mode was turned off becomes inactive again: the dry run shows how many, and asks nothing.

The override comes before the entities move, and each thousand of them is one transaction, which raises it again when one was added meanwhile. Stopped halfway, nothing is lost, and running it again finishes it. Orphans change only their `workspace_id`. Measured on MySQL 8.0 for 100,000 entities: 8 seconds to give them to one owner in a first preparation and 15 later, and with 5,000 owners who have them already, 21 seconds for the dry run, 87 to finish and about two and a half minutes with `--keep`.

**Mode on, but not ready.** Not ready means the package's tables or the entity columns are missing, or the app has entities but not one workspace: `saas:on` was skipped. A new app with neither is ready, so its first customer can start. This is looked up in the data once for each request, so no marker can be wrong. Pages of customers ask it first, with the middleware `EnsureReady`. In single tenant that answers 404.

**An orphan never closes the panel.** One row from a bulk import must not lock out every customer. No customer query can match an orphan, so it is hidden, not dangerous. Staff see a notice with the number of orphans, and `saas:on` assigns them. Every member of the workspace sees them from then on.

| | Not ready |
|---|---|
| Customer panel | A 503 page: "We are still setting this up." No data |
| Its MCP endpoint | Every tool answers the same words, and does nothing |
| Staff panel | Works. A notice says that the developer has to finish the setup. SaaS screens stay hidden while their tables are missing |
| Public site | Works. An entity without a workspace counts as active, in this state and after. Only `active()` needs the app's own column, in either mode, so the app migrates before it uses it |
| Staff creating an entity | Still possible without a workspace. Once ready, a workspace is required |

**After an update, before `migrate`.** The code of a new version is there before its tables and columns are. Everything that was there then answers as it did in the version before, so a site goes on, and customers can add what they may. Only what is new has to wait: its pages are not found and not in the menu, and `saas:on` names the tables that are missing. It is looked up once for each request or job, so a worker sees it when `migrate` has run.

**Turning off**

| Step | Who | What happens |
|---|---|---|
| 1 | `saas:off --dry-run` | Lists customers who lose access, paid subscriptions with their end dates, open invoices, payments under way at Midtrans, payments that wait for an answer, and entities switched off by hand |
| 2 | `saas:off --paying=3` | Refuses unless the number is exactly the paying customers listed, so nobody is overlooked. Refuses while payments wait for review. One that is under way at Midtrans is no reason to wait: it is recorded if it comes |
| 3 | Operator, every server | Set the value to false, `optimize` where the config or the routes are cached, restart workers |
| 4 | `saas:off` again | Pauses the plans and limits that have an end date, and tells the app about entities that are in use again |

*A paying customer* has a plan that an invoice paid for: the period that runs, or the next one. Who has a plan that staff gave, or one that is free, isn't counted. The first twenty are listed with what they have and until when, and all of them with `-v`.

While the mode is on, `saas:off` changes no row at all, and the dry run says the same words without refusing. After the switch it never refuses: the customers are locked out by then, and their days have to be paused. It says how many proofs still wait.

**Paid days pause.** Thirty days left before are thirty days left after, whatever the time between:

- *The pause* is a date with each running plan and each limit of staff's that has an end: `paused_at`. From then on nothing ends it, in either mode, until its dates are moved. It is set after the switch and not before, so nobody gets days while they could still use the app.
- *From which day?* The switch and the command can be hours apart. `saas:off` takes the last run of `saas:tick`, which does nothing in single tenant, and now if it doesn't know that. It prints the day. When that is wrong, `--since=2027-01-31` says which it was. The command can be run again with an earlier day, never with a later one. What was changed after that day counts from its change.
- *The move* is a number of whole days: from the day of the pause to the day of `saas:on`, by the calendar where the business is. Every end keeps its time of the day, also when the clock changes in between. Each person is one transaction with a line in the activity log. Who fails is reported, stays paused and keeps what they have. Running it again does the rest. Measured on MariaDB with 5,000 people who have a plan and a limit until a day: 8 seconds to pause, two minutes to move. Customers use the app meanwhile.
- *Between the switch and `saas:on`* what is paused still doesn't end. Pages show the dates as they would be moved today. When staff or the customer change something, its dates are moved first. Staff see a notice to ask their developer.

| Has a date | Moves |
|---|---|
| Period, trial, a cancelled plan that runs until its end | Yes |
| A next period that was paid early | It begins at the moved end, with all its days |
| The last day of an open invoice | Yes, also of who has no plan yet. Until then nothing makes the invoice void. Its number, date and amounts stay as they were |
| Grace that is running | Yes, with the end of the period before it |
| Limits, features and days of grace that staff gave until a day | Yes. Staff who meant a day on the calendar set it again |
| What they chose for the next period | It stays chosen, and begins at the moved end |
| Without an end, or ended before the pause | No |
| When they cancelled or had their trial | No: that is what happened |
| Invitations and offers of a workspace | No: they can be sent again |

**What happens to what exists**

| | While off | When turned on again |
|---|---|---|
| Workspaces, members, roles, overrides, products, settings | Kept, not used | As they were |
| Customers | The panel is gone. They can still sign in to Account. Their AI tokens and signed links are refused | Access as before |
| Entities | All managed by staff as in any single-tenant app. New ones get no workspace | `saas:on` asks where orphans go. The others are still in their workspace |
| Inactive entities | `limit` and `workspace` no longer count, so they are in use. `choice` and `staff` stay off: someone decided that | Limits apply again |
| Subscriptions, limits until a day | Paused. No expiry, no reminders | Their dates move forward by the days spent off. Nobody pays for days they could not use |
| Open invoices | Kept, cannot be paid by customers | As many days to pay as they had left |
| Pending gateway payments, late webhooks | **Recorded.** The payment goes to `review` and nobody gets a plan. The email address of the seller gets a mail with the invoice, the amount and the order at Midtrans, and `saas:off` lists it | Staff approve it, or give it back in Midtrans and record that |

If someone changes the value without the commands, nothing is lost and nobody is ended that day. Dates are then not moved, and what ended meanwhile gets days of grace from the moment the scheduler notices (section 6.4). `saas:off --since=` before turning it on again still gives the days back. Do that for a second time in single tenant: who already got days because of the first, and no new period since, can end on the day the app is multi-tenant again.

**Why `workspace_id` may be empty.** A single-tenant app has no workspaces, so an invented default one would be a row every staff query has to know about and explain. Empty is honest, and it is safe: no customer query can match it. When multi-tenant is on and ready, the trait requires a value.

**The mode is not a switch.** The mode says whether customers exist in this app at all. It belongs to the developer and needs a deploy. The switches in section 10 say what customers may do while they exist. They belong to staff. To stop selling, turn off Billing. Never use the mode for that.

## 3. Two panels in one app

### 3.1 Recommendation

Add named panels to `sunrice/admin` and build the customer area as a second panel.

| | Second panel in Admin (**recommended**) | Separate customer frontend |
|---|---|---|
| Forms, tables, filters, actions, dialogs, dark mode, languages | Reused | Built and maintained again |
| Entity screens | A resource class, as the app's staff screens are now | New controllers and React pages for each |
| Cost before the first customer screen | Five PRs in Admin (PLAN phase 0) | None in Admin, but a new frontend, build and component set |
| Main risk | A leak between panels, or a change to existing apps. Handled by an empty-by-default panel and the tests in PLAN | Two interfaces drifting apart, and access rules written twice |
| Design freedom | Tokens, layout and whole pages. Small components stay shared | Complete |
| When it is the better choice | | The customer product must look nothing like a panel |

A separate frontend remains possible later: limits, billing and workspace rules do not depend on the panel.

### 3.2 What is there today

- `admin:src/PanelProvider.php` binds `Panel::class` as a singleton and throws when a second provider registers.
- `admin:src/PanelRoutes.php` fixes the route prefix `sunrice.admin.` and always loads the login, account, settings, activity and help routes.
- `app(Panel::class)` appears in 35 files of Admin, 23 of CMS, 11 of Account and 6 of Commerce. `sunrice.admin.` route names appear 126 times in Commerce alone. Changing those calls is not an option.
- `admin:src/Panel.php` already keeps path, guard, navigation, resources, plugins, dashboard and bundles **per object**. That is what makes a second panel affordable.
- The Sunrice repository's `AGENTS.md` lists multiple panels as out of scope. Phase 0 must change that rule.

### 3.3 The design

```php
// The existing provider needs no change. Its id is "admin".
final class AdminPanelProvider extends PanelProvider { /* as today */ }

// The base class is Sunrice SaaS's: id "customer", and it registers nothing in single tenant.
final class CustomerPanelProvider extends \Sunrice\Saas\CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->brand('Acme')->logo('images/logo.svg')->theme('css/customer.css')
            ->resources(SiteResource::class);
    }
}
```

The guard, who gets in, signing in (which remembers the way back), the profile and signing out are Sunrice Account's. The base class sets them after `configure()`, and its `panel()` is final, so an app cannot change them by mistake.

**Two pieces are added:** an internal registry, `Panels`, holding the panels by id, and an id on `Panel`. There is no new config file, table or setting.

**Which panel is current**

| Situation | `app(Panel::class)` gives |
|---|---|
| Request to a panel's route (web or MCP) | That panel. Its routes carry the id, read on Laravel's `RouteMatched` event, before middleware and controllers are built |
| Any other request (site, Account pages, webhooks) | The default panel, `admin`, as today |
| Queued jobs, on every queue driver | The default panel, also when a customer's request runs the job inline. The request then gets its panel back |
| Console, scheduler, mail | The default panel, as today |
| Code that addresses the other panel | `Panels::get('customer')` for a URL or mail brand, or `Panels::run('customer', $callback)` |
| A 404 with no matching route | The panel whose path the address is under. `admin:src/Http/ErrorPages.php` already decides by path |

**How.** The default panel stays the singleton it is today. When a route of a named panel is matched, that panel's object takes its place in the container (`app()->instance()`), and the next request puts the right one back. `Panels::run()` does the same around a callback. The registry and its listeners are created by the first named panel, so an app with one panel never has them. An app's own route outside a panel can carry a panel's id too: a REST API beside the panel needs that.

**Rules the prototype confirmed**

- The switch happens on `RouteMatched`. That is early enough for `Panel` in the constructor of middleware and of controllers, also the controllers Laravel builds before any middleware.
- Account defines its guard in an `afterResolving(Panel::class)` callback (`account:src/AccountServiceProvider.php`). It runs once. A named panel resolves the default one before it boots, so the guard is there in either provider order.
- `Impersonation` is the only shared service in Admin, CMS, Account and Commerce that keeps a `Panel` from its constructor. It is always given the default panel.
- Jobs do not inherit the panel. A job started by staff that mails a customer would pick the wrong one. Code that speaks to customers names the panel.

**Per panel**

| Concern | Default panel | Named panel |
|---|---|---|
| Route names | `sunrice.admin.*` | `sunrice.{id}.*` (the same formula) |
| Path | as today | Required. Panels may not share or nest paths |
| Guard | as today | Required, and must differ from the default panel's |
| Access | `sunrice.access` | `access()` closure. Boot fails without one |
| Permissions | spatie permissions, synced as today | None. Registering one fails at boot |
| May a user do this? | Policy or permission, then `Resource::can()` | `Resource::can()` only. Boot fails if a resource does not define it |
| Super admin | May do everything (`Gate::before`) | No bypass: the rule applies to the default panel only |
| Navigation, resources, plugins, dashboard, bundles | own | own |
| Brand | Settings → Branding | `brand()`, `logo()` in code. Branding settings do not affect it |
| Theme stylesheet | `sunrice-admin.theme.stylesheet` | `theme()` |
| Table preferences | as today | stored under the panel's id |

The last word on *which records* is always the query. The gate is a second check. In the customer panel both come from one base class that cannot be left out (section 8.4).

A plugin meant for both panels uses `$panel->route('sites.index')` instead of a literal name. Existing plugins stay on the default panel and change nothing.

### 3.4 Isolation

A named panel starts **empty**. It has the dashboard, its resources, a 404 page and two small helpers that touch only the signed-in user's own rows: table preferences and language.

| Built-in screen or tool | Customer panel | Why |
|---|---|---|
| Login, password, two-factor | Never | Account owns sign-in |
| Users, roles, impersonation, settings, developer docs, error log, commands, code backups | Never | Staff only. Their routes are not registered |
| Command search | Only its own pages and resources | Sources are per panel already |
| Media library | Not in version 1 | It is app-wide. It needs a workspace column and scoped queries first |
| Activity log | Not in version 1 | Same. Staff do see what customers did |
| AI access and MCP | Opt-in, own endpoint | See below |

- **Sessions.** Both guards share one browser session but have separate sign-ins. Signing in as a customer never opens the staff panel. Signing out of the staff panel empties the whole session (`admin:src/Http/Controllers/Auth/LoginController.php`), which also ends the customer sign-in. That is the safe direction.
- **Staff who are also customers** use two sign-ins. Super admin rights do nothing in the customer panel.
- **Locked accounts** are refused in both panels: the existing check (`admin:src/Http/Middleware/EnsureAccountActive.php`) also runs here and signs them out to Account's page.
- **Impersonation** stays a staff-panel feature and always uses the default panel, even when its middleware runs on a customer page (it is in the `web` group: `admin:src/AdminServiceProvider.php`).
- **Activity.** Changes made in a named panel are recorded, with the panel's id in the line's `via`.
- **MCP.** Today a token needs `sunrice.access` (`admin:src/Http/Middleware/AuthenticateAiToken.php`) and the server always offers media, activity, error log and command tools (`admin:src/Ai/PanelServer.php`). An opted-in named panel gets its own endpoint (`{path}/mcp`, or an address the app gives) with only the tools it lists. Tokens gain a `panel` column (default `admin`) and work only at that panel's endpoint. The local stdio server stays staff only.

### 3.5 What a panel can replace

| Part | Today | Missing, and proposed |
|---|---|---|
| Colours, radius, fonts | CSS tokens in one app-wide stylesheet (`admin:docs/frontend.md`) | One stylesheet per panel |
| Own pages | Plugin and app bundles add pages, each with its own `layout` or `bare` | Nothing |
| Dashboard | `Panel::dashboard()` | Nothing |
| Layout | `AppLayout` is hard-wired in `admin:resources/js/app.tsx` | `$panel->layout('customer/Layout')`: a bundle component used as the panel's frame. Toasts, form errors and the leave dialog stay outside it, so a custom layout cannot lose them |
| Built-in pages (resource list, form) | Core pages always win over a bundle's | `$panel->replacePages(['resources/Index' => 'customer/List'])` |
| User menu | "Your account" and "Log out" are fixed panel addresses (`admin:resources/js/components/app/nav-user.tsx`) | Uses `accountUrls()` when set. Sign-out becomes a normal form post, because Account answers with a Blade page |
| Small shared components (button, table, date picker) | Not replaceable | **Still not replaceable.** Restyle with tokens, or write a page |

The limit is real: a customer panel can look quite different, but it is the same component set. Going further means a separate frontend, not a fork of this one.

### 3.6 What stays in Sunrice Account

| Account keeps | Customer panel has |
|---|---|
| Registration, sign-in, login code, Google | None. Guests are sent to Account's sign-in, then back |
| Email verification | Nothing. Account's `EnsureEmailVerified` middleware sends unverified people to its verification page |
| Password, profile, account deletion | No profile page. The user menu links to Account's |
| Sign-out | Posts to Account's route |

`/account` opens the customer panel through `Account::landingUsing()` (`account:src/Account.php`), which exists for this. My Account's overview page is still reachable by address but nothing links to it. The prototype signed in through Account and returned to the panel page first asked for, with Account unchanged. The separate fix for default roles (section 13.2) is a prerequisite, not part of this design.

### 3.7 What the prototype showed

On 23 December 2026 the smallest version of this design was built in a temporary folder on fresh clones of the commits in section 1: one new class and about 150 changed lines in Admin. It was never committed and has been deleted. PHP 8.4.1, SQLite in memory, tables made once per process, a transaction per test.

**One panel is the same.** Routes with middleware, permissions, navigation, page data, commands and container state were written to a file with and without the change.

| App | Compared | Result |
|---|---|---|
| CMS + Account | 331 routes, 90 permissions | Byte for byte the same |
| CMS + Account + Commerce | 625 routes, 131 permissions | Byte for byte the same |

**Existing tests, not edited,** with and without the change:

| Suite | Without | With |
|---|---|---|
| Admin, CMS, starter kit, architecture | 2,285 passed, 1 failed, 5 skipped | The same |
| Account | 273 passed, 6 skipped | The same |
| Commerce: admin, customers, AI tools, security, extensions, install | 270 passed, 5 failed | The same |

The six failures are the same tests on both sides. They come from this machine's PHP, which lacks the `GLOB_BRACE` constant.

**Two panels in one process**: 15 cases with the customer provider first, last, and with cached routes. All passed.

| Question | Answer |
|---|---|
| `Panel` in constructors of middleware and controllers | Right panel, also in controllers built before middleware |
| Customer request, staff request, plain page, queue worker | Each saw its own panel |
| Account unchanged, `afterResolving` once | Yes, in both provider orders |
| Customer reaching the staff panel | Sent to the staff login on every address tried. Staff addresses do not exist under `/app` |
| Super admin in the customer panel | No extra rights |
| Unsafe panels (no access rule, staff guard, nested path, permissions, resource without `can()`) | Refused at boot |
| Another owner's record, bulk ids and extra fields | Not found, ignored, not written |

**What it changed in this design**

1. A job run right after a customer request, in the same process, still saw the customer panel. Now every job gets the default panel, and the request gets its own back, also when the job fails.
2. A sign-in *address* lost the page the person asked for. The hook is now `Account::redirectToSignIn()`.
3. **A relation field without `query()` offered another customer's email address.** It is now an error (section 8.4).
4. Admin's own Octane rule refused resolving services through the provider's `$this->app`. PR 0.1 must use `app()`.
5. `Panel` already has a private `id()`, so the public one is `getId()`.

**Not shown by it:** a real Octane server, MySQL, the frontend parts of section 3.5, and the MCP endpoint of a second panel.

## 4. Data model

Nine tables, prefix `saas_`. Times are stored in UTC, money as whole rupiah in unsigned big integers. The app's own entity tables gain two columns.

**`saas_workspaces`**

| Column | Notes |
|---|---|
| `owner_id` | FK users, **restrict**. The only record of ownership |
| `name`, `slug` | slug unique |
| `inactive_reason` | null = active (section 7) |
| timestamps | index (`owner_id`, `inactive_reason`) |

**`saas_members`**: people other than the owner, and open invitations

| Column | Notes |
|---|---|
| `workspace_id` | FK, cascade |
| `user_id` | FK, null while invited, cascade |
| `email` | set while invited, cleared when accepted |
| `role` | `admin` or `member` |
| `token` | SHA-256 of the token in the link of an invitation, unique, cleared when accepted. Never the token |
| `invited_by` | who sent the invitation, kept when it is accepted. FK users, null when that user is deleted: an open one then stops working |
| `offered_at` | when the owner offered them the workspace, or null |
| timestamps | unique (`workspace_id`, `user_id`), unique (`workspace_id`, `email`), index `user_id` |

An invitation is a member row without a user. The link in the mail ends with a random token of 64 characters, works once within seven days, and needs a signed-in account with that verified email. The table has only a hash of it, so whoever reads the table cannot use it; the token and the address are encrypted in the queue. Deleting the row revokes it, and inviting the address again replaces it. Only while the mailbox gets no more mail (8.5) is the open one changed instead, so that the link it has goes on working. A workspace has at most 50 open invitations.

An offer to take a workspace over is `offered_at` on the member's own row: at most one, gone when they leave, and it says who it is for without a link that could be passed on.

**`saas_overrides`**: what staff changed for one user

| Column | Notes |
|---|---|
| `user_id`, `key` | unique together. A capacity key, a feature key, an amount or `grace_days` |
| `value` | null = unlimited, and only when it is written: left out, it is 0. Features use 0 and 1: anything else is off |
| `expires_at` | null = until removed |
| `reason`, `created_by` | for staff only. A reason is required |
| `paused_at` | as for a subscription |

**`saas_products`**

| Column | Notes |
|---|---|
| `name`, `description`, `sort` | |
| `currency` | from the config when it is made, and kept: another currency there later does not change what a price means |
| `monthly_price`, `yearly_price` | whole, null = not offered |
| `trial_days` | 0 = no trial |
| `includes` | JSON: limits, features and amounts by key, as in `saas_overrides`. null = unlimited, features are 0 or 1. A missing key means the free default |
| `active` | false = no longer sold. Existing customers keep it |
| `used_at` | when somebody first got it, or chose it for their next period |

A product that somebody ever had or chose cannot be deleted, only made inactive.

**`saas_subscriptions`**: one row per user, also when it is over

| Column | Notes |
|---|---|
| `user_id` | unique, FK restrict |
| `product_id`, `interval` | FK restrict. `month` or `year` |
| `status` | `trialing`, `active`, `grace`, `ended`. Index (`status`, `ends_at`) |
| `includes` | **snapshot** of the product, taken when a period starts. Whatever is not a whole number becomes 0 in it |
| `starts_at`, `ends_at` | `starts_at` is the start of the first of the periods that follow each other: months are counted from that day. `ends_at` null = never ends (staff only) |
| `grace_ends_at`, `cancelled_at`, `trialed_at` | `trialed_at` stops a second trial |
| `next_product_id`, `next_interval` | a downgrade waiting for the period to end. FK restrict |
| `extended_at` | when they got days because an end was noticed late (section 6.4). Null again with a new period |
| `grace_days`, `graced_until` | days they had after an end that nobody paid for, without those that came from our side, and when they had the last of them (section 6.4). Null and 0 again once they pay |
| `paused_at` | set by `saas:off`. Tells `saas:on` how far to move the dates |
| `invoice_id`, `paid_until` | FK restrict: the paid invoice behind this period, and the end that was paid for. Staff can have moved `ends_at` since. Null: it was given, is free, or is a trial |
| `next_invoice_id` | FK restrict: the invoice that paid for the next period already |

The dates of a subscription are in UTC whatever the time zone of the app, so changing that moves nobody's end.

**`saas_invoices`**

| Column | Notes |
|---|---|
| `number` | unique, as it was issued, for example `INV/2026/0001` (section 6.5) |
| `user_id` | FK restrict |
| `status` | `open`, `paid`, `void`. Index (`user_id`, `status`), (`status`, `due_at`) |
| `product_id`, `interval` | what paying it starts |
| `period_start`, `period_end` | null until paid, when the period starts at payment |
| `product`, `customer`, `seller`, `lines` | JSON **snapshots**: name and what it includes; billing name, address and tax number; the same for the seller; and each line |
| `currency`, `subtotal`, `tax_rate`, `tax_included`, `tax`, `total` | **snapshot**. The rate is in hundredths of a percent: 1100 is 11% |
| `issued_at`, `due_at`, `paid_at`, `voided_at` | |
| `paused_at` | set by `saas:off` while it is open. Tells `saas:on` how far to move `due_at` |
| `renews` | it is for the period after the one that runs. Any other starts when it is paid |
| `credit` | what came off the price for days that were paid and not used (section 6.4). It is one of the lines too |
| `worth` | what the period has cost, credit included, once it is paid. Whoever leaves early gets a part of this |
| `credited` | how much of it was given back as credit on later invoices |
| `credits` | JSON: which invoices its own `credit` came from, and how much money of each. Written when it is paid, null when that is undone (section 6.4) |
| `reminded` | the last mail that was sent about it: 1 issued, 2 ends soon, 3 grace, 4 last day of grace |

An issued invoice is never edited. To correct one, void it and issue another. The model refuses any change but the status, the period and the dates that go with them, and those only while it is open. `due_at` can change only when it was paused (section 2.3). Of a paid one only its period, its `worth`, and what was `credited` and from which (`credits`) can still change. It refuses to be deleted.

**`saas_invoice_details`**: `user_id` (primary, FK cascade), `name`, `address`, `tax_number`. Whom the next invoices of a person are made out to, as they last filled it in (section 6.5). The only rows about billing that change freely, and that go with the person.

**`saas_payments`**: every attempt, manual or gateway. What it is for, the amount and the currency never change, and a paid one stays that, or becomes refunded. The model refuses anything else.

| Column | Notes |
|---|---|
| `invoice_id` | FK restrict |
| `method`, `reference` | unique together. `method` is `transfer` or `midtrans`. `reference` is ours. For Midtrans it begins with the prefix of the app |
| `status` | `pending`, `review`, `paid`, `failed`, `refunded` (all of it went back). Index (`status`, `created_at`) |
| `amount`, `currency` | the total of the invoice |
| `refunded_amount` | what went back, 0 to `amount`. It only grows. A part leaves the status `paid` |
| `proof_path` | private file, transfers only. Null again once the payment is rejected |
| `details` | JSON: the bank account that was shown, and what staff say to the customer. For Midtrans the mode, the page and until when it is valid, and the status, transaction id, way to pay and amount as Midtrans said them |
| `reviewed_by`, `reviewed_at` | which colleague decided it (null when that account is deleted), and when |
| `paid_at` | |
| `check_at` | when to ask Midtrans about it again. Null for a transfer, and when nothing can come of it any more. Index |

**`saas_sequences`**: `key` (primary), `value`, `year`. The invoice counter and the year it is counting in, increased inside the transaction that creates the invoice, so numbers have no gaps. Commerce does the same (`commerce:src/Support/Sequences.php`). The row is made when staff save the Billing page: made by the first invoice, a rollback of that one would let the next ones deadlock on MySQL. The row is locked until that transaction is over: the next one waits, and gets the number of one that is rolled back.

**The app's entity table** gains `workspace_id` (nullable, FK restrict) and `inactive_reason`, with an index on both. The app adds them in its own migration. Why the first may be empty: section 2.3.

**Tables considered and cut:** invitations (a member row is enough), plan features (JSON is enough, nothing queries it), subscription history (invoices and the activity log have it), invoice lines, webhook log (idempotent without one), transfer requests (a column on the member's row).

## 5. Limits and features

### 5.1 One order

In single tenant every limit is unlimited and every feature allowed. In multi-tenant the first that answers wins:

| | Asked | Answers |
|---|---|---|
| 1 | **Is this feature switched off for everyone?** | No, for everybody. An override or a paid plan does not change it |
| 2 | **Override** for this user that has not expired | Its value |
| 3 | **Plan**: the subscription's snapshot, while `trialing`, `active` or `grace` | Its value |
| 4 | **Free default** from settings | Its value |

Step 1 comes first because it is for a feature that must stop: broken, unsafe or discontinued. Staff who want one customer to keep it leave the feature on and take it out of the plans. Section 10.1 says how paying customers are protected.

An entity type that is **closed** is not a limit. New ones cannot be created, `remaining()` is 0, and the limit stays what it was. So nothing becomes inactive. Restoring, moving to another owner and a transfer need room too, so they wait until the type is open again.

Limits are never added together. `null` is unlimited. A key nobody declared is 0 or off, also when an override names it, and so is a value that is not a whole number. A forgotten limit blocks instead of leaking.

### 5.2 The API

```php
// Once, in a service provider
Saas::entity('sites', Site::class, 'Sites', member: ['view', 'update']);   // section 8.3
Saas::feature('custom_domain', 'Custom domain');
Saas::amount('exports', 'Exports', used: fn (int $owner, CarbonImmutable $since) => ...);   // section 5.4

// Anywhere
$plan = Saas::for($workspace->owner);
$plan->limit('sites');        // 10, or null for unlimited
$plan->used('sites');         // 7
$plan->remaining('sites');    // 3
$plan->allows('custom_domain');
$plan->planName();            // 'Studio', or null without a plan and in single tenant

Saas::isCustomer($user);      // whether the customer panel would let them in: verified, not locked, multi-tenant

$site->plan()->allows('custom_domain');   // works without a workspace, in single tenant too

// May this person do it? Asked of the entity, or of the workspace when there is none yet
$site->allows($user, EntityAbility::Delete);
$workspace->allowsEntity($user, 'sites', EntityAbility::Create);

// As if there were no other workspace, or nothing but these two sites (section 8.10)
Saas::only($workspace, null, fn () => ...);
Saas::only($workspace, ['sites' => [12, 15]], fn () => ...);
```

The entity model uses one trait, `BelongsToWorkspace`: the relation, `active()`, `accessibleTo($user)` and enforcement. Creating over the limit throws `LimitReached`. It extends `ValidationException`, so forms, HTTP and MCP tools already show it properly. Only the owner is told numbers. Others read: "This workspace cannot take more sites. Ask its owner."

`accessibleTo` answers "may I see this". Checks on a limit always go to the **owner**, whoever is signed in.

Other packages can also extend `Support\PrivateFiles` (files of customers: pictures drawn again, a PDF only as a download, never on a public disk) and `Mail\CustomerMail`. The proofs of payment and the mails here use the same classes.

### 5.3 Two requests at once

Counting and then inserting lets two requests both take the last place. So creating, restoring, moving to another owner's workspace and activating each run in one transaction:

1. Lock the owner's `users` row (`SELECT … FOR UPDATE`).
2. Write the row, inside a savepoint. Activating counts first: it adds nothing to the index that others wait for.
3. Count with a locking read. MySQL's default isolation would otherwise count from an old snapshot.
4. Too many: back to the savepoint, and refuse. The row is as it was, or not there, also when the caller catches the refusal and commits.

- The trait works at the moment the row is written, after every listener that can change it, and for quiet saves too. It takes what is not being written from the database, not from the model, which may be long out of date.
- The trait throws a `LogicException` outside a transaction, so a mistake shows up in the first test. Resource saves already run in one (`admin:src/Actions/Resources/SaveRecord.php`).
- Locks are always taken in this order: users (lowest id first), workspace, subscription, invoice, payment. Every change to who belongs to a workspace locks the people it is about and the workspace, then looks at who may do it. So does whoever creates, restores or moves an entity in the customer panel: a role that ends at that moment is refused, also for what goes into the trash.
- An invoice takes the person, the product, and then the counter of the numbers. Only after that is the one that was still open looked up and made void. The other way round, two customers without an open invoice lock the same empty place in the index and wait for each other.
- A plan that starts, changes or ends takes the same locks: the person, their workspaces, the subscription, and last the product. Then what is in use is made to fit.
- Writes that go past the model (`insert()`, `upsert()`, `update()` on a query, extra columns of `increment()`) are not checked. This is documented, and import code must save models.
- **Written first, counted after.** Counting none locks the free place in the index where the next customer's first entity goes. When everyone counts first, two customers wait for each other and MySQL ends one with a deadlock. Measured with twenty owners who create their first at the same moment, 240 in all: counting first took up to 8 tries on MySQL 8.0 and 4 on MariaDB 10.11, counting after took 1 on both. Moving gained the same. Restoring did not need it here, and follows the same rule.
- **What is refused is announced to nobody.** `created`, `updated`, `restored` and `saved` are not sent. Listeners that run before a write (`saving`, `creating`, `updating`, `restoring`) hear of it, as before, and what they put off until after the commit can still run. So those must not tell the outside world. The model can be saved again once there is room.
- A move or a restore is written twice: once to count it, and once by Eloquent. A trigger of the database sees both.
- **Trying again needs a fresh model.** Laravel can run a transaction again after a deadlock, but a model from outside the closure believes after the first try that it was saved. The second try then writes nothing and reports success. Make or load the model inside:

  ```php
  DB::transaction(function () use ($values) {
      $site = new Site($values);      // or Site::query()->findOrFail($id)
      $site->save();
  }, 3);
  ```
- A new, restored or moved entity needs a workspace that is active. If the workspace changed hands since the transaction began, the write is refused and can be tried again.

**What counts.** Creating counts everything that exists, active or not, but not what is in the trash. Otherwise someone could switch items off and keep adding. Activating counts active items only.

### 5.4 Amounts each month

A limit is about what there is at one moment. An **amount** is about what is used in a month: so many exports, or messages. The app or a package declares it with `Saas::amount()` and says how much an owner used. This package keeps no count of its own. It keeps what somebody may have, and shows both.

- **The order of 5.1 holds**: override, plan, what everyone has. `limit()`, `used()` and `remaining()` answer for it.
- **Until staff say so it is 0**, not 1 as for a type, because an amount can cost money for each use. A plan from before says nothing about it, so it gives what everyone has. "Unlimited" has to be chosen.
- **A month is a calendar month** where the business is (`Calendar::zone()`), not a period of the plan. `used` gets the moment it began, so everybody counts the same month.
- **It belongs to who owns the workspaces.** After a transfer, what was used stays with who used it, and the new owner pays for new use. The app sees to that by writing down the owner with each use.
- **A change counts at once**: what was used stays used, and a smaller plan can leave less than was used already. Then `remaining()` is 0.
- **Nothing goes out of use by it**, ever: `Reconcile` and `Excess` don't look at amounts, and a change on the Access page applies no limits. Whoever declared it refuses what is too much, with a lock of its own when two requests at once matter.
- **A plan with more of it is a bigger plan**, so it is bought, and one with less waits for the end of the period.
- **What somebody loses is shown first**, as with limits: how much less each month. The server refuses more than was seen.
- The Plans and Access pages, the page of a customer, the activity log, Usage and the customer's own plan say "per month" with it. An app without amounts sees what it saw before. `Isolation::panel()` looks for the amount of an owner in answers to others, not for how much was used: that number is the app's.

## 6. Subscriptions and invoices

### 6.1 Subscription states

| From | To | When | Access |
|---|---|---|---|
| none, `ended`, `active` on a free plan | `trialing` | They start a trial, once per account | Plan |
| none, `trialing`, `grace`, `ended` | `active` | Invoice paid, or staff | Plan |
| `active` | `active` | Renewal paid, upgrade paid, or staff. By itself when the next period costs nothing | Plan |
| `active` | `grace` | `ends_at` passed, not cancelled | **Plan, unchanged**. Who chose something smaller has that from now on |
| `active` | `ended` | `ends_at` passed, cancelled | Free default |
| `trialing` | `ended` | Trial over. No grace: nothing was paid. Who has or chose a free plan gets that instead | Free default |
| `grace` | `ended` | `grace_ends_at` passed | Free default |
| any, `ended` | `ended`, `active` | Staff, with a reason: section 9. Never `grace` or `trialing` by hand | |

A paused subscription (`paused_at`, section 2.3) is left alone by the scheduler until its dates have been moved.

The status is the truth. Dates say when `saas:tick` moves it. If the scheduler stops, customers **keep** access, and the grace period starts only when the tick runs. It is never backdated.

There is no "suspended" status. To stop an abuser, staff lock the account or deactivate the workspace.

### 6.2 Invoice and payment states

| Invoice from | To | When |
|---|---|---|
| `open` | `paid` | A payment settles it. Final |
| `open` | `void` | Replaced, withdrawn by staff, or 30 days past due with no proof waiting. Final |

| Payment from | To | When |
|---|---|---|
| `pending` | `review` | Proof uploaded, or the gateway result needs a person |
| `pending`, `review`, `failed` | `paid` | Approved, or the gateway settled. A late settlement still counts |
| `pending`, `review` | `failed` | Rejected, expired or denied, or the invoice was paid or replaced in another way |
| `paid`, `review` | `refunded` | Staff recorded that all of it went back. Final |

### 6.3 One "invoice paid" step

Manual approval and gateways both call `SettlePayment`. Under the locks of section 5.3 it marks the payment and invoice paid, starts the subscription, or puts the invoice down for its next period, brings back what fits, and announces `InvoicePaid` after commit, with a mail to the owner. Running it twice changes nothing.

It doesn't ask who says that the money is there: that is for the caller. It does look whether the payment fits. One for another amount or currency, or for an invoice that was paid or voided meanwhile, goes to `review` and gives nothing. So does a renewal of somebody who has no end any more, or who paid the next period already. Whether billing or plans are still on makes no difference. A listener of the app or a mail server that fails is reported, and undoes nothing.

**Whoever pays an invoice gets what that invoice says.** An invoice has a snapshot of the product, with what it includes. The period it pays for takes its copy from that snapshot, not from the product, at the moment the period starts. So a renewal that is paid a week early changes nothing a week early, and staff who edit the product between the invoice and the start take nothing away that was paid for. A period without an invoice, given by staff, copies the product as it is when it starts.

### 6.4 Rules

| Case | Rule |
|---|---|
| **Order retries** | Under the buyer's lock, a repeated purchase of the same product, interval and invoice details returns the open purchase invoice. The Plan page sends the number it intends to replace, or null if none. A missing or stale number cannot replace a different invoice. A renewal is never reused as a new purchase. |
| **Open invoices** | At most one per user. A new one voids the old, except while a proof waits for review: then the customer has to wait too |
| **Renewal** | Invoice issued before `ends_at` (setting, 7 days), at the product's current price, for what they chose if they did. For everyone whose plan has an end and whose next period costs something: also a trial, and a plan that staff gave. To pay by `ends_at`, or later when there are fewer days than they get to pay. Whoever is in grace without an invoice gets one then |
| **Something changes while a renewal is open** | Cancelling, choosing something else, buying, and staff who give a plan, end it or move its end void it. If there is still something to renew, the next run issues the right one. Not while a proof waits: then it stands |
| **They bought another plan and don't pay it** | Until that invoice is due it stands in place of the renewal. After that the renewal comes, and voids it. **Staff who give a plan without an end, or take the end away, void it too**, since paying it would end what they have now. Not while a payment for it waits. With an end it stands, and starts that plan once it is paid. The form says first which of these it is |
| **Noticed late** | Whatever ended more than an hour before the scheduler looked gets grace from now, and at least one day: also a trial, a cancelled plan, and grace. The app was single tenant or the scheduler stood still, and nobody loses something on the day that is over. **Once, until a new period starts**: after that it ends, however late that is noticed. So with a scheduler that runs once a day a trial or cancelled plan has the days of grace once, and a paid plan twice. The usual grace after a period is not counted as that once. What they chose for the next period begins after it, and a free plan goes on. A limit that staff gave until a day has no grace: it ends |
| **Reminders** | To the owner: on issue, before the end (setting, 1 day), when grace starts, 1 day before grace ends. Each once. A late scheduler sends the last one that is true, not all. None to who paid, cancelled, or waits for us to look at a proof. That it is sent is written down first: when that goes wrong they get none, never two |
| **Not paid** | An invoice is made void 30 days after its last day, not while a proof waits |
| **Paid early or on time** | The new period starts at the old `ends_at`, by `saas:tick`. What the invoice says it includes is copied then, not when it is paid (section 6.3). It stays theirs whatever comes first: staff who move the end or give another plan, a pause of `saas:off`, or cancelling, which then means none after it. When staff end the plan it waits: for the plan they give next, or it comes off the price when the customer buys one |
| **Paid during grace** | Same: no free days, no lost days. If that period has already passed, it starts at payment |
| **Paid after the end** | The period starts at payment. **Within 30 days after grace ended it is shorter by the days of grace they had**, for a renewal and a new purchase alike: they had those days. Not when that would be the whole period. After 30 days nothing is taken off. Days that a proof held the plan and that was rejected count too. What came from our side never does: a late scheduler, plans or billing that were off, single tenant, and days that staff added. Taking a free plan or being ended by staff changes nothing about it. An upgrade gives nothing back for these days. The page says how many days before they buy, and so do the page of the invoice and, while a proof waits, that of the payment for staff |
| **Paid after the invoice was voided** | Payment goes to `review`. Staff apply it or refund it |
| **Transfer waiting for review** | Nothing ends while a proof is waiting: a trial, a cancelled plan, or one without days of grace goes into grace, and that doesn't end. The customer has done their part. **After two proofs that were rejected since the end of the period**, counted per person, another one holds nothing: the days of grace go by as usual. When that one is approved they get their plan all the same. If a proof is rejected after the grace was over, that is noticed late, with the days that gives |
| **Trial** | Once per account, whatever plan it was of and however it ended. Its last day counts in full. Starts at once, no invoice. An invoice is issued as for a renewal, or on day one of a shorter trial |
| **Upgrade** | To more of something, or to a year of the same instead of a month. The invoice has the new price and a credit for the days they paid and don't use. A new period starts at payment. Not offered when the credit is the whole price or more. How it is counted: below |
| **Downgrade** | At the end of the period, paid or not: in grace they have the smaller one, so choosing it gives no day more of the larger. The page shows what would become inactive |
| **Cancel** | Access until `ends_at`, then `ended` without grace. Can be undone until then |
| **Product changed by staff** | Existing customers keep their snapshot until their next period. An invoice that was issued before the change keeps what it says, also for the period it pays for |
| **Product retired** | Renewals continue, of a free one by themselves. Nobody can take it any more. Staff move customers by hand if they want them off it |
| **Wrong amount** | Never settles by itself. `review`, with both amounts shown |
| **Duplicate webhook** | Same `method` and `reference`: no change |
| **Out-of-order webhook** | Status only moves as in 6.2, so a late "pending" cannot undo "paid" |
| **Two payments for one invoice** | The first settles. The second goes to `review` for refund |
| **Missed webhook** | `saas:midtrans` asks the gateway about payments under way, and stops when they are over (section 11.3) |
| **Refund** | Staff send the money in the bank or the Midtrans dashboard and record it with a reason. The subscription does not change by itself: the form asks whether to end it. How: below |
| **Tax** | 0% until staff set a rate on the Billing page, added or included. A change is for new invoices only: each has its own copy. How it is rounded: below. No e-Faktur |
| **How long to pay** | 7 days, the last one in full. A setting, 1 to 60 |
| **Numbering** | Staff set the format (section 6.5). Void invoices keep their number |
| **Currency** | One per app, IDR first, in config. Stored on every invoice |
| **Time zones** | Stored in UTC. Periods end at 23:59:59 in the business time zone. One month after 31 January is the last day of February, and the month after that ends on 31 March again |

**How tax is counted.** Every amount is in whole units of the currency, and so is the tax. It is counted once, over the whole invoice, in whole numbers, and half a unit goes up.

| | Without tax | Tax | Total |
|---|---|---|---|
| Added | The price | price × rate, rounded | The two together |
| Included | The total less the tax | price × rate ÷ (100% + rate), rounded | The price |

So the three always add up, and a total is never something else than what was asked. A price of 99,999 with 11% is 110,999 when it is added (10,999.89 becomes 11,000), and when it is included the tax in it is 9,910 (9,909.81).

**Who is on it.** The customer is the name and address of the account, or what they fill in as the one it is made out to: name, address and tax number. They do that when they buy, and can change it later under "Invoice details" on their plan page. It is for the next invoices, of a renewal and of staff too. Whoever never filled it in gets what their last invoice says. The seller is what the Billing page says. Both are copied, with the plan and the amounts. The printed page takes them from the copies only, so a new name, price or address changes no invoice that was issued. Section 11.2 says what it shows as it is now.

**How credit is counted.** Of the running period: what it has cost × days left ÷ days of the period, in whole numbers, down. Of a period that was paid early: all of it.

- Only days that were **paid** count, never those that staff gave, and today is used. Staff moved the end back: only the days until there. Never more than was paid.
- It comes off the price before tax, as a line of its own, and tax is counted over the rest. With prices that include tax it is counted with the tax in it. If the rate or that choice changed since, the amount is converted, so that the credit is worth what was paid.
- Credit that was used counts as paid for the new period. So whoever upgrades twice loses nothing, and gains nothing: going smaller gives no money back, only a smaller plan after the days that were paid.
- **It is given when the invoice is paid, not when it is made**, under the locks, and written down on the invoice it came from. What is not there any more by then, since days went by or the plan changed or ended, is taken off the new period: as many days less as the missing part of the price, rounded up. So no day is given twice, and nobody is asked for a second payment.

**What can go back.** What was paid, less what went back before, and less what was given as credit on a later invoice: nobody has the same money twice. So of a payment that was used for an upgrade staff can record only the rest.

- All or a part, more than once. Two colleagues who record the same one at once: the second is refused, since the form says what it had seen.
- **A plan that was bought with credit.** When all of its money went back and the plan is over, nothing was bought with that credit. So the invoices that it came from can go back too, by exactly what was taken from each: it is written down when the credit is given (`credits`). Staff first record the refund of the last payment and end the plan, and then go to the payment before it. After more upgrades that is one step at a time. It doesn't matter whether the plan ends with the refund or later by staff. While it goes on, or a part of the money is still here, nothing changes: they have what the credit bought.
- **Money that went back at Midtrans after it was given as credit.** A chargeback asks nobody, so it can take what is in a later invoice already. Once staff record it, that part comes off what the later invoice is worth, and off what that one gave to the next, and so on. Each is taken off once, also when staff record parts, and none goes below zero. What nobody got as credit goes first. When the plan of now was bought with that credit, the form asks what becomes of it. What was on the invoices stays as it was issued.
- What went back lowers what the period has cost, and so the credit of an upgrade. An upgrade whose invoice was made before that gives a shorter period, as with any credit that is not there any more.
- **What becomes of the plan** is asked whenever they still have what was paid for, and has no answer filled in. The plan stays, or ends now, and then the form says first what goes out of use. When it paid for the period after this one: that stays, or doesn't come. Then the plan is cancelled too, so that no invoice asks for it again.
- A payment in `review` can go back too: a second one, or one for a void invoice. Then all of it, and nothing is given for it. An invoice that is still open can be paid with another transfer.
- The invoice stays `paid`, and a refund makes no credit note. The customer gets one mail, and sees the amount with the payment.

**Invoices that staff make.** For a plan and a period that has a price, never for an amount of their own. The plan and period that come next anyway: the invoice is a renewal, and starts after what they have. Anything else starts when it is paid, in place of what they have, with the credit of an upgrade. Also when it is smaller, which customers can't do themselves. It replaces an open one, and is refused while a proof waits. The customer gets one mail, and it is made out to their invoice details (section 6.5). The form shows every amount first, with the credit, the tax and the total, from the code that makes the invoice. It sends the total and currency that were on the screen. When the invoice would say something else, such as after a new price, nothing is made: the form says so and shows the new total, and the person makes it again.

**Making one void.** Only an open one, and not while a proof waits. The customer gets no mail, and their page says not to pay it. A renewal comes back with the next tick, with the price of then, as long as the plan goes on: to stop that, end the plan or change its date.

`saas:tick` runs every five minutes without overlap. Each step finds its own work and is safe to repeat: end periods and grace, issue invoices, remind, void old invoices, check pending gateway payments, expire overrides.

**How the tick ends things.** It looks up who has something that is over, a hundred people at a time. Each is a transaction of their own, under the locks of section 5.3, and there it looks again: a renewal or a change by staff that came first stands. Overrides and the plan of one person go together, and then what is in use is made to fit, once. Each change is a line in the activity log. When it fails for somebody, that is reported, all of theirs is undone, they keep what they have, and the next run tries again.

**How long grace is.** It is counted from the moment the tick runs, until the end of that day so many days later. So it is never shorter than the setting, and less than a day longer. That end is stored when grace begins: whoever changes the setting, for everyone or for one person, changes the grace that starts after it, never the one that is running. To give somebody in grace more time, staff change its date. With 0 days there is no grace, and the plan ends.

**When it doesn't run**, nobody loses anything. The dashboard says so to staff who may see customers, and to ask their developer, once something was over for an hour and still counts. That is looked up in the data, so no marker can be wrong. It also shows when the tick keeps failing for one person.

The package schedules it itself, in multi-tenant only. In single tenant it does nothing, also when it is run by hand.

**A plan that costs nothing.** A price of 0 is a price: such a plan is for sale, and customers take it themselves. No price at all is something else: only staff give that plan, and customers don't see it.

| | A plan with price 0 |
|---|---|
| Who takes it | Who has no plan, or is in grace: at once. Who has a period or a trial running: for after it, so that days that were paid are not lost by a click |
| Its end | The next period starts by itself, with what the plan includes then |
| It gets a price | Who has it keeps it until the end of the period. The next one has to be paid, so grace comes |
| It is retired | Who has it, or chose it already, goes on |
| Cancelling | As any other |
| A trial of another plan | Is possible beside it, and they go back to it afterwards. Not while something paid is running, also when a free plan comes after it |

**What a customer does on the page of their plan.** Take a trial or a free plan, choose something smaller for the next period, cancel, buy, and pay for the next period. Choosing and cancelling can be undone until the end of the period.

- *Smaller* means less of something and more of nothing, compared with what they have now. A plan with more of one thing and less of another is not smaller, and can be bought. A month of the same instead of a year is smaller.
- *Buying* makes an invoice, and nothing else: the plan starts when that is paid. The dialog says the total with tax, and from when the period counts. The customer can fill in whom the invoice is made out to, which starts with their invoice details and becomes them.
- *Invoice details* are for who has or had a plan, or an invoice, while there is a way to pay. Only they change them: not a member of their workspace, and not staff, also not while they use the panel as that person. An invoice that was issued keeps what it says.
- *Who can buy:* who has no plan, is in grace, has a trial (what is left of it is not kept, and the dialog says so), or a free plan that has an end. Who has days they paid for, or that staff gave, can buy *more* than they have: an upgrade. The next period of what they have comes with a renewal invoice. **Not** who has a plan without an end, nor while a proof of theirs waits.
- *Choosing and undoing* stop once the next period is paid or a proof waits. Cancelling is always possible.
- One person can do ten things an hour that make an invoice, now or with the next tick, since each has a number for good: buying, choosing the next period, cancelling and undoing that count together. Cancelling is never refused. Over ten there is no renewal invoice either until the hour is over.
- Whoever makes a new invoice while one is still to be paid, a customer or staff, reads first that the old one is no longer valid then, and that the proof of money already transferred belongs with the old one.
- Without a way to pay (billing or bank transfer is off, or the app leaves the pages of invoices out) there is a price and no button. One sentence says whom to ask, from `contact` in the config.
- The page and the server go by the same list of what is possible. The server looks again under the lock of the person, reads price, period and what is included from the database, and refuses a form that was made for a plan that has changed since. A free plan that gets a price at that very moment is not given.
- If what they chose has grown larger by the time the period ends, they don't get that before it is paid.
- A trial ends by itself, so it can't be cancelled. A plan without an end date was given by staff, and only they end it.
- Each change is a line in the activity log with the old and new values, "By the customer."

### 6.5 The number of an invoice

Staff set the format on the Billing page. The default is `INV/{year}/{number}`, which gives `INV/2026/0001`.

| Placeholder | Becomes |
|---|---|
| `{number}` | The counter, with zeros in front up to the number of digits staff choose (4). It gets longer when it has to |
| `{year}` | The year it is issued in, four digits, in the business time zone |
| `{month}` | The month, two digits |

- The page lists the placeholders and shows the next number as staff type.
- Staff choose whether counting starts again **each year** (the default) or **never**. The choice counts from the next new year: the counter goes on until then, and also when the format changes.
- **A format that could give the same number twice is refused**: one without `{number}`, one without `{year}` when counting starts again each year, and one that would come to a number that was issued before. A database can see no difference between "INV" and "inv", so this doesn't either. The unique column is the last guard.
- A format has letters, digits, `/`, `-`, `.`, `_`, `#` and the placeholders, each once at most, and no spaces: 40 characters together.
- The counter never goes back to an earlier year, also when the clock or the time zone does.
- An issued invoice keeps the number it has, whatever is changed later.

## 7. Inactive

One nullable column says both *whether* and *why*:

| Reason | Set by | Comes back by itself? |
|---|---|---|
| `limit` | The system, over the limit | Yes, when there is room |
| `workspace` | The system, its workspace is inactive | Yes, with the workspace |
| `choice` | The customer | No |
| `staff` | Staff | No, and only staff can undo it |

**What it means**

| | Still possible | Not possible |
|---|---|---|
| Subscription `ended` | Paying, history, everything the free default allows | Plan limits and features |
| Workspace inactive | Opening, reading, exporting, deleting, transferring, removing members | Creating, editing, inviting. Its entities are inactive too |
| Entity inactive | Reading, exporting, deleting | Editing and whatever the app calls "in use" |

**After a downgrade or expiry** one function, `Reconcile`, runs for the owner:

1. Workspaces first, then each entity type, counted over all workspaces of the owner that are in use.
2. What is in an inactive workspace becomes `workspace`. What was `limit`, `choice` or `staff` there stays that.
3. Keep what is active now, oldest first, up to the limit. The rest becomes `limit`.
4. When there is room, bring back: first what went with its workspace, then `limit` items, each oldest first. What is `workspace` in a workspace that is in use again and still does not fit, becomes `limit`.

Oldest is by `created_at`, and by the key between those of the same moment. So the order is always the same. Raising a limit again brings back what lowering it took. The one exception: when a workspace goes, its places are given to entities that wait in other workspaces, and those keep them when it returns.

Who runs it when nobody saves a workspace or entity: saving the Access settings, with a job for all owners, and `saas:tick` for an override or plan that is over. An override gives nothing new from the second it expires: only what was in use already stays in use until the tick has run.

The job does 50 owners and sends the next one. It goes by the settings of the moment it runs, so it may stop, run again or run twice at once. An owner it fails for is reported and gets a job of their own a minute later. If the settings were saved and the job could not be sent, `saas:on --apply-limits` does the same work.

It locks as in 5.3, is safe to run at any time, and a second run changes nothing. It runs after every change to a plan, status, override, default limit or ownership, and when an entity that is deleted or moved leaves a place that another waits for. It never holds all entities in memory. Lowering a limit for one type took 17 queries for 10 entities and 19 for 1,000, and each further entity type adds about six.

A **closed** type is not a limit: nothing in it becomes inactive, and what is there can still be switched off and on.

**The customer chooses.** `Activation` switches a workspace or an entity off and on. Before a downgrade they can switch items off, and those left on are kept. Afterwards they can swap: switch one off, another on, as often as they like. Oldest-first is only what happens when they do nothing.

- Switching off sets `choice`, also over `limit`: it stays off until someone switches it on. The place stays free for the one they choose, until the next `Reconcile` gives it to the oldest that waits.
- Switching on needs a place among what is **in use**, and the ability of section 8.2.
- Rotating is allowed, and gives no more than was paid for: at no moment is more in use than the limit. It is only possible with entities from before a downgrade. Switched off, they still count for creating, so nobody can add new ones that way.
- `staff` cannot be switched on by a customer, nor turned into `choice`. When staff undo it, the item waits for room like any other. That the customer had switched it off before is not remembered.
- `inactive_reason` is not saved with the model: the trait refuses that.

**The hook.** `ActivationChanged($model, $active, $reason)` is sent after commit, once for each model that changed, however often it did in one transaction. Not when only the reason changed, nor when it ended as it began. A hosting app listens and takes the site offline or publishes it again. A listener that fails is reported: it undoes nothing, and the events of the other items are still sent. As everywhere in Laravel, listeners after it do not hear this one event, so a listener that can fail belongs on the queue. Events of two changes shortly after each other can arrive in the other order, so a listener does what `isActive()` says of the model as it is by then. The mode changes what is in use without changing a row, so `saas:on` and `saas:off` send it for everything limits had switched off, each time they run. The app also checks `isActive()` where the entity is used, so a lost event delays the change but cannot leave the site open for ever.

In single tenant `isActive()` and `active()` ignore `limit` and `workspace`.

## 8. Access and isolation

The rule: **a person reaches a thing only through a workspace they belong to now, and only what their role there allows.** What is not declared is refused.

### 8.1 Who is who

| Actor | In the customer panel |
|---|---|
| Guest | Nothing. Sent to sign in. Who follows the link of an invitation reads there that they sign in or register to accept it, and not to which workspace |
| Unverified account | Nothing. Sent to verify, with the link mailed to them, once a minute at most |
| Locked account | Nothing. Signed out, and its AI tokens are refused |
| Stranger | Their own empty account. Another's workspace is "not found" |
| Invited, not accepted | A stranger, plus the invitation page when signed in with that verified address |
| Former member | A stranger, from the next request |
| Former owner after a transfer | A workspace admin. If then removed, a stranger |
| Member, workspace admin, owner | The matrix below |
| Staff, whatever their permissions | A stranger, unless they are also a member. Staff rights count in the staff panel only |
| Super admin | The same. Their "may do everything" rule does not apply here |
| Anyone, in single tenant | The panel does not exist |

### 8.2 The matrix

Everyone not in a column here gets "not found". "Own" means only the person's own.

**Workspaces and people**

| | Member | Workspace admin | Owner |
|---|---|---|---|
| Workspace name, own role | see | see | see |
| Names and roles of people in it | see | see | see |
| Their email addresses, open invitations | no | see | see |
| Rename the workspace | no | yes | yes |
| Invite, remove or re-invite a `member` | no | yes | yes |
| Give, change or remove the `admin` role | no | **no** | yes |
| Leave | yes | yes | no, transfer first |
| Transfer, delete, switch the workspace on or off | no | no | yes |

A workspace admin manages only people below them. So they cannot raise themselves, remove the owner or another admin, or invite someone above a member.

**Entities**

| | Member, default | Workspace admin | Owner |
|---|---|---|---|
| List, search, open, download one | yes | yes | yes |
| Edit | yes | yes | yes |
| Create, copy, restore, switch on: **uses the owner's capacity** | **no** | yes | yes |
| Delete, switch off | **no** | yes | yes |
| Export the list | **no** | yes | yes |
| Delete for good | no | no | yes |
| Move to another workspace | no | no | yes, between two they own |
| `workspace_id`, `inactive_reason`, creator | read only | read only | read only |

**Money and plan**

| | Member | Workspace admin | Owner |
|---|---|---|---|
| Plan, limits, usage, plan features list | no | no | own |
| Start a trial, take a free plan, choose something smaller, cancel, undo | no | no | own |
| Invoices, payments, proofs, billing details | no | no | own |
| "In grace", "invoice due" notices | no | no | own |
| Why something is inactive | "Not in use. Ask the owner." | same | the reason, and a link to the plan |
| Reasons and notes written by staff | no | no | no |
| The text of a rejected proof | no | no | own |

Someone's role is that of the workspace of the record, never the best one they have. Whoever owns one workspace and is a member of another exports only the first, and sees only its trash: the trash is for who may delete.

**Inactive.** In an inactive workspace the same people can see, export and delete by the rows above. Nobody can create, edit, invite or give the admin role; it can still be taken away. An inactive entity can be seen, exported and deleted, not edited. What staff switched off, only staff can switch on. That stops this one thing and not the person: whoever may delete and create can delete it and make another. To stop a person, staff lock their account. The dialog says so.

**Without a trash.** When the model of an entity has no trash, deleting it is deleting it for good. So it is the owner's alone then, and so is switching it off, which goes with it.

**Everywhere else**

| Surface | Rule |
|---|---|
| Fields | A form has only the fields a role may see. Only declared fields are written, whatever is sent (tested in 3.7) |
| Relation options | Only records in the person's own scope, both offered and accepted. **Admin offers every record unless the field has a `query()`**, so a missing one fails (8.4) |
| Filters | Options are built from the scoped query, never from a whole table |
| Search | Only the panel's own pages and resources, each with its own scope |
| Row and bulk actions | Each names its ability. Ids outside the scope are ignored, and the answer is the same as for ids that do not exist |
| Exports | Same query and columns as the list. They stream at once: no file is kept |
| Files | Entity files as the entity's "open". A payment proof: the owner, and staff who may see payments |
| MCP tools | The person's own rights. Same scope, same answers. Nothing is deleted for good, so what has no trash has no tool to delete it |

**AI tokens**

| Token | Reaches |
|---|---|
| Customer, read and write | What its person may do now, at the customer endpoint only |
| Customer, read-only | The same, without changes |
| Staff | The staff endpoint only, by staff permissions |
| Any token of a locked person, or in single tenant (customer tokens) | Nothing |

A token follows the person through all their workspaces. Limiting one to a single workspace is left out of version 1 (section 14). Code can limit a call: section 8.10.

There is no AI access until the app asks for it with `aiAccess()` and `tools()` in its panel. Tokens, their page, the endpoint, its limits and the log are Sunrice Admin's. A tool names one resource and one ability, and the resource answers for it as for its screens: `query()` for what there is, `can()` for the role, and the same check where an entity is saved. Every call asks again. A tool that views or exports is marked read-only and no other is, or the app does not start. A read-only token has only those. Every tool runs in one transaction, its answer included, and what it wrote is undone when it only reads or answers with an error. Not undone: jobs, mail, cache, files and other connections. A tool that ends that transaction itself fails, but what it wrote before stays. What a tool did is in the activity log, with its name and that of the token.

**Links and offers**

| What | Works for | Stops when |
|---|---|---|
| Invitation | Signed-in account with that verified address | 7 days, revoked, replaced, accepted, workspace inactive, inviting switched off, its sender may no longer send it (8.7) |
| Transfer offer, on the page of the workspace | The member it was made to | 7 days, withdrawn, made to someone else, they left, owner changed, transfer switched off |
| App links, such as upload and download (`CustomerLink`) | The person it was made for, signed in, **checked again when used** | Its time is over, they lose the right, the entity becomes inactive or goes to the trash |

To anyone else an invitation says only "This invitation is for another address." It names neither the address nor the workspace. One that does not work any more says so in the same words whatever the reason. Both are answered with 404, and so is anything else that is refused at that address: Sunrice Admin's log keeps the address of a 403, and this one has the token in it.

**An app link** opens nothing by itself.

| | |
|---|---|
| Carries | In its address: the id of the record, the id of the person, when it ends, and a signature over all of it with the key of the app. No name, no address, no workspace, and nothing is stored |
| Works | An hour unless the app says otherwise, a week at most, as often as they like. On the app's own address (`APP_URL`) |
| For | The person in it. They sign in first, with a verified address. The resource is then asked for the record and whether they may do this with it now |
| Ended by | Its time. Anything that takes the right away: removal, a lower role, a lock, a lost verification, `saas:off`. The record going out of use or to the trash. A new app key ends all of them. One link alone cannot be withdrawn |
| Anyone else | The 404 of a page that does not exist, also for someone who may open the same record, and whatever the reason. A guest is sent to sign in, whether the record exists or not. It is never a 403, whose address would be kept in the log |

A link that worked without signing in would be a key that can be forwarded, so there is none. An agent hands the link to its person.

**A verified address.** An invitation is for an address, so an address counts only for who proved it. When it changes it is not verified any more, whoever changes it: the person, staff, or code of the app. Only a save that also sets when the new one was verified keeps it so, as Sunrice Account does once it is proven. It comes before any listener of the app. In single tenant the package leaves this alone.

**Email.** The destination is fixed when queued and checked again when sent. Each valid mailbox on a Laravel mail route gets a separate message. Duplicate addresses count once regardless of case. A new address cannot receive a message queued for another. A changed address gets no old mail. A name somebody typed is text only in it, 60 characters at most. A name that looks like a web or email address (a dot between letters, a slash, an @, a character nobody sees) stays as it is on the pages, and is "a workspace" or "Someone without a name" in a mail. So is a person without a name: nobody's address is told to a stranger. "J. Jansen" and "Jansen B.V." are names.

A mail is signed with the name of the panel of who gets it, whoever or whatever sends it: the customer panel's `brand()`, or for a mail to staff that of their panel. Without a customer panel it is that of staff.

It is in the language that who gets it chose in that panel, with its dates and amounts, also when staff, a colleague or the scheduler cause it. Who chose none, or has only an address, gets the language of who or what causes it.

What a mail is about doesn't wait for it. An invitation, a removal, an offer or a transfer stands when its mail can't be sent: a queueing error is reported to the sender. Staff with history access see later delivery failures. Inviting again sends a new link for the same invitation.

| Mail | To | Contains |
|---|---|---|
| Invitation | The invited address | Workspace name, inviter's name |
| Removed | The person removed | Workspace name |
| Transfer offer, transfer done | Recipient; both | Workspace name, number of items |
| Invoice, reminder, grace, payment result, items now inactive | **Owner only** | Billing details |
| A payment through Midtrans waits for staff | The address on the Billing page | Invoice number |
| The same in single tenant | The seller's address | Invoice number, amount, order at Midtrans |

A proof gives a notice on the dashboard until somebody decides. With a review address on the Billing page it also sends the invoice number there.

**Delivery.** Built-in mails are system rules under `saas.*` in Sunrice Notifications (event list in the README). Staff share one editor in Settings. Web, scheduler and workers load the same definitions. Single tenant adds no editor and retains seller alerts when Midtrans is configured. Only the panel name is available to templates. The introduction and subject are editable. The transaction, names, amounts, dates and links come from the protected notification. Samples use no customer data. No rule may add a recipient.

After commit, the first matching rule reserves one delivery per host scope, event, occurrence and mailbox. The occurrence uses the invoice and reminder stage, payment and refund total or gateway change, or the affected membership and a distinct ID for each explicit offer. Gateway, proof and direct staff settlement share one receipt, including the active plan or upcoming renewal. No extra mail goes out on checkout or on a duplicate settlement. Mailboxes, links and pending contents stay encrypted. Workers recheck the account, address, access and event state before claiming a send. Stale deliveries are skipped. Only pending or failed preparations can be retried. A transport failure after the claim is uncertain and cannot be retried through the editor.

**Staff panel.** Staff see all workspaces, by the permissions in sections 9 and 12.2. Each permission opens only its own part: someone who may view workspaces sees no invoices, and `saas.payments.view` is needed for a proof. Staff reasons show on the customer's page to people who may open it.

### 8.3 What a member may do

The first draft gave members the same rights as owners on entities. That is too much: a client invited to look at one site could delete it, take a copy of everything or use up capacity the owner pays for.

**Recommendation:** members see and edit. Creating, deleting and exporting need a workspace admin. Each entity type states its list in code:

```php
Saas::entity('sites', Site::class, 'Sites', member: ['view', 'update']);   // the default
```

An app can shorten it, or lengthen it on purpose with `create`, `delete` and `export`. Whoever may do something must also `view`; with an empty list the type is not there for members at all. Deleting for good and moving stay the owner's. It cannot be changed in settings, because it is part of what the product promises its customers. An existing app whose members can already do more states that list, so nobody loses anything.

### 8.4 Refused unless declared

| What | How it cannot be forgotten |
|---|---|
| Resource in the customer panel | Must extend `CustomerResource`, whose `query()` and `can()` are **final**: scope and role are always applied. The app narrows them in `scope()` and `allowed()`. Another class: boot fails |
| Export and trash | Narrowed in `query()` to the workspaces where the person may export or delete, since Admin asks once for a whole list |
| `workspace_id` written by a form or handler of the app | In the customer panel the model refuses to be saved into a workspace where the person may not create, or moved by someone who may not move it |
| Model that is not an entity | Its resource must define `scope()` and `allowed()`. Otherwise boot fails. A `scope()` that narrows nothing is an error when it is asked |
| Entity type | Its model must use the trait. Otherwise registering fails |
| Relation field without `query()` | The isolation test fails |
| Column, filter or plain field that reads a related record, and a `unique` or `exists` rule | Sunrice Admin refuses it in a named panel. `state()`, `query()` and `requireUnique()` check what the person may see |
| Action without an ability | Is Sunrice Admin's `update`, which a member has by default. The isolation test tries it as that, and cannot see that another was meant. An action given to the test by hand, with `action()`, does fail without one |
| Something that belongs to an entity, such as a page of a site | `within()` in `scope()`, `allowed()` and the relation field: only entities they may do this with, by role and state |
| Own route in the customer panel | `Isolation::panel()` asks every route in the router as everybody, and fails on one it has no case for |
| Something the isolation test could not run: no valid input, or an action refused to everyone who may do it | `Isolation::panel()` fails and names it. It asks an action about an entity in use and one switched off, or about one in the trash if it is for that. What can't run there gets a test of its own and is named in `covered` |
| Another workspace in an own page, a list of choices or a message, or a rule that tells what others have | `Isolation::panel()` searches every answer for it, and sends the name of something of another workspace and one that nobody has: the answer has to be the same. What only reads has to answer the same, in any order, when there is one more workspace, so counts and ids are found there. The name of the plan of an owner and their limits, a number that is nowhere else, are searched for in every answer to others. Its docblock says what it cannot see, such as whether a feature is on for the owner |
| MCP tool | Must extend `CustomerTool`, which finds records through the scope, and name its resource and ability. Otherwise boot fails. `Isolation::panel()` asks each tool as everybody, with ids and texts of another workspace in each argument, and fails for an argument it was not given. The list of tools is read as each person |
| Link to a record | Its route goes through `CustomerLink::guard()`. `Isolation::panel()` asks each as everybody, in every method of the route, with a link of their own to what isn't theirs. One made for someone else opens nothing, whatever the app does |
| Staff plugin, permission or settings page in the customer panel | Boot fails (section 3.3) |

`accessibleTo($user)` is written where it is used. It narrows the table itself, so an `orWhere()` added later cannot let other rows back in. It gives nothing to a guest, an unverified or locked account, or in single tenant. It is for reading: a mass update or delete on it is an error. It begins with the person's own rows, owned and as a member, so its work doesn't grow with the workspaces of others. There is no hidden global scope, because those disappear silently in jobs and joins, and no stored "current workspace", because two open tabs would then disagree. Lists show the person's records with a workspace column and filter.

### 8.5 What an answer gives away

| Situation | Answer |
|---|---|
| Not allowed to know it exists, or it does not | **404**, the same page and text for both. Same words in MCP tools |
| May see it, may not do this | 403, and the button is not shown |
| Role may never do this | 403 before any record is looked up |
| Counts, totals, "N deleted" | Only from the scoped query |
| Over the limit | Numbers for the owner only (section 5.2) |
| Workspace address already in use | No message: a number is added |
| Public name already in use (subdomain) | "Taken". This cannot be hidden: anyone can open the address |
| Inviting an address | Same answer whether or not it has an account. One person sends at most 20 mails an hour, and 3 a day to one mailbox; `ana+1@` and `ana+2@` are one, and so is an address at Gmail with and without dots. An address in quotes or with a comment is refused. Offers of a workspace count too. They are told when it is too much |
| A mailbox that got 20 of these mails in a day, from anybody | The invitation or offer stands and is answered as always, and an invitation that was open keeps its link. Only the mail is not sent. That is not told, since it would say what others sent: the page always says to invite again tomorrow if it does not arrive |
| Errors | Never contain ids, names or SQL from outside the scope |

Two things are visible and accepted: entity ids and invoice numbers go up by one, so a customer can guess how many exist in total. Gap-free invoice numbers are required, and ids give no access.

### 8.6 What is never trusted from a request

| Value | Rule |
|---|---|
| `workspace_id` | Chosen only when creating, only from workspaces where the person may create. Later only by "move" |
| `owner_id` | Never from a form. Only by transfer |
| Workspace name | No web address (`://`, `www.`) and no hidden characters: it is in our mail |
| `role` | Only `member`, unless the owner sends it. Nobody changes their own |
| `inactive_reason` | Never. Only the switch action, which sets or clears `choice` |
| Relation ids | Looked up through the field's scope |
| Bulk ids | Looked up through the resource's scope, then each is checked |
| Price, product limits, invoice total | Read from the database, never from the page |
| Whose plan it is | Always that of who is signed in. No address and no form of that page has a person or a workspace in it |

### 8.7 When someone is removed

Nothing about access is stored in a session, so it ends with the next request.

| | What happens |
|---|---|
| Open pages, a second browser | Next click: not found |
| AI tokens | Keep working for their other workspaces, find nothing here |
| Invitations they got, an offer to them | Refused |
| Upload tokens and download links | Refused: the person's right is checked at use |
| Queued jobs started by them | A job that acts *for* the person checks again and stops. A job that belongs to the entity, such as publishing, goes on |
| Export being downloaded | The one already streaming finishes. No new one starts |
| Invitations they sent | Open ones are withdrawn in the same transaction, and listed before that. An invitation ends with the right of who sent it |
| People they invited, who accepted | Stay. The list of people says who invited each, to who may see addresses |
| What they made | Stays in the workspace |

Leaving, being made a member and deleting the account withdraw the invitations they sent too. A transfer withdraws the open invitations for the `admin` role, which only the owner can give; the owner until now stays an admin, so their invitations for members stay. Staff who transfer do the same.

A transfer, a lock, a lost email verification and `saas:off` work the same way. A lock and a lost verification can be undone, so invitations sent by that person are not withdrawn: they are refused until then.

### 8.8 Queued jobs, files and cache

- **Jobs** carry ids, load the records again, and stop if they are gone or inactive.
- **Files** are private, under `workspaces/{id}/…`, and served by a route that checks access.
- **Cache** keys contain the workspace id. Anything that differs by role is not cached.

### 8.9 Transfer, leaving, deleting

**Transfer.** The owner offers the workspace to an existing member. The member gets an email, takes it over on the page of the workspace, and must have room for the workspace and everything in it, active or not. The old owner becomes a workspace admin. Both are locked and reconciled. Staff can transfer with a reason, and may exceed the new owner's room: the extra becomes inactive.

**Leaving.** Members leave whenever they like. An owner must transfer or delete first. A workspace can be deleted only when empty, trash included. That makes room, so one that waited comes back.

**Deleting a user**

| Case | What happens |
|---|---|
| Member only | Membership goes. What they made stays |
| Owns workspaces | Refused until these are transferred or deleted. Every place that deletes users hears it: the Users screen, bulk delete, an AI tool and any code that deletes the model, with a message that says what to do. The panel's delete dialog cannot hand workspaces over, because staff need the permission and a reason for a transfer. What goes around the model is stopped by the foreign key. In single tenant the foreign keys decide, and the package only gives the words: who still owns workspaces from before, or has a plan or an invoice, can't be deleted, and staff read to lock the account instead. A user model that goes to the trash still goes there |
| Has or had a subscription, or has invoices | Cannot be deleted, and staff read why. The account can be locked or anonymized |
| Account anonymizes them | Refused while they own workspaces: a listener of `Anonymized` throws, which undoes it, and staff read what to do. Otherwise the subscription ends, open invitations to their address and their proofs and their invoice details go, an open invoice becomes void, and invoices keep their snapshot, with the name, address and tax number on it: they are the record of a sale. In single tenant the same is taken away, from what was kept before the switch, but nothing is refused: nobody can hand over a workspace there |

### 8.10 Held to one workspace

`Saas::only($workspace, $things, $closure)` runs a piece of code as if there were no other workspace, or with `$things` nothing but those things in it. It is for a call that acts for a person in one place only, such as a tool.

**What it reaches = what the person may do now, in this workspace, with these things.** It only narrows. It is asked where roles are read (`Access`), so there is no second list of rights that could differ. What is outside gets the same "not found" as what does not exist.

| | One workspace | Things chosen |
|---|---|---|
| Lists, one record, counts, exports, pages and tools of an entity | Those of this workspace | Only the chosen ones. Other types are not there |
| Change, delete, switch off, download link | As the role | The chosen ones, as the role |
| Create, copy, restore, switch on | In this workspace, as the role | Refused: a new one was not chosen, and an old one is not told apart from it |
| Move, out of it or into it | Refused, for the owner of both too | Refused |
| What belongs to an entity (`within()`) | With its entity | With its entity |
| A resource for something else, whose `scope()` asks for no workspace | An error that says so | The same |
| The workspace: its name, somebody's own role | This one | This one |
| Its people, invitations, offer, name, switch, deleting it | As the role | Not there, refused |
| A new workspace, accepting an invitation | Refused: both are outside it | Refused |
| Plan, invoices, proofs, the usage page | Not there: they are about all somebody owns | Not there |
| "You already have one with this name" | Only among what is reached, so a name can be used twice | The same |
| No room for more | Refused as always, and the owner reads no numbers: they count what is outside it | |

**Limits count everything the owner has**, inside it too. Otherwise it would give room that isn't there. The same goes for an amount each month (5.4): what the owner may use and used is all of it. A place that comes free is for whatever waits longest, also in another workspace, and the app is told of it as always.

**Where an entity is created, restored or moved** it is checked on every panel, in jobs and commands, and for quiet saves, not only in the customer panel.

| Situation | What happens |
|---|---|
| One inside another | What both allow |
| An error in it | It ends all the same, so the next request or job of the same worker starts without |
| No things (`[]`), or a type without ids | An error, never "all". All is `null` |
| An unknown workspace, type or id | Nothing |
| A generator, lazy collection, closure or streamed answer is returned | An error: it would work after the end, without the boundary |
| A query made inside | Stays narrow. One made before stays wide |
| A listener, or a job that runs at once | Runs inside it |
| A delivery prepared immediately | No owner invoice or payment in a workspace scope. A workspace change needs the whole matching workspace. Invitation links stay outside the scope |
| A job, mail or `DB::afterCommit()` that runs later | Runs without it. Give a job the ids of what was found, not the person |

It can't hold code that asks nobody: `Site::find()`, `DB::table()`, `$workspace->members`. That is so everywhere (8.4). Nor what other packages show about a person, such as their profile and tokens, or what staff do by permission.

## 9. Changes by staff

Everything is done from one **Customers** screen: plan, dates, limits with where each comes from, workspaces, invoices, payments, and the actions below.

| Action | Permission |
|---|---|
| Open the screen | `saas.customers.view` |
| Give or change a plan | `saas.customers.plan` |
| Extend or change dates | `saas.customers.dates` |
| Change status | `saas.customers.status` |
| Override limits and features | `saas.customers.overrides` |
| Change the grace period of one user | `saas.customers.grace` |

- **A plan by hand** is one that is sold, for a period it has a price for, or without an end date. It starts now, in place of what they have, and days that were left are not kept. The page shows what it includes. When there are days that they paid for, the form says until when, that they are lost, and that a later end date gives more time.
- **The status by hand** is one of two things. "Ended" is at once. "Active" starts the next period: after grace it follows on the last period, after a trial or an ended plan it starts now. Nobody is put into grace or a trial by hand: for more time, staff change the date. The form has neither chosen beforehand, and says the same about days that were paid.
- **The dates by hand** are the last day of the period or trial, or of the grace that is running. Only a period can be without one.
- **The days of grace** of one person are kept with their overrides, under the key `grace_days`, from 0 to 365. They count for grace that begins later.
- **Whoever makes or changes plans decides what customers can take, and for what price.** With `saas.products.create` or `.update` alone, a plan at price 0 is there for every customer, with whatever it includes. The names of the permissions say so. It is not refused: a price of 1 would do nearly the same once customers can pay.
- **A plan that is not what they saw is not changed.** The form sends a version of the subscription, a keyed hash of what is stored, without any id. When the tick, a colleague or the customer changed it meanwhile, it is refused and they look again.
- **A reason is required** for each, checked on the server. No reason, no change.
- **Not for yourself.** Nobody changes their own limits, switches their own workspace or gives one to themselves here, super admins included, and not while using the panel as someone else. A colleague does it. The free limits are for everyone, so they also count for staff who are customers.
- **No role gets these permissions by itself.** Only super admins start with them.
- **What goes out of use is shown first**, and the server refuses to take more than the person saw. For the free limits that includes who was over them already. Only what an expired override had left in use (section 7) can also go unseen, when staff switch a workspace or transfer it away from that person. A deliberate choice says "unlimited" or "no end date". A field that is empty or missing is refused.
- **Before and after** go to the activity log with the reason, in the format its page already shows for settings: `changed`, `values` with `from` and `to`, and `note` (`admin:src/Actions/Settings/SaveSettings.php`, `admin:src/Http/Controllers/ActivityController.php`). Admin's guide asks plugins to keep values out of the log. Limits and dates are the purpose here and are not secret, so this is a deliberate exception.
- **Retention.** Log lines are pruned after 365 days (`activity.keep_days`), so a SaaS app should set it to `null`. Admin swallows a failed write to the log (`admin:src/Activity/ActivityLog.php`). Here the change is then not made. An app that turns the whole log off keeps no line.
- **AI agents** cannot make these changes yet. When they get tools, these use the same code, so the same permission, reason and limits. Read-only tokens never can.

**Overrides and time.** One that has expired is ignored from that second. The tick then removes it, logs it and reconciles. The form suggests an end date a month away. The last day counts in full, in Admin's time zone.

**Overrides and renewal.** A renewal never touches them. They are tied to the user, not the plan. The customer's page and the renewal list show active overrides, so an old favour is not forgotten.

**Manual dates and renewal.** Extending moves `ends_at`, and the next renewal follows it. An open renewal invoice for the old date is voided and issued again. A plan given by hand with an end date renews by invoice when billing is on. With no end date it never does.

## 10. Switches and settings

Staff see these pages only in multi-tenant mode. In single tenant the values are kept and do nothing.

One rule covers every switch: **off stops new use and never takes away what exists.** There is one exception, a feature switched off for everyone, and it asks first.

### 10.1 Switches

| Switch | Default | Off means | What exists, and paying customers |
|---|---|---|---|
| **Invite members** | on | No new invitations. Open ones stop working | Members keep their access |
| **Create workspaces** | on | Customers cannot create any. Staff can | Workspaces stay active. A limit of 0 would switch them off instead, so this is not the same |
| **Transfer** | on | Customers cannot offer or accept. Staff can | Open offers stop working |
| **Each entity type** | open | Closed: no new ones, for everyone | Existing ones stay in use and can be edited |
| **Each feature** | on | Off for everyone, before overrides and plans | **Is taken away.** The page shows how many people lose it, and saving is refused if it became more. To retire it gently, take it out of the plans instead |
| **Plans** | off | Everything freezes: nothing ends or renews, and nobody starts or changes a plan, staff included. Customers have no page for it | Subscriptions keep granting what they grant |
| **Trials** (needs Plans) | on | No new trials | Running trials finish |
| **Billing** (needs Plans) | off | No new invoices or payments | Payments under way still settle. Paid subscriptions are **held** |
| **Bank transfer**, **Midtrans** (need Billing) | off | Not offered | Proofs and webhooks under way are still handled. Paid subscriptions in a currency that nobody can pay in are **held** |

Routes stay registered, and a switched-off action answers 404, so cached routes are never wrong. The scheduled command keeps checking payments under way at Midtrans whatever is off. The settings page says how many people a change affects before saving. Plans cannot be turned off while Billing is on, and the last payment method that works cannot be turned off while Billing is on. Midtrans can only be turned on with a key that fits its mode, and prices in rupiah.

**Public registration** has a switch already, in Account's own settings. The page links to it. A second one could disagree with it.

**Held.** A subscription that was paid by invoice cannot be renewed while nobody can pay for it, so it does not expire either, also not from grace. That is so while Billing is off. It is also so while Billing is on without a way to pay that works in its currency: bank transfer is off, and Midtrans has no key, a wrong one, or doesn't take that currency. The dashboard says so at once. Once one is over, the dashboard says so and links to the list of them under Customers, and staff can decide about each. **What somebody chose themselves never holds their plan.** While Billing is on, nothing can be chosen for the next period that nobody can pay for. When that comes to be so later, since the ways to pay or the currency of that plan changed, the choice lapses before the invoice is made: the plan they have comes again, with an invoice and the usual days. The activity log says so. Only when that can't be paid either is it held. Subscriptions given by hand still follow their dates, and so do those that were cancelled, that go on for free, or whose next period is paid. The Billing page says how many it concerns before saving. The customer reads that the plan stays, and that an invoice comes when they can pay again.

**Turning Plans or Billing back on, or a way to pay that works again.** `saas:tick` notes until when somebody waited, so it makes no difference whether staff or a key on the server changed it. Held and frozen subscriptions whose date has passed enter grace from that moment, with a fresh invoice and reminder. Nobody loses access the same day. Who then pays, pays from the day the last period ended, as always in grace: they had those days. If a whole period went by, it starts at payment, and the days before are free. Grace that ends after that moment is not made longer.

For plans that means: whatever was over by the moment they were turned on again gets the days of grace from then, and at least one day, also a trial, a cancelled plan, and grace that had been running. That holds each time staff turn them on, also for who got days before. What they chose for the next period begins after those days. Only a free plan simply goes on. What ends later follows the usual rules. Still possible while plans are off: making products, setting somebody's days of grace, and the limits that staff gave until a day still end on that day, because they are no plans.

Staff can't give or change a plan while plans are off, because it would then not end, and nobody would see why. The page of the customer says so.

### 10.2 Defaults staff can change

| Setting | Default | Applies to |
|---|---|---|
| Free limits, for each capacity key | 1 workspace, 1 of each type | Everyone without a plan or override: at once for something new, by a job for what is in use. The page shows how many people would go over |
| Free amounts, each month | 0 | The same, at once. The page shows how many people get less |
| Free features | none | The same |
| Grace days | 7 | Grace that starts after the change. One user's own grace days win |
| Renewal invoice, days before the end | 7, 1 to 60 | From the next run. Issued invoices stay |
| Reminder, days before the end | 1, 1 to 60 | From the next run |
| Days to pay | 7, 1 to 60 | New invoices |
| Address that gets a mail for each payment that waits | none | From the next one |
| Midtrans: on or off | off | At once. Who has a page to pay on can still use it |
| Bank transfer: on or off, one account, instructions | off, none | New invoices. Who was shown an account keeps that one. Billing needs a way to pay, so it cannot be turned on without |
| Tax rate, added or included | 0%, added | New invoices |
| Invoice number: format, digits, whether counting starts again each year | `INV/{year}/{number}`, 4, each year | New invoices |
| Seller name, address, tax number, email | none | New invoices. Billing cannot be turned on without them. The tax number is only needed with a tax rate above 0% |

Trial length belongs to each product.

### 10.3 Considered and left out

| Not a setting | Why |
|---|---|
| Cancelling a plan | Customers must always be able to |
| Upgrades and downgrades | Plans off does this. One without the other makes no sense |
| What a member may do | Part of the product, stated in code (section 8.3) |
| Leaving a workspace, exporting your own data | Never blocked |
| Notifications, one by one | Reminders protect customers from losing access |
| How long invitations last, when unpaid invoices are voided, the reminder in grace | Constants: 7 days, 30 days, 1 day. Nobody has asked |
| How many proofs there can be of one invoice | Constant: 5. After that they have to talk to somebody |
| Closing the customer panel for a while | Laravel's maintenance mode does this |
| Media library and activity log for customers | Not until they are separated by workspace (section 3.4) |

### 10.4 Where each thing is set

| Staff settings | Developer config or code |
|---|---|
| **Access** page (`saas.settings.access`): entity types, features, free limits and features. Creating workspaces, inviting and transfer | The mode, `SUNRICE_MULTI_TENANT` |
| **Plan rules** page (`saas.settings.plans`): plans, trials, grace, renewal, reminder | Entity types, features and what members may do |
| **Billing** page (`saas.settings.billing`): billing, methods, bank, tax, invoice number, seller | Currency, and whom customers ask for a plan (`contact`). The time zone is Admin's (`SUNRICE_TIMEZONE`) |
| | Midtrans keys, sandbox and prefix, in `.env` |
| | Proof disk and maximum size (`proofs`): `local` and 5 MB |
| | Customer panel: path, brand, theme (provider) |

## 11. Payments

### 11.1 Recommendation: own the gateway code

| | Shared package extracted from Commerce | **Code in this package (recommended)** |
|---|---|---|
| What can be shared | About 190 lines: Midtrans's HTTP client and exception have no Commerce types | The same lines, copied |
| What cannot | `midtrans:src/Midtrans.php` works on Commerce's `Order`, `Payment` and `Refund`. In Commerce, 21 of the 46 files in `src/Payments` refer to orders | Written for invoices |
| Effect on Commerce | A new dependency, changed interfaces in a live shop, Midtrans and Xendit packages released in step | **None** |
| Cost | A generic "payable" design first, then migrating a working checkout | About 400 lines that exist in a similar form elsewhere. A fix in one must be checked in the other |

Commerce solves stock, carts and orders. Sharing its payment layer would make both harder to change for little shared code. Midtrans is one concrete class here, without a gateway interface. When a second gateway is needed, or a third package needs Midtrans, extract what is then truly the same.

### 11.2 Bank transfer

The customer sees the account and the exact amount, and uploads a proof (JPG, PNG, WebP or PDF, size limit). Images are re-encoded and stored on a private disk, as Commerce does (`commerce:src/Payments`, `ProofFiles`). Staff approve, or reject with a note the customer sees. A new proof can be sent while the invoice is open, five in all, and a person can send ten files an hour. A file that has nowhere to go isn't read.

- **What a file is, its bytes say**, never its name or what the browser says. A picture is drawn again as a JPEG of at most 2400 points a side, so what was hidden in it is gone. One of more than 16 million points is refused before it is opened. The size has to be the same for all that read the file, or it is refused. Of a PNG only the parts that draw it are read. Imagick gets limits of its own for memory while it draws, and nothing on the disk. A photo that the phone turned is kept upright. So is a picture that moves, and a JPEG that loads in more than 50 steps: both can be small and still take minutes to read. Of a PNG only the first picture is ever read. A PDF is kept as it was sent, and only ever leaves as a download.
- **It is on a private disk**, under a name nobody can guess, and its address checks each time who asks. A disk that the web server hands out by itself is refused. It is sent with `nosniff`, a policy that runs nothing, and `no-store`, as a stream that is copied to the output: some hosts have `fpassthru()` disabled.
- **It goes away** when the payment is rejected, when saving it failed, and when the account is anonymized. Until then the proof of an approved payment is kept, without an end, since it shows why.
- **Mark as paid** on an open invoice records a bank transfer staff verified without a customer proof. It requires `saas.invoices.paid`, a private reason and the exact amount and currency. Nobody can do it for themselves or while a payment on the invoice awaits review. It uses the pending transfer if there is one, otherwise records a separate transfer. It never changes a gateway attempt into a transfer. The decision, log and settlement in 6.3 commit together.
- **Approving** asks whether the money is there, and says which plan it would replace. That answer is the reason in the activity log, unless staff write a note. Rejecting always needs one. It has a permission of its own (`saas.payments.review`) and nobody decides about their own payment, a super admin included. Two who decide at once: the second reads that a colleague was first.
- One mail goes to the owner of the plan, after the commit: approved with the end date, or rejected with the note.
- Staff see on the dashboard how many wait. With an address on the Billing page each new proof also gives a mail there, with the number of the invoice and nothing else: no name, amount or proof. When it can't be sent, the proof is there all the same.
- With billing or bank transfer turned off, whoever has an invoice can still send a proof, and staff still decide.

### 11.3 Midtrans

Snap: the customer pays on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card. Each payment row has one page, and its `order_id` is our `reference`. Only for invoices in rupiah: while it is the only way to pay, a plan with a price in another currency can't be bought and gets no invoice.

**Keys** are in the config and `.env` only: `SUNRICE_MIDTRANS_SERVER_KEY`, `SUNRICE_MIDTRANS_SIGNATURE_KEY`, `SUNRICE_MIDTRANS_SANDBOX` (on unless it is a clear no) and `SUNRICE_MIDTRANS_PREFIX`. The names are our own: an app that also has a shop decides about each.

- Without a server key there is no route, no check and no question to the database about it.
- A key of the sandbox (`SB-…`) in production and a client key are refused with a sentence, and nothing is sent. Any other key is tried, since the documents promise no beginning for each key of the sandbox.
- **A number is a number.** What an order, a transaction or a page is called has 8 to 64 letters, digits and dashes. Anything else is not asked about, not kept and never a part of an address, wherever it came from.
- When Midtrans doesn't know the key (401), nobody can pay with it, and staff read that it can be of the other mode or no longer in use. `saas:midtrans` tries it again every five minutes, and another key is a new start. One 401 is not believed, since a customer can have a part in what was asked: only when Midtrans also says so about a payment that nobody made. Otherwise it is about that one payment, and no other notices.
- No key is ever in the database, a page, the log, an exception or the activity log. The customer panel gets the address of the page to pay on, and nothing else.
- **The signature key.** Since 28 October 2026 Midtrans signs its messages with a key of its own, the Signature Secret Key ([docs](https://docs.midtrans.com/docs/access-keys)). For older accounts it is the same as the server key until they make a new one. So it has its own place in the config, with the server key when that is empty. While it is replaced, both can be there with a comma between.
- A payment keeps the mode it was made in. One of the sandbox is never asked about in production, settled, or approved by staff: they can only record that it went back. It is asked about again when its mode is back.

**Paying.** The button opens a page that is valid for 24 hours, also for what they choose on it. Opening it again gives the same page, and two tabs wait for each other. A page that is over, or nearly, is closed and asked about before there is another. The button can be pressed twenty times in an hour, whatever comes of it. The address of the page has to be at the exact host of Midtrans for that mode, or nobody is sent there.

**Nobody pays twice.**

| Case | Rule |
|---|---|
| A proof is sent while a page is open | The page is closed at Midtrans. What was paid there until then counts, and then the proof is for staff |
| Money came and isn't settled yet, or waits for staff | No page and no proof, and the invoice can't be replaced. The page of the invoice says that we look at the payment, and not that it is to be paid. After staff gave it back they can pay again |
| A proof waits, or Midtrans has doubts about a card | No page, and no other proof |
| The invoice is paid, replaced or made void, or the account anonymized | The page is closed at Midtrans, by a job after the commit. What was chosen on it is ended first, and then the page itself, since something else could be chosen there. If that fails it is tried again, less and less often, until the page is over |
| Somebody pays there after all | It is recorded in `review`, as in section 6.4 |
| Midtrans was still making a page when the invoice was replaced | Nobody gets to see it, and it is closed |

**Midtrans is never asked while a database lock is held.** Whoever writes down an answer locks the payment and looks at it again. We wait 4 seconds for a connection and 10 for an answer. When there is none, the customer reads that they paid nothing, and that they can try again or transfer.

**Messages** come to `POST /saas/midtrans`. A message is a hint: its signature is checked in constant time, then Midtrans is asked, and only that answer counts.

| Message | Answer | What happens |
|---|---|---|
| Not signed with our key | 403 | Nothing |
| Larger than 64 KB | 413, before our code or any middleware looks at it | Nothing |
| About an order that isn't ours | 200 | Nothing: other apps can share the account |
| About one of ours | 200 | Midtrans is asked |
| Midtrans doesn't answer us, our key doesn't fit, or `migrate` has yet to run | 503 | Midtrans sends it again, four times at most |

**What Midtrans says about it**

| Status | Payment |
|---|---|
| `settlement`, or `capture` without doubts, for exactly our amount and currency | `SettlePayment` |
| The same for another amount or currency | `review`, with what came. Staff approve it as it is, or give back what came: all of it, also when that is more or less than the invoice. In another currency, or with a part of a rupiah, the amount of the invoice is noted |
| `capture` with `challenge` | `review`. Nobody has the money yet, so it can't be approved or given back here. Staff accept or refuse it in Midtrans, and this follows |
| `pending`, or nothing chosen yet | Stays `pending` |
| `deny`, `failure` | Stays `pending` while the page is open: they can try another card there. After a doubt: `failed`, and the page is closed |
| `expire`, `cancel` | `failed`. The page can still be there, so it is closed |
| Anything else, or nothing (404) about something that they chose or came back from | Asked about until the page is over, and then `review`: staff look for it in Midtrans |
| `refund`, `chargeback` and parts of them | Written down with how much, and staff hear of it. One that was never settled here goes to `review` |

Capitals make no difference. One that is `paid` stays that, whatever comes later. Money that is in `review` stays there until staff decide: it can be approved or given back, and not rejected. Only `cancel`, `refund` and `chargeback` of the same transaction take it away again. Any other answer after that was slow, and is ignored. After `cancel`, `refund` and `chargeback` nothing else about that transaction counts: money for the same order does then only with another transaction id. Money with another transaction id while the first is still there is a payment of its own, in `review`, with the same order: staff give it back, or approve it in the place of the first when that is gone (below). It holds no plan and no other purchase. What went back in full (`refund`, `chargeback`) can't be approved, only recorded as given back. `SettlePayment` looks again under its locks whether the money is still there, so one that was cancelled or went back a moment before gives no plan.

**Money that goes back after it was settled.** When Midtrans cancels, refunds or charges back a payment that is `paid`, in all or in part:

- The plan stays until staff decide, as with every refund.
- Staff get a mail for each change, and the dashboard says so until they record it. Until then no credit comes from that invoice, nor from one that was bought with its credit, nor from a next period that was paid early. The notice stays while Midtrans says that more went back than was recorded.
- They can record all that went back, also what was credited to a later invoice already.
- Who recorded it before Midtrans told us hears nothing.
- A word about it that we don't know gives one mail.
- **When there is a second payment for the same invoice,** staff can approve that in the place of the first, once all of the first went back: it has to be exactly the amount of the invoice, and all there. The plan stays as it was and is worth what it was, and the first is recorded as given back if it wasn't yet. When the plan ended with the first there is nothing to pay any more, and the second can only be given back.

**A doubt that nobody can answer.** Staff can reject a payment that waits when Midtrans no longer knows it, says something we don't know, or can't be asked any more: it is of the other mode, or there is no key. Their note is the reason in the activity log. When money comes for it after all, that still counts. A doubted card that Midtrans refused, or a payment that staff rejected, counts as a rejected proof: after two of them another one holds no plan.

**Messages that never come.** `saas:midtrans` is scheduled every five minutes when there is a key, in both modes and whatever is turned off. It asks about payments under way: after 5 minutes at first, then less and less often, up to an hour, and once more when the page is over. A doubt about a card is asked about each hour until Midtrans has decided. A page that should be closed and isn't, is closed. When Midtrans is down or doesn't know our key, the run stops and the next one goes on. One payment that fails holds up none of the others, and is tried less and less often. So is one that our key may not expire or cancel (403).

**Whether the keys work** says `php artisan saas:midtrans --keys`, without showing them: the mode, the prefix, the address for messages, and what Midtrans answers about a payment that nobody made. The Billing page says whether a key is there, which mode it is, and what is wrong with it.

**What staff see.** The page of a payment has the status, way to pay, order and transaction at Midtrans, and says so when another amount came, when the money went back there, and when it was a test. Money that waits can be approved while its invoice is open, or recorded as given back, and never rejected. With an address on the Billing page they get a mail with the number of the invoice: one when Midtrans has doubts, one when money is there that didn't settle by itself or keeps failing to, one when a customer says they paid and Midtrans knows of nothing, one for each time that money goes back. The list leaves out the ways to pay that weren't taken: they are under "Not paid yet" and "Rejected, replaced or not paid". The page of an invoice has those that Midtrans knows.

**Money back** is given in Midtrans by hand, and recorded here as with a transfer (section 6.4). We never ask Midtrans to do it.

**The sandbox gives plans for test money.** It is the default, so that nobody pays by mistake while an app is made. The Billing page says so, and on a production server the dashboard too.

**Coming back.** Midtrans sends the customer to an address of the invoice. What that address says is no proof: Midtrans is asked, and then they see the invoice. Some ways to pay are only found by their own number, such as DANA. So a number in the address is asked about too, and when the address says that they paid and Midtrans knows of nothing by the end, staff look at it.

That they say so is written down first, before Midtrans is asked. So it isn't lost when Midtrans is down, when they came back too often to ask again, or when the page was over already: closed, run out, or for an invoice that was replaced. For that they have until a day after the page. It settles nothing and gives nobody anything. It is one payment to look at, with one mail, and holds a plan as a proof does: after two rejections no longer. It goes away when Midtrans knows that payment, and staff can reject it. An answer about another try on the same page is no answer to it.

**Not tried yet.** All of this was built from the documents of Midtrans, with faked answers. Where those contradict each other or say nothing, it is right in either case, or staff hear of it: whether a page lives on after one try ran out, whether an order can be paid twice, how a key begins, and which ways to pay are found by our number.

**Several apps on one account.** The reference begins with a prefix, by default the name of the app. Each page is made with the address for its messages (`X-Override-Notification`), so the one in Midtrans's dashboard can be that of a shop. That address begins with `APP_URL`.

Midtrans gets the number of the invoice, the name of the plan, and the name and email address on the invoice.

## 12. Screens

### 12.1 Customer panel

Added by the package's customer panel provider. The app adds its entity resources and dashboard. Who sees what in each screen is in section 8.2.

| Screen | Who | Contents |
|---|---|---|
| Workspaces | everyone | List, create, and by role: rename, switch active, transfer, delete |
| Members | everyone, by role | Member list, leave. For admins and the owner: open invitations, invite, remove |
| Plan | own, while plans are on | Plan, status, until when and what that end means, what would go out of use, and what they can do (section 6.4) |
| Usage | own | Used of each limit, and of each amount this month |
| Invoices | own, while billing is on or they have one | List, printable page, pay, proof, payment history |

**The page Plan** is about a person and never about a workspace. Everyone who may open the panel has it, whichever workspaces they are in: a member of somebody else's workspace sees their own plan there, or that they have none, and nothing of the owner's. A guest is sent to sign in, somebody without a verified address to verify it, and a locked account is signed out, as on every page. An app moves it with `$planPage` in its panel provider, or leaves it out with null, and styles it with the theme and layout of its panel.

**The page Invoices** is about a person too. An invoice of somebody else is not found, whoever asks and whatever id or number they try, and the answer is that of one that doesn't exist. An app moves the page with `$invoicesPage`, or leaves it out with null: then nothing can be bought either. Each has a page of its own with what there is to pay, the account, the proof, and what happens next. The proof is shown to them and to staff with `saas.payments.view`.

**The printed page** stands on its own, without the panel around it, and is the same for the customer and for staff. It is made from the copies in the invoice, in the language of who reads it, for A4 and for a phone. No browser or proxy may keep it (`no-store`). Amount, due date and state come first: unpaid, overdue, in review while a payment waits, paid or void. In review there is no due date and no way to pay, also on the page of the customer, whether that is a proof, money that came through Midtrans, a doubted card, or a payment they say they made and Midtrans can't find.

Three things on it are no copies and are as they are now, also on an old invoice:

- *The logo* of Settings → Branding. The copy has the seller's name, and that never changes. Without a logo, or with one on another host, the name is there instead: the page asks no other host for anything.
- *How to pay*, only while it can be paid. The account is the one that the customer's own page shows, and Midtrans is named while it is offered.
- *What happened to it:* when and how it was paid, what was refunded, or since when it is void.

Staff who use the staff panel as somebody else are not signed in to the customer panel by that. When such a session signs in there too, it sees the page and changes nothing: staff change a plan on the page of the customer, with a permission, a reason and their own name in the log.

**What asks for attention** is on the first page too, from the same source as the page Plan: that their plan is over and until which day they keep it, the invoice they have to pay with the way to pay it, and that a proof was refused. It is about the person who looks, so a member reads nothing of the owner.

**No room for one more** is said in the form of a new one before it is filled in, when none of the workspaces where they could add it has room, and it stays there when they send it all the same. The owner reads the numbers there and under Usage, with a link to the plans while there are any to buy. Somebody else reads to ask the owner.

**The way back.** The profile is a page of Sunrice Account, whose menu begins with the way back to the panel, for who may open it.

The invoice prints from the browser. There is no PDF library.

**Why a panel.** Entities are the product, and customers spend their time on them. They need the same tables, forms and actions staff have. My Account is a set of profile pages in Blade and would need all of that built again.

### 12.2 Staff panel

Added by `Saas::staff($panel)`, in multi-tenant mode only.

| Screen | Permissions |
|---|---|
| Customers | section 9 |
| Workspaces | `saas.workspaces.view`, `.update` (switch a workspace, or what is in it, off and on), `.transfer` |
| Plans (the products) | `saas.products.view`, `.create`, `.update` (their order and whether they are sold too), `.delete` (only one that nobody ever had or chose) |
| Invoices: search by number or person, one with its payments, print | `saas.invoices.view`, `.create` (for a plan, on the page of the customer), `.paid` (verified transfer), `.void` |
| Payments, with "to review" first: the proof, approve, reject | `saas.payments.view`, `.review`, `.refund` |
| Settings | `saas.settings.access`, `saas.settings.plans`, `saas.settings.billing` |
| Notices on the dashboard | Payments to review; money that went back at Midtrans and isn't recorded; paid plans that are held, and that customers can't pay (section 10.1); Midtrans that doesn't work, or is in its sandbox on a production server |

The lists in both panels use the panel table and show the range and total for the records the reader may see. Plans have 25 rows per page. Staff who can change the order can move a plan across a page boundary. The edit form opens at `saas/products/{product}/edit`. The old address redirects there for staff with the same update permission.

**Payments** opens on payment activity, with the oldest proof waiting for review first. The tabs count the whole search before pagination. A payment can count under both Paid and Refunds when only part went back. An unused way to pay can appear under Not paid yet without being in payment activity. The tab for money that went back at Midtrans appears when there is any to record or the tab is selected.

**Customers** are everyone who owns a workspace, is in one, or has an override or a subscription, and every other account that cannot open the staff panel. A colleague without any of these is not listed. The list shows the status of each plan, also of one that ended, and can be narrowed to one status.

**The Plans page** is about products. Staff read "plan" everywhere, and "product" is the word of the code: an app that sells things has products of its own. It says that an edit reaches customers with their next period, and how many have the plan now. An edit needs no reason, because it changes nobody's limits at that moment, and is in the activity log with the old and new values. Somebody whose plan has no end date has no next period: staff give them the plan again. **A price that customers go on with can't be emptied**, since their plan would end with the period they have. The answer says how many they are, and to turn off "For sale" instead. Who cancelled or has no end date doesn't count. The form shows a price as customers read it. It asks once more, with the old and the new price and how many it concerns, before a price changes that customers go on with, or becomes 0 on a plan that is sold. The days of trial belong to a plan and are in its form.

**Plan rules** (Settings) has the switches and numbers of section 10 that have an effect now. It says how many people a change is about: who has a plan, is on trial or in grace, and for how many the end has passed when plans are turned on. A change needs a reason and is in the activity log.

**Billing** (Settings) has what has an effect now: billing on or off, bank transfer with its account, Midtrans with whether its key is there and in which mode, the seller, tax, and the number of an invoice. It says how many payments still wait. A change needs a reason and is in the activity log with the old and new values.

**Two people in one form.** A plan and the settings of Access, Plan rules and Billing are saved with the version that the form was filled in from. When a colleague saved first, the server refuses and nothing is saved. The form keeps what is typed, says what happened, and asks: load theirs, or save mine anyway. Saving anyway sends the version that the page has by then, so it is refused again when a third person saved after that. A form is only filled in again after its own save, or when somebody asks for theirs.

**What is wrong is said at the field**, for all fields in one answer, a missing reason included. What is about no field is under the title, or above the buttons of a dialog. A button is not greyed for something that is missing: pressing it says what. One waits: an invoice is mailed to the customer at once, so it can't be made before its total is on the screen, for the plan and period that are chosen now. The form says that the total is being worked out, or why there is none.

`saas.customers.*`, `saas.workspaces.*`, `saas.products.*`, `saas.invoices.*`, `saas.payments.*` and `saas.settings.*` are registered as privileged, so granting them sends Admin's security alert.

## 13. Compatibility

### 13.1 Default roles of new accounts

The customer panel needs a Sunrice Account release that never gives a self-registered account a role with staff permissions. `saas:on` checks the version.

### 13.2 An app that already has workspaces

It moves with a migration of its own: a dry run first, the same ids, one owner for each workspace with the others as workspace admins, counts and access compared before and after, and the old tables kept until that is checked. Limits start as unlimited. Existing owners get an override for what they have before real limits are set.

### 13.3 The promise to existing sites

| Upgrade | Needs |
|---|---|
| `sunrice/admin` with named panels, app with one panel | **Nothing** beyond the usual `composer update`, `migrate` and publishing assets. Route names, permissions, navigation, page data and container behaviour are the same |
| Route cache made by the version before | Nothing. Routes without a panel id belong to the default panel |
| `sunrice/cms`, `sunrice/commerce` and other plugins | Nothing. They are not changed |
| Installing `sunrice/saas` | Nothing. Single tenant: its tables, empty |
| Single to multi-tenant | `saas:on`, with dry run. Back: `saas:off` |
| An app with workspaces of its own | Its own migration, with dry run (13.2) |

**Where nothing can be promised**

| Case | What to do |
|---|---|
| A site whose default role for new accounts opens the staff panel | After Account's fix, new visitors no longer get that. This is meant. `account:check` names the role. Accounts that already have it keep it, and staff take it away in Users, because a command cannot tell a visitor from a colleague |
| An app's panel provider that already has a property called `$id` | Rename it. PHP stops with a clear error before anything runs. None of the local apps has one |
| An app that calls Admin classes marked `@internal`, or replaced its main view | Never promised. The canary shows it |
| AI tokens and named panels | The token table gets one column with a default. `migrate` adds it and can remove it |

Admin's data does not change for a site with one panel, so there is nothing for a migration command to do there. Commands exist where data moves: `saas:on`, `saas:off` and an app's own migration.

### 13.4 Release order and canary

`^0.8` reaches every site on its next `composer update`, so the canary comes **before** the tag, not after.

1. Account: the default role fix.
2. Admin: the named panel PRs, one release, unused by anyone.
3. `sunrice/saas` for each phase, first in single tenant.
4. Multi-tenant on a new test app, then a first real product.

**The canary.** Take local copies of one CMS site and one Commerce site that already run Admin 0.8, with their data. Send no mail, use sandbox payment keys, stop the scheduler and queue. Record the sites, upgrade them, record again, compare:

- every route with its middleware, all permissions and who has them, navigation per role
- status and text of the public pages, the main staff pages, a sign-in, an order
- row counts of all tables, and the scheduled commands

The only allowed differences are listed in the pull request. A release waits until both are clean, and until going back to the old version has been tried on the copies. The recording script is the one from PLAN 0.1, so it is written once.

## 14. Not in version 1

| Left out | Until |
|---|---|
| An AI token for one workspace only | Someone needs it. The boundary is there (`Saas::only()`, section 8.10). It still takes a column in Admin's token table, and a place that reads it |
| Add-ons, limits on members, usage-based billing | Add-ons are planned. They would add one table and one step in 5.1 |
| Plans per workspace, several plans per user | Decided against |
| Custom workspace roles | An app needs one |
| Saved cards, automatic charging, coupons | |
| Refunds through the gateway | Refunds become frequent |
| Several currencies, e-Faktur, PDF invoices, invoices for other things | |
| Customer media library and activity log | These have a workspace column in Admin |
| Staff signing in as a customer | It needs its own design in a second panel |
| Customer panel on its own domain | A path is enough |
| Tickets | Phase 5, a separate package |

## 15. Decisions

| # | Question | Decided |
|---|---|---|
| 1 | What does someone without a plan get? | One workspace and one entity, set per app. With zero, people who stop paying lose the use of everything |
| 2 | What may a member do by default? | See and edit. Creating, deleting and exporting need a workspace admin (section 8.3). An app can widen this |
| 3 | Does a first payment by transfer give access before approval? | No. Only renewals keep access while a proof waits |
| 4 | Do upgrades credit unused days? | Yes. Without it, customers wait for the end of the period to upgrade |
| 5 | When multi-tenant is turned off, do paid days keep running? | No. They pause, and continue when it is turned on again. If it stays off, refunds are yours to decide: the command lists who paid |
| 6 | Is tax charged, and must invoice numbers follow a set format? | Tax is 0% until staff set it. The format of the number is a setting, by default `INV/{year}/{number}` (section 6.5) |

Also decided: the customer panel's brand is set in code, and the Midtrans code is this package's own copy (section 11.1).
