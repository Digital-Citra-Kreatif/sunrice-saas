# Changelog

## 0.4.12 (2026-12-31)

Run `php artisan sunrice:assets` after updating. There is nothing to migrate.

- Staff and customers see “Invoice number” on invoice lists and “Nominal” for amounts in Indonesian, including on printed invoices.
- The plan switch and its price warning both say “For sale”. Plan status, payment dates and workspace members use labels that keep their meaning alongside other Sunrice packages.

## 0.4.11 (2026-12-31)

Requires Sunrice Admin 0.8.33 or later in the 0.8 series. Run `php artisan sunrice:assets` after updating. There is nothing to migrate.

- Staff can see how many payments need review and how many match each tab as they search.
- Staff and customer lists show the range and total and keep their table structure on phones. Plans are paginated. Old plan bookmarks redirect to `saas/products/{product}/edit`.
- End date errors use the panel language and the date picker links to the error and help text.

## 0.4.10 (2026-12-31)

**After you update**, run `php artisan sunrice:assets`. There is nothing to migrate. This needs Sunrice Admin 0.8.31 or later.

- **Dates and money** read as in the rest of the panel: "31 Mar 2027", and "Rp 1.001.100" also when the panel is in English. Mails and the paper of an invoice stay as they were. Large numbers are grouped, and numbers and amounts are on the right in every list. An empty cell is "—".
- **Notices on the dashboard** say what is wrong and that the developer can fix it, without a command. The README lists what to do for each.
- **Questions** are titled "Are you sure?" and begin with what they are about. The button says what happens: "Approve payment", "Record refund", "Void invoice", "Keep plan". Red is for deleting only.
- **Lists:** each row has one menu for what can be done with it, also to move a plan up or down. When a search or filter finds nothing, "Clear filters" is right there.
- **Colours:** what is off or waits for somebody else is grey. Amber is for what needs attention: staff see an invoice whose payment waits for them as "To review". The bar under Usage turns amber from 80% and red when it is full, and screen readers read it.
- The status and the way to pay at Midtrans are in words, in both languages.
- An invoice and a payment have a link back to their list, and an invitation has the page header of every other page.
- **What is wrong in a dialog gets the focus** there too, and screen readers read the error of a date with its field.

## 0.4.9 (2026-12-30)

**After you update**, run `php artisan sunrice:assets`. There is nothing to migrate.

- **Settings → Email notifications** says in the panel's language what each mail is about and who gets it, such as "Customer" or "Payment reviewer". When several active notifications use the same event, it says that only the first that matches is sent. Saved notifications keep their names. This needs Sunrice Notifications 0.1.2 or later in the 0.1 series.
- **A colleague saved first?** The form of a plan, and Access, Plan rules and Billing under Settings, keep what you typed and say so. You choose: load theirs, or save yours over it. Before, the form was filled in again with theirs.
- **What is wrong is said at the field**, for all fields at once, also when the reason is missing. On a page the first one gets the focus, and screen readers read the message with the field. Buttons no longer stay grey without saying why.
- An invoice for a customer can only be made while its total is on the screen. When the total can't be loaded, the form says why, or lets you try again. When the price changed meanwhile, no invoice is made: the form shows the new total first.
- Moving a plan up or down keeps the focus on its arrow, and screen readers hear the new place.
- Save is at the top of these pages, as in the rest of the panel. A star marks each field that has to be filled in, also those that a switch under Billing asks for.

## 0.4.8 (2026-12-29)

- Retrying a plan order reopens its unpaid invoice. To replace an open invoice, custom checkout forms must send its number in `replace`. A stale Plan page cannot replace a newer order.
- Staff with `saas.invoices.paid` can verify a transfer directly on the invoice. Payment and plan changes use the same settlement step as Midtrans.
- Built-in billing and workspace mail uses Sunrice Notifications 0.1.1 or later in the 0.1 series. Staff can edit the introduction and see delivery history under Settings → Email notifications. Recipient selection, transaction details and action links stay in code.

Run `php artisan migrate` to add the shared `sn_rules` and `sn_deliveries` tables and sync permissions. Run `php artisan sunrice:assets`, rebuild any route and config caches and restart workers. Existing queued notifications finish through their original channel. If you used Notifications 0.1.0, review existing grants under Administration → Roles before reopening the editor.

## 0.4.7 (2026-12-25)

**After you update**, run `php artisan sunrice:assets`. There is nothing to migrate.

- **An Indonesian panel is Indonesian everywhere:** the names of five permissions, what the activity log says that was done, and what is wrong in a form ("Nama wajib diisi." where it said "The nama field is required.").
  Does your app have a `lang/id/validation.php` of its own? Then the forms use the words of that, as before. The names and values that a line of the log keeps are still in English.
- Some Indonesian texts read more naturally. What is over a limit reads "5 (1 aktif)" where it said "1 dari 5 aktif".
- **Staff see under Customers what state each plan is in**, and can show only the plans that run, are on trial, in grace, or ended. A plan that ended is in the list by its name, where it said "None".
- Long names go on in the next line, in the lists and as the title of a page, so that no column or email address falls off the screen.
- Pages of staff ask the database less: Customers reads each person about twice where it did fifteen times, a customer's page no longer reads all workspaces, and Payments no longer sorts all payments. The menu and the dashboard look up once which tables there are. The same people and payments are listed, in the same order.
- The plan page of customers asks less than half of what it did, however many plans you sell.
- The browser loads each page of this package when it is opened, 10 to 30 KB where it was 200 KB. Run `php artisan sunrice:assets` after you update, as always.
- Smaller things: a field that has to be filled in has a red star, as in the rest of the panel; what a screen reader says of a button begins with what is on it; switching something off says where to lock an account; and on a phone the number of an invoice stays on one line.

## 0.4.6 (2026-12-25)

**After you update**, run `php artisan migrate` (one new table) and `php artisan sunrice:assets`, and `php artisan optimize` if you cache the routes.

- **Customers can correct the name, address and tax number for their next invoices**, under "Invoice details" on their plan page. A renewal, and an invoice that staff make, had those of the last invoice, whatever was wrong in them.
  An invoice that was issued stays as it is. Whoever fills in nothing sees no difference. What they write when they buy is kept for the next time too.
  Only the customer can change them, not a member of their workspace, and they go when the account is anonymized or deleted.
  There is one new table: run `php artisan migrate`. Until then everything works as before, without "Invoice details".

## 0.4.5 (2026-12-25)

**After you update**, run `php artisan sunrice:assets`, and `php artisan optimize` if you cache the routes. There is nothing to migrate.

- **Staff see what a change does to money before they save it.**
  - A price that customers go on with can't be emptied any more: their plan ended then with the period they had. The answer says how many they are. To stop selling a plan, turn off "Sold".
    A new price for them, or 0 on a plan that is sold, is asked about once, with the old and the new price. The form shows a price as customers read it.
  - A plan without an end date makes the unpaid invoice for another plan void: paying it ended the plan that staff gave. Not while a payment for it waits. The form names that invoice, also when it stays.
  - Change Plan and Change Status say until when the customer paid, and that those days are lost. Change Status has nothing chosen beforehand, and ending a plan has a red button.
  - "Make an invoice" shows the price, what comes off, the tax and the total, as the invoice will have them.
  - An unpaid invoice says what to do when the money is in the bank already.
- **Midtrans is asked on time in every time zone.** With an app in another zone than UTC, payments whose message never came were asked about hours late, or at every run.
  Days of trial and of grace, and the 30 days that an unpaid invoice is kept, are the same number of days when the clock of the app changes to summer time in between. They could be a day or an hour less.
- **Customers see on their first page what asks for attention:** until which day they keep a plan that is over, the invoice they have to pay, and a proof of payment that was refused. Only about their own plan and invoices.
- **A full limit is said before the form is filled in**, and stays in the form. The owner gets a link to the plans there and under Usage, while there are any to buy.
- The pages of Sunrice Account have a way back to the customer panel.
- Who follows the link of an invitation without being signed in reads at the sign-in page what to do. Who still has to verify their address gets the link by mail when they are sent to that page, once a minute at most.
- **Mails are in the language that who gets them chose in their panel**, with the dates and amounts. Who chose none gets them as before.
  Does your package extend `CustomerMail`? Then make the texts in `toMail()`, not in the constructor.
- **An invitation, a removal, an offer or a transfer that worked says so when its mail can't be sent**, and the error is in the log. It was a server error, after it was done.
- The form for a proof of payment names the largest file that PHP takes, when that is less than `max_kilobytes`.
- Many Indonesian texts of customers read more naturally. The invitation page now says "To the dashboard" where it said "To the first page": do you translate that text yourself? Then add the new key.

## 0.4.4 (2026-12-25)

**To update, run `composer update sunrice/saas sunrice/account`.**

- **Sunrice Account has to be 0.3.16 or newer.** From that version on a verified address says for certain whose account it is.
  With an older one in place Composer keeps an older version of this package, without a word: so name both, as above.
  `saas:on` doesn't prepare an app that has an older one. An app that is multi-tenant already goes on, and says so on the dashboard of staff.
- **Run `php artisan optimize` after you turn multi-tenant on or off, or add the keys of Midtrans**, if you cache the config or the routes.
  The README and the commands said `config:cache`, and then the customer panel has no routes. `saas:on` now says so, instead of "Ready".
- A `config/sunrice-saas.php` of your own can have only what you change, also inside `proofs` and `midtrans`: the rest has its default.
  `php artisan vendor:publish --tag=saas-config` makes the whole file.
- In single tenant, deleting somebody who has a workspace, a plan or an invoice from before says why that can't be, and to lock the account instead. It was a server error.
- The README says how to have the panels in Indonesian too, and how to remove the package.
- **Pages of customers stay quick with many workspaces in the app.** `accessibleTo($user)` begins with the workspaces of that person, where it read those of everybody.
  With 10,000 workspaces the database reads about 30 rows to find the two of one person, not 40,000. Everybody sees what they saw, and there is nothing to migrate.

## 0.4.3 (2026-12-25)

- **`Saas::amount()`** declares so much of something a month, such as exports: `Saas::amount('exports', 'Exports', used: fn (int $owner, CarbonImmutable $since) => …)`.
  Your app or package says how much is used. Staff put it in plans, in Settings → Access or on the page of a customer, and customers see it in their plan and under Usage.
  Nobody has any until staff say so, and nothing goes out of use when it is used up. See "In your own code" in the README.
  Nothing changes for apps that don't use it, and there is nothing to migrate.
- **Mails to customers are signed with the name of the customer panel**, also when a job, a command or staff send them. They had the name of the staff panel then.
  Mails to staff have that of theirs. With one name for both you see no difference. Mails that wait in the queue while you update keep the name they had.
  Does your package extend `CustomerMail` for a mail to staff? Then answer true in `isForStaff()`.

## 0.4.2 (2026-12-25)

- **`Saas::only()`** holds a piece of code to one workspace, or to chosen things in it: `Saas::only($workspace, ['sites' => [12, 15]], fn () => …)`.
  It can only take away: what somebody may not do, they still may not. It is for a tool or a call that acts for a person in one place. See "In your own code" in the README.
  Nothing changes for apps that don't use it, and there is nothing to migrate.
- A picture with a side of more than 16,000 points is refused, as proof of payment and in packages that use `PrivateFiles`.
- The last two lines of each mail, which come from Laravel, are Indonesian too for who reads Indonesian.

## 0.4.1 (2026-12-25)

- **Invoices look new**, on paper and on the pages of customers and staff. Amount, due date and state come first, then what the invoice is made of and how to pay.
  The paper has the logo of Settings → Branding, or your name when there is none or when it is on another host. An old invoice shows the logo of today;
  its names, addresses and amounts stay as they were issued.
- An invoice that can be paid says how on the paper too, with your bank account. One that is paid says when and how, and what was refunded. One that is void can't be mistaken for one to pay.
- Customers and staff read the same words everywhere: Unpaid, Overdue, In review, Paid, Void.
- **All Indonesian texts are rewritten**, to read as written in Indonesian. Do you override some in your app? The keys are the same, except those of invoices.
- Amounts, states, routes and stored data are the same. There is nothing to migrate.
- **For packages that build on this one**, four things are public now: `Saas::isCustomer($user)`, whether somebody may be a customer now;
  `Saas::for($owner)->planName()`, the name of their plan; `Sunrice\Saas\Support\PrivateFiles`, to keep and send files of customers as proofs of payment are;
  and `Sunrice\Saas\Mail\CustomerMail`, to extend for mails of your own. See "In your own code" in the README. Nothing changes for apps.

## 0.4.0 (2026-12-25)

- **Midtrans.** With a server key in `.env`, customers can pay an invoice on a page of Midtrans, and their plan starts by itself.
  Midtrans is asked about every message it sends, and only that answer counts. Money for another amount, or for an invoice that is no
  longer valid, waits for staff. Without a key nothing changes.
  Staff turn it on in Settings → Billing, where they read whether the key is there and in which mode, and never the key. See the README.
  **It was built from the documents of Midtrans and tested with faked answers.** Pay once in the sandbox, and once for real with a small
  amount, before you turn it on for customers. The README has a short list of what to look at.
- When money goes back at Midtrans after a payment was settled, staff get a mail and see it on the dashboard until they record it. Until then the
  customer gets no credit for it, and the plan stays until staff decide. What they bought with it as credit is worth so much less once staff record it.
  While money that came waits, the page of the invoice says that you look at it, and offers no way to pay.
  When an invoice was paid twice and the first payment went back, staff can approve the second in its place.
- **No paid plan ends because nobody can pay.** That was so while billing was off. Now it is also so while billing is on without a way to pay that works, such as
  with bank transfer turned off, or a wrong key. The dashboard says so, and the days of grace begin when they can pay again.
  Customers can't choose a plan for their next period that nobody can pay for. If they chose one before, the plan they have comes again.
- **Anonymizing an account works in single tenant too.** Until now what was kept from before the switch stayed: proofs of payment, open invoices and the plan.
  An open invitation to their address goes as well now, in both modes. Was somebody anonymized while your app was single tenant? Then look whether
  something of theirs is left in `saas_payments.proof_path`.
- The staff's list of payments and the page of an invoice leave out the ways to pay that weren't taken. Choose "Not paid yet" or "Rejected, replaced or not paid"
  to see them.
- `saas:midtrans` runs every five minutes when there is a key, and asks about payments that Midtrans told us nothing about. With `--keys` it says whether
  the keys work, without showing them. The route for messages and this command are there in single tenant too: money that comes then
  is recorded, mailed to the seller and listed by `saas:off`, and nobody gets a plan for it.
- Payments say how they were paid. The address for "each new proof" on the Billing page now gets a mail for each payment that waits.
- Run `php artisan migrate`: `saas_payments` has a new column `check_at`. Until then everything goes on as it was.
- The customer sees only payments that came to something in the history of an invoice, not the ways to pay that they didn't take.

## 0.3.0 (2026-12-24)

To update from 0.2: `composer require sunrice/saas:^0.3 -W`, then `php artisan migrate`.

**Before you update, look in your app for names that this version takes:**

- The address `invoices` in the customer panel, with everything under it and the names of its routes. Has your own page or resource that address?
  Put the new page elsewhere with `protected ?string $invoicesPage = 'my-invoices'` in your panel provider, or leave it out
  with `null`.
- The addresses `saas/invoices` and `saas/payments` in the staff panel, and the key `billing` of a settings page there. If a page of yours has
  one of these, rename it.
- The permissions `saas.invoices.view`, `saas.invoices.create`, `saas.invoices.void`, `saas.payments.view`, `saas.payments.review`,
  `saas.payments.refund` and `saas.settings.billing`, and the
  settings key `saas_billing`.

- **Invoices.** Each has a number, the plan, the amounts, and copies of the customer and the seller as they were at that
  moment. Changing a plan, a customer or your own details changes no invoice that was issued. Numbers have no gaps and no
  duplicates, also when many are made at once.
- Staff have a page **Billing** in Settings: billing on or off, who sells, tax, and the format of the number, by default
  `INV/2026/0001`. Whoever saves it needs `saas.settings.billing` and gives a reason. **Billing is off until staff turn it on**,
  which needs plans on, your name, address and email address, a bank account, and a tax number once the tax is above 0%. Tax is 0% until you set it, added to the price or in it.
- The lists of invoices and payments show the name of the account, and the name on the invoice after it when that is another one.
- Staff with `saas.invoices.view` see all invoices, find one by number or person, and print it. Nobody has the
  new permissions yet but super admins: give them under Roles.
- Customers have a page **Invoices** in their panel while billing is on, and for as long as they have one. It is about the
  person themselves: nobody else in their workspaces finds an invoice, admins included.
- An invoice prints on A4, or as a PDF from the browser, in English and Indonesian.
- **Bank transfer.** Customers buy a plan on the page of their plan: they get an invoice with the account and the exact amount,
  send a proof (JPG, PNG, WebP or PDF), and read what happens next. The plan starts when staff approve. They have 7 days to
  pay, or what you choose. Only still pictures are taken. With billing or bank transfer off, the page says whom to ask, as it did.
- Staff have a page **Payments**, with what waits on top: approve, or reject with a note. `saas.payments.view` shows them and
  their proofs, `saas.payments.review` decides, and nobody decides about their own. The dashboard says how many wait, and an
  address on the page Billing can get a mail for each. The customer gets one mail. Nothing ends while a proof waits, unless two
  others were rejected since the period ended.
- Pictures have limits: 16 million points at most, which fits the photo of a phone, and a file that doesn't say clearly how large it is
  is refused. Photos are kept upright. One person can send ten files an hour.
- **Renewals.** With billing on, `saas:tick` makes the invoice for the next period 7 days before a plan or trial ends, also for a
  plan that staff gave with an end. **So these customers get an invoice and mails once you turn billing on**: the invoice, a
  reminder the day before the end, one when grace begins, and one on its last day. Never for who paid or cancelled. Who pays
  early loses no day. Both numbers are new fields of the page Plan rules. An invoice nobody pays is made void 30 days after its last day.
  Who pays within 30 days after grace ended gets a period that is shorter by the days of grace they had, and reads so before they buy. Days
  that came from your side don't count.
- Buying, choosing the next period, cancelling and undoing that count together: ten an hour for one person. Cancelling always works.
- **Upgrades.** Who has a paid plan can buy a larger one, or a year instead of a month. The days they paid and don't use are a line of
  their own on the invoice, and come off the price. The new period starts when it is paid.
- **Refunds.** You send the money back in your bank, and record on the page of the payment that it went: all or a part, never more than
  was paid. The form asks whether the plan ends. It needs `saas.payments.refund` and a reason, and the customer gets a mail.
  After an upgrade, begin with the last payment: once all of it went back and its plan is over, the one before it can go back too.
- Staff can make an invoice for a plan on the page of a customer (`saas.invoices.create`), and make an open one void
  (`saas.invoices.void`). Each needs a reason, and nobody does it for themselves. An invoice has a page of its own with its payments,
  and customers see what came of each payment.
- **Billing off again:** a plan that was paid doesn't end while nobody can pay for the next period. The dashboard shows these, and when
  billing is on again they get days of grace and an invoice.
- **`saas:off` with customers who pay** lists them and refuses, unless you say how many they are with `--paying=3`, and while a proof
  waits for an answer. A script that runs it before the switch needs that number. An open invoice gets back the days it had left
  when multi-tenant is on again, and a period that was paid early keeps all of its days.
- Proofs are on the disk `local`: `proofs` in `config/sunrice-saas.php` names another one, and the largest size (5 MB). A
  public disk is refused. **Look whether PHP takes files of that size** (`upload_max_filesize`, `post_max_size`).
- Your app can listen for `Sunrice\Saas\Billing\InvoicePaid`: once for each invoice, after everything is saved.
- Plans can't be turned off while billing is on. Someone who has an invoice can't be deleted. Their account can be locked.
- Run `php artisan migrate`: it makes three empty tables, `saas_invoices`, `saas_sequences` and `saas_payments`, and adds
  columns to `saas_subscriptions`. Until it has run, everything of
  0.2 goes on as it was, and the new pages are not there.
- `Isolation` gives the owner an invoice, and looks for its number, the billing details, the amount and the proof in what others see.
  Your own test needs no change for that.

## 0.2.0 (2026-12-24)

To update from 0.1: `composer require sunrice/saas:^0.2 -W`, then `php artisan migrate`.

**Before you update, look in your app for two names that this version takes:**

- The address `plan` in the customer panel, with the names of its routes. Has your own page or resource that address?
  Put the new page elsewhere with `protected ?string $planPage = 'my-plan'` in your panel provider, or leave it out with
  `null`.
- The key `plans` of a settings page in the staff panel, for **Plan rules**. If a page of yours has that key, rename it.

- Customers have a page **Plan** in their panel: what they have, until when, what happens then, and what would go out of
  use. They can start a trial (once per account), take a plan that costs nothing, choose something smaller for the next period,
  and cancel, and undo that until the end. It is about the person themselves: members and admins of a workspace see
  nothing of its owner's plan. `protected ?string $planPage` in your panel provider moves it, and null leaves it out.
- What has to be paid has no button yet. The page says whom to ask: set `contact` in `config/sunrice-saas.php`.
- **Plans are off until staff turn them on** in Settings → **Plan rules** (`saas.settings.plans`), with trials and the days
  of grace. While they are off nothing ends or renews, and nobody gets or changes a plan. Who had an end in between gets
  days of grace from the day they are turned on.
- A plan has days of trial. One with a price of 0 is for everybody who wants it, and renews by itself. One without a price
  is given by staff only, and customers don't see it.
- Days in single tenant count for nobody. After the switch `saas:off` pauses every plan and limit with an end date, and
  `saas:on` moves those dates by the days between. `saas:off --since=2027-01-31` says when it was, if you run it later.
  Until `saas:on` has run, nothing that was paused ends, and staff read that on the dashboard.
- What ended more than an hour before `saas:tick` ran gets days of grace from then, at least one and once until a new
  period, also a trial or a cancelled plan: turning the setting off and on without the commands ends nobody that day.
- The base for plans: products, and one subscription for each person who owns workspaces. What a plan includes is copied
  when a period starts, so editing a product changes nobody's limits until their next period. `Saas::for($owner)` goes by
  what staff gave that person, then the plan, then what everyone has. Customers can't pay for one yet: staff give it.
- Run `php artisan migrate`: it makes two empty tables, `saas_products` and `saas_subscriptions`, and adds a column to
  `saas_overrides`. Everybody keeps exactly what they have. Until it has run, the customer panel says that it is being set
  up, and limits and features in your own code answer as before.
- Staff have a page **Plans**: make, edit, order and retire what you sell, with prices, limits and features. A plan that
  somebody ever had or chose can't be deleted. Whoever may make or change plans decides what customers can take, and for
  what price: one with a price of 0 is for everybody. A change reaches customers with their next period, and the page says so.
- On the page of a customer, staff give them a plan, end it or start it again, change when it ends, and how many days of
  grace they get. Each has its own permission (`saas.customers.plan`, `.status`, `.dates` and `.grace`) and needs a
  reason. Nobody has these yet but super admins: give them under Roles.
- The page of a customer says which plan a limit or feature comes from. It said "Same as everyone".
- `saas:tick` ends what is over: a period, which is followed by days of grace (7), then grace, trials, and limits that
  staff gave until a day. It is scheduled every five minutes in multi-tenant, so **your server has to run Laravel's
  scheduler**. Until it runs, customers keep what they have, and staff read on the dashboard that something is late.
- Limits of a customer that ended before this update are removed by its first run, with a line in the activity log. What
  they had in use only because of such a limit then goes out of use. Nothing is deleted.
- Someone who has or had a plan can't be deleted. Their account can be locked.
- `Isolation` sends no mail to the people it makes up, and reads and asks nothing twice, so your own test is faster. It
  looks at as much as before. It also finds the limits of a workspace's owner in what others see.

## 0.1.1 (2026-12-24)

- `Isolation::panel()` works in an app without AI access. It stopped with "Route [sunrice.customer.ai.mcp] not defined",
  also when the config turns AI access off.
- It works for an entity with a ULID as its id. It took the id of a new record for a difference between two answers.
- The README has whole files, with every `use` line, and says that a new customer makes a workspace first. Our own tests
  run its code as it stands.

## 0.1.0 (2026-12-24)

The first version. Sunrice SaaS adds customers to a Laravel app that has [Sunrice Admin](https://packagist.org/packages/sunrice/admin):
they register, get a workspace, invite people, and keep their things in it, such as sites or projects. You say what those
things are. Your own team keeps its admin panel, with screens to look after the customers.

**Plans, invoices and payments are not in this version. They come later.** Until then your team decides by hand what a
customer may have.

It needs PHP 8.4, Laravel 13 and Sunrice Admin 0.8.26, and Sunrice Account 0.3.16 for registration and sign-in. The
[README](https://github.com/Digital-Citra-Kreatif/sunrice-saas#installing) has the steps.

### On and off

- Nothing in your app changes until you set `SUNRICE_MULTI_TENANT=true`.
- `php artisan saas:on` prepares an app that already has users and records, and finishes once the setting is on.
  `saas:off` shows what turning it off means. Try either with `--dry-run`. They never guess who owns something.

### Workspaces and people

- A workspace has an owner, admins and members. Members see and edit what is in it, unless your app says otherwise.
- People are invited by email. An invitation works once, for seven days, and only for the verified address it went to.
- The owner can offer the workspace to a member, who takes it over.
- Somebody who owns a workspace cannot be deleted before it is handed over or deleted.

### Limits

- Everyone may have one workspace and one of each thing you keep in it. Change that for everyone, or for one customer.
- Over the limit, a new one is refused, also when many are made at the same moment. After a limit goes down, the oldest
  stay in use and the rest waits. Nothing is deleted, and it all comes back when there is room.
- `Saas::for($owner)` answers what a customer may have, and `Saas::feature()` adds a feature you can switch per customer.

### The customer panel

- Customers have a panel of their own, with their workspaces, people, invitations and what they use of their limit.
- Your screens for it extend `CustomerResource`, which shows people only what is in their workspaces and lets them do
  only what their role allows.
- `CustomerTool` is for customers who connect an AI agent. It has the same rules as the screens. A token that may only read
  gets only the tools that read.
- `CustomerLink` makes a link to one record, such as a download, for one person and a limited time.

### The staff screens

- Customers, Workspaces, and Settings → Access. Staff give one customer a limit or feature of their own, switch a
  workspace off, or give it to someone else. Each needs its own permission and a reason, and the activity log keeps both.
- Super admins have these permissions. Other roles get them when you say so.
- Making workspaces, inviting and transfer can be closed for all customers.

### A test for your app

- `Isolation` tries, as an owner, admin, member, former member, stranger and more, to reach another workspace: through
  every page, form, tool and link of your customer panel. It fails for one it has no case for, and for what it could not try.

### Languages

- English and Indonesian.
