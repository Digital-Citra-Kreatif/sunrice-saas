# Sunrice SaaS

Workspaces for SaaS products built on Sunrice: customers with their own panel, the people they invite, limits on what they may have, and the staff screens to look after it.

**Status: workspaces, limits, plans, invoices, and payment by bank transfer or through Midtrans.** Next: support tickets.

- [SPEC.md](SPEC.md): what it does and why. Page one is a plain summary; the last section lists the decisions.
- [PLAN.md](PLAN.md): the build order, one PR per item.
- [CHANGELOG.md](CHANGELOG.md): what is in it.
- [AGENTS.md](AGENTS.md): rules for anyone, person or agent, working here.

Single tenant is the default: installed, it changes nothing until multi-tenant is turned on, and it can be turned off again.

## Requirements

PHP 8.4, Laravel 13 and [`sunrice/admin`](https://packagist.org/packages/sunrice/admin) 0.8.33 or newer in the 0.8 series. The customer panel also needs [`sunrice/account`](https://packagist.org/packages/sunrice/account) 0.3.16 or newer, for registration and sign-in. MySQL or MariaDB for an app with customers.

## Installing

### 1. The packages

```bash
composer require sunrice/saas sunrice/account
php artisan sunrice:install --roles --plugins
php artisan account:install
```

Does your app have Sunrice Account already? Then update both, also later: `composer update sunrice/saas sunrice/account`. With an older Account in place Composer quietly keeps an older version of this package. `saas:on` refuses to prepare an app with one, and staff of an app that is on already read it on their dashboard.

The first install command asks to add `HasRoles` to your user model. With `--no-interaction` it stops instead: add the trait yourself (`use Spatie\Permission\Traits\HasRoles;`) and run it again. It writes the staff panel in `app/Providers/AdminPanelProvider.php`. Wrap that panel in `Saas::staff()`, and let Account list its users:

```php
<?php
// app/Providers/AdminPanelProvider.php

namespace App\Providers;

use Sunrice\Account\AccountPlugin;
use Sunrice\Account\Admin\AccountUserResource;
use Sunrice\Admin\Panel;
use Sunrice\Admin\PanelProvider;
use Sunrice\Saas\Facades\Saas;

final class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return Saas::staff($panel)
            ->path('admin')
            ->brand('Acme')
            ->userResource(AccountUserResource::class)
            ->plugin(AccountPlugin::make());
    }
}
```

`Saas` is always the facade, `Sunrice\Saas\Facades\Saas`. `Sunrice\Saas\Saas` is the class behind it, and cannot be called like this.

### 2. What customers have

An entity is what they keep in a workspace, such as a site. Its table needs `workspace_id` and `inactive_reason`, with an index on both. Make one with `php artisan make:model Site --migration`:

```php
<?php
// database/migrations/…_create_sites_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workspace_id')->nullable()->constrained('saas_workspaces')->restrictOnDelete();
            $table->string('inactive_reason', 20)->nullable();
            $table->string('name');
            $table->softDeletes();
            $table->timestamps();
            $table->index(['workspace_id', 'inactive_reason']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sites');
    }
};
```

Its model uses a trait. `SoftDeletes` gives it a trash, and may be left out:

```php
<?php
// app/Models/Site.php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Sunrice\Saas\BelongsToWorkspace;

#[Fillable(['name', 'workspace_id'])]
class Site extends Model
{
    use BelongsToWorkspace, SoftDeletes;
}
```

A service provider declares it:

```php
<?php
// app/Providers/AppServiceProvider.php

namespace App\Providers;

use App\Models\Site;
use Illuminate\Support\ServiceProvider;
use Sunrice\Saas\Facades\Saas;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Saas::entity('sites', Site::class, 'Sites');
    }
}
```

Run `php artisan migrate`.

### 3. The customer panel

A resource says which fields and columns its screens have:

```php
<?php
// app/Customer/SiteResource.php

namespace App\Customer;

use App\Models\Site;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\TextInput;
use Sunrice\Admin\Resources\Tables\Column;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Saas\CustomerResource;

final class SiteResource extends CustomerResource
{
    protected static string $model = Site::class;

    public static function form(Form $form): Form
    {
        return $form->schema([self::workspaceField(), TextInput::make('name')->required()]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([Column::make('name')->searchable(), self::workspaceColumn(), self::stateColumn()])
            ->filters([self::workspaceFilter()])
            ->actions(self::switchActions());
    }
}
```

The panel has it. Its own provider extends the one of this package:

```php
<?php
// app/Providers/CustomerPanelProvider.php

namespace App\Providers;

use App\Customer\SiteResource;
use Sunrice\Admin\Panel;

final class CustomerPanelProvider extends \Sunrice\Saas\CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->brand('Acme')->resources(SiteResource::class);
    }
}
```

Add that provider to the list:

```php
<?php
// bootstrap/providers.php

return [
    App\Providers\AdminPanelProvider::class,
    App\Providers\AppServiceProvider::class,
    App\Providers\CustomerPanelProvider::class,
];
```

### 4. Turn it on

```bash
php artisan saas:on --dry-run   # What would happen. An app with data has to say who gets it.
php artisan saas:on             # Prepares it.
```

Set `SUNRICE_MULTI_TENANT=true` on every server, run `php artisan optimize` if you cache the config or the routes, restart the queue workers, and run `php artisan saas:on` again to finish. The customer panel has routes only in multi-tenant, so caching the config alone is not enough: `saas:on` says so when they are missing. Going back is `SUNRICE_MULTI_TENANT=false` in the same way, and then `php artisan saas:off` on the same day. That pauses every plan and limit with an end date, and every open invoice. `saas:on` moves the dates later: who had thirty days left has thirty days left again.

With customers who pay, run `php artisan saas:off` **before** the switch too. It lists them, and goes on only when you say how many they are: `php artisan saas:off --paying=3`. While a payment waits for an answer it refuses: decide about it first.

If you ran `saas:off` days after the switch, it prints which day it counts from. Say so when that is wrong: `php artisan saas:off --since=2027-01-31`. Both commands have `--dry-run` and can be run again.

Create the first staff member with `php artisan sunrice:make-admin`. Their panel is at `/admin`.

Customers register at `/account/register`, verify their address, and have their panel at `/app`. A new customer makes a workspace there first. Until then "Sites" is not in their menu, and its address answers 403: what they make has to be in a workspace.

### 5. On the server

- `APP_LOCALE` is the language of the pages to sign up and sign in, and `SUNRICE_ADMIN_LOCALE` that of both panels until somebody chooses one. For an Indonesian app set both to `id` in `.env`: without the second a new customer signs up in Indonesian and lands in English.
- `APP_URL` is the address customers use: links in mails, and signed links, start with it.
- Keep a queue worker running. It sends the mails to customers, and applies new limits for everyone.
- Run Laravel's scheduler: `* * * * * cd /path/to/app && php artisan schedule:run >> /dev/null 2>&1` in the crontab. In multi-tenant the package schedules `saas:tick` by itself, every five minutes. It ends plans, grace, trials and limits that were given until a day. While it doesn't run, customers keep what they have, and staff read on their dashboard that something is late.
- Set a mailer. Without one nobody can verify an address, and the panel is for verified addresses only.
- Run `php artisan sunrice:assets` after every install and update.
- The settings of `config/sunrice-saas.php` have defaults. To change one, run `php artisan vendor:publish --tag=saas-config`, or write that file with only what you change.

### Email notifications

Updating adds `sunrice/notifications` 0.1.2 or later in the 0.1 series (PHP 8.4 with DOM). Keep the app key and URL. Run `php artisan migrate` for `sn_rules`, `sn_deliveries` and permissions, then `php artisan sunrice:assets` for the shared editor. Rebuild cached routes and config and run `php artisan queue:restart` before resuming traffic. Keep package discovery on. Until both tables exist, new messages use the encrypted Laravel queue and recheck the original mailbox and access before delivery. Already queued Laravel notifications finish as before. Do not replay old messages into the registry.

In multi-tenant mode `Saas::staff($panel)` adds **Settings → Email notifications** once. If the app adds `NotificationsPlugin` itself, do that first. Keep the plugin off the customer panel. The default administrator role receives no notification permissions. If you used Notifications 0.1.0, review existing grants under Administration → Roles before reopening the editor. Impersonation blocks all editor actions, including previews. Give trusted staff `notifications.manage` to edit the rules. Add `notifications.test` for a sample to themselves, `notifications.history` for history and both history and `notifications.retry` to retry a pending or failed delivery. An uncertain delivery may have reached the recipient. Check with the mail provider before taking action.

Each event below starts with `saas.` and has an enabled system rule. Edit that rule to change or disable its mail. The first matching enabled rule wins for the same occurrence and address. The preview uses only a sample panel name (`{brand}`). The default subject keeps the original invoice or workspace reference. An edited subject replaces it. The real email adds the protected details and links after the editable introduction. Even `notifications.route` cannot add addresses or roles. Laravel mail routes may return one address, a list or an address-to-name map. Each distinct valid mailbox receives a separate copy only if it is still on the route at delivery.

| Events after `saas.` | Who receives them |
|---|---|
| `invoice.issued` | Customer when staff issue an invoice |
| `plan.renewal`, `plan.ending`, `plan.grace`, `plan.last_day` | Plan owner at the existing renewal and reminder stages |
| `plan.activated`, `payment.received` | Payer, one receipt with activation or with the upcoming period for early payment |
| `payment.rejected`, `payment.refunded` | Payer on rejection or each refund |
| `payment.proof` | Review address configured under Billing |
| `midtrans.waits`, `midtrans.back`, `midtrans.new` | Review address, or seller in single tenant, for review, reversals and unrecognized status |
| `workspace.invited`, `workspace.removed`, `workspace.offered`, `workspace.transferred` | Invitee, removed member, proposed owner, or both parties to a completed transfer |

Definitions load for web requests, commands and workers. Rules belong to the staff installation. An app hosting several installations must bind the Notifications `Context` to its tenant and restore it in workers. Keep workspace authorization in SaaS. The `CustomerMail` extension API stays on Laravel's original mail channel.

### Removing it

1. With customers, turn multi-tenant off first, as in step 4, with `saas:off` before and after.
2. Take it out of your code while the package is still there, or every page and command stops with an error: `Saas::staff()` around the staff panel, your `CustomerPanelProvider` with its line in `bootstrap/providers.php`, what you declared with `Saas::entity()`, `Saas::feature()` and `Saas::amount()`, the trait `BelongsToWorkspace`, and your own classes that extend or use something of the package.
3. Run `php artisan optimize:clear`, `composer remove sunrice/saas`, and then `php artisan optimize` if you cache the config or the routes. Restart the queue workers.

Nothing is deleted from the database. The tables that begin with `saas_` stay, as do `workspace_id` and `inactive_reason` in your own tables and the proofs of payment on their disk. Install the package again and all of it is back. Who owns a workspace, or had a plan or an invoice, can't be deleted while those tables are there: lock the account instead, or anonymize it with Sunrice Account. If you want the data gone for good, make a backup, and write a migration that drops the foreign key and column `workspace_id` in your own tables first, and then the tables.

## The staff screens

In multi-tenant, staff have Customers, Invoices, Payments, Plans, Workspaces, and under Settings the pages Access, Plan rules and Billing.

Some notices on their dashboard ask for you, the developer:

| What the dashboard says | What to do |
|---|---|
| Customers can't get in yet | `php artisan saas:on` |
| Something belongs to no workspace | `php artisan saas:on`, which gives it an owner |
| Plans and limits from before don't end yet | `php artisan saas:on`, which moves their dates |
| Something ended more than an hour ago and still counts | See that Laravel's scheduler runs. If it does, run `php artisan saas:tick` and read the error log: it fails for somebody |
| Sunrice Account is too old | `composer update sunrice/saas sunrice/account` |
| Midtrans isn't fully installed yet | `php artisan migrate` |
| Midtrans doesn't work, or is set to its sandbox | See the keys and the mode under "Paying through Midtrans" |

- Super admins see the screens. Give other roles the permissions under "SaaS" in Roles. No role gets them by itself.
- Everyone may have one workspace and one of each entity, until you change that in Settings → Access, or for one customer.
- Under Plans you make what you sell: prices, limits and features. A change reaches the customers who have a plan with their next period. Customers buy one with billing on, and staff can give it on the page of the customer, for a month, a year or without an end.
- **Plans are off until you turn them on** in Settings → Plan rules. Until then nobody gets one, and customers see nothing of them. Turn them off again and everybody keeps what they have: nothing ends until they are on again, and nobody loses anything that day.
- Whoever may make or change plans decides what customers can take, and for what price: one with price 0 is taken without asking anybody. Give those permissions as you would one to set prices.
- With plans on, customers see their own plan under Plan. They can try one that has days of trial, once per account, take one with price 0, choose something smaller for the next period, and cancel. A price of 0 is for everybody who wants it. Leave the price empty for a plan that only staff give. To stop selling a plan, turn off "For sale": a price that customers go on with can't be emptied.
- **Billing is off until you turn it on** in Settings → Billing, with your name, address and email address, and your tax number when you charge tax: they are on every invoice. It also needs a way to pay: the bank account that customers transfer to, or Midtrans. You choose how many days they have to pay, 7 by default. Tax is 0% until you set it there, added to your prices or in them. The number of an invoice has a format of your own. What you change is for new invoices: one that was issued stays as it is.
- **Payments** has the proofs that customers sent. Look in your bank whether the money is there, then approve, and the plan starts, or reject with a note that the customer reads. The dashboard says how many wait, and Settings → Billing has room for an address that gets a mail for each. Looking and deciding are two permissions (`saas.payments.view` and `saas.payments.review`), and nobody decides about their own payment.
- **Money back** goes through your bank. Then record it on the page of the payment (`saas.payments.refund`): all or a part, and whether the plan ends. What came off a later invoice as unused days can't go back too. To give everything back after an upgrade, begin with the last payment: record all of it and end the plan. Then the payment before it can go back as well.
- **Money for an invoice that is no longer valid:** such an invoice takes no proof, and nothing can be recorded on it. Did a customer transfer for it? Find the money in your bank. Then make a new invoice for the same plan, let the customer send the proof there, and approve it, or send the money back in your bank.
- **Days of grace count.** Who pays within 30 days after grace ended gets a period that is shorter by the days of grace they had. The page of the payment says how many before you approve. Days that came from your side, such as a scheduler that stood still, are not counted. After two rejected proofs another one no longer keeps a plan going while it waits.
- **Transfer without a proof.** Open the invoice and choose **Mark as paid** only after checking the bank statement. Enter the full amount in whole units and a private reason. Give trusted staff `saas.invoices.view` and `saas.invoices.paid`. They cannot settle their own invoice or bypass a payment waiting for review.
- **An invoice by hand:** on the page of a customer, for a plan and a period (`saas.invoices.create`). An open one can be made void (`saas.invoices.void`). One for the next period of a plan comes back by itself while that plan goes on.
- **Turn billing off** and plans that were paid don't end, since nobody can pay for the next period. The same when billing is on and there is no way to pay that works. The dashboard links to them. Turned on again, they get days of grace and an invoice.
- **Renewals go by themselves** with billing on. Seven days before a plan or trial ends the customer gets an invoice for the next period, a reminder the day before, one when their days of grace begin, and one on the last of them. The days are in Settings → Plan rules. Who pays early keeps every day: the next period begins when this one ends. This needs the scheduler and a mail server that works.
- Who has a paid plan can buy a larger one at any time. The days they paid and don't use come off the price.
- Set `activity.keep_days` in `config/sunrice-admin.php` to `null` if you want to keep who changed what, and why, for ever.

### Paying through Midtrans

> **Try it before customers use it.** This was built from the documents of Midtrans and tested with faked answers, not yet with Midtrans itself. Pay once in the sandbox, and once for real with a small amount, before you turn it on for customers. The list is at the end of this section.

Customers pay an invoice on a page of Midtrans, and their plan starts by itself. Bank transfer can stay on beside it. Put the keys on the server, in `.env` and nowhere else:

```bash
SUNRICE_MIDTRANS_SERVER_KEY=
# The Signature Secret Key. Empty: the server key, as with older accounts.
SUNRICE_MIDTRANS_SIGNATURE_KEY=
# Until you set it to false, nobody pays real money.
SUNRICE_MIDTRANS_SANDBOX=true
# What your payments begin with at Midtrans. Empty: the name of the app.
SUNRICE_MIDTRANS_PREFIX=
```

1. In Midtrans, look under Settings → Access Keys. When you give a server key only some permissions, it needs: make Snap payments, read their status, and expire or cancel them. Without the last, a page that nobody should pay on stays open until it is over by itself, and the error log says so.
2. Run `php artisan optimize` if you cache the config or the routes, and restart the queue workers.
3. Run `php artisan saas:midtrans --keys`. It says whether Midtrans knows the server key, and shows no key.
4. Turn Midtrans on in Settings → Billing. That page says which mode it is in.
5. Buy a plan as a customer, and pay it in the [simulator of Midtrans](https://docs.midtrans.com/docs/testing-payment-on-sandbox). Then set the production keys and `SUNRICE_MIDTRANS_SANDBOX=false` together. A key that begins with `SB-` is refused in production. Of any other wrong key Midtrans says that it doesn't know it: that can mean that it is of the other mode.

- **Nothing to set for messages.** Each payment tells Midtrans to send them to `/saas/midtrans` on your `APP_URL`, so that has to be the address the world can reach. The address in the dashboard of Midtrans can be that of another app on the same account. Give each app its own prefix.
- **The scheduler and a queue worker have to run.** `saas:midtrans` asks about payments that Midtrans told us nothing about, every five minutes. A job closes the page of an invoice that is paid in another way or no longer valid.
- **In the sandbox customers get a plan without paying.** The Billing page says so, and on a production server the dashboard too.
- **Money that goes back at Midtrans later** (cancelled, refunded or charged back) gives you a mail, and a notice on the dashboard until you record it on the page of the payment. The customer keeps the plan until you decide, and gets no credit for that money. If they bought a larger plan with it as credit, the form asks what happens with that plan. If the invoice was paid twice, you can approve the second payment in the place of the one that went back.
- **When nobody can pay** because the key is missing, wrong or expired and there is no bank transfer, no paid plan ends. The dashboard says so. Once it works again they get the days of grace and a new invoice.
- **DANA** is only found by a number that Midtrans sends in its message, or when the customer comes back to your site. A customer who comes back and says they paid is always heard, also when Midtrans was down at that moment: you get a mail when Midtrans still knows nothing by the end. If both are lost, we can't know that it was paid: the invoice stays open. The page of the invoice has your email address for the customer. Look for the order in Midtrans, give them the plan under Customers, and make the invoice void.
- **What waits for you:** money for another amount, or for an invoice that was paid or replaced meanwhile, and a card that Midtrans has doubts about. Accept or refuse such a card in Midtrans: the rest follows. When Midtrans can't say any more what became of a payment, look there, and reject it here if nothing was paid.
- **Money back:** give it back in Midtrans, then record it on the page of the payment.
- **To replace the signature key** put both in `SUNRICE_MIDTRANS_SIGNATURE_KEY` with a comma between, and take the old one out a day later.
- Midtrans gets the name and email address on the invoice. Say so in your privacy policy.
- **When you go back to single tenant, leave the keys** for as long as somebody can still pay. Money that comes is recorded, mailed to the seller's address, and listed by `saas:off`.

**Try this first**, in the sandbox, and then the first two for real with a small amount:

1. Pay an invoice. It should say "Paid" within a minute, and the plan should start. The page of the payment shows the order and transaction, the same as in Midtrans.
2. Give that money back in Midtrans. You should get a mail and a notice, and both end when you record it.
3. Open the page of Midtrans, choose nothing, and send a proof of a bank transfer instead. The page of Midtrans should be closed when you load it again.
4. Let a card or virtual account run out, and look whether the old page still takes money. It should be closed too.
5. Pay with each way that you offer, DANA among them, and look whether each settles. Leave out in Midtrans what doesn't.
6. Look in the error log, and run `php artisan saas:midtrans --keys`.

## The customer panel

A `CustomerResource` narrows its query to what the person may see and checks their role. `scope()` and `allowed()` can only narrow that further.

### The page about their plan

Link to `route('sunrice.customer.plan.show')` when the customer panel offers plans. A purchase is for the signed-in account. Only show this link for a workspace's plan to its owner.

For a custom panel, post to `route('sunrice.customer.plan.change', ['what' => 'buy'])` with the Plan page's `version`, integer `product`, `interval` (`month` or `year`), optional `name`, `address` and `taxNumber`, and `replace` (the open invoice number shown at confirmation, otherwise null). Use the same values on retry. The response redirects to the invoice. A retry reuses the matching open purchase. Omitting `replace` cannot replace an open invoice. Prices, tax, credit and the buyer come from the server.

The staff invoice page posts to `saas/invoices/{invoice}/paid` under the staff panel with integer `amount`, `currency` and `reason`. Both payment paths emit `Sunrice\Saas\Billing\InvoicePaid` after commit. Read the owner's current access through `Saas::for($owner)`. An early renewal pays for the next period and keeps today's limits.

The Plan page is at `plan` in the customer panel while plans are enabled. With billing and a way to pay on, customers buy a plan there: they get an invoice, and pay it through Midtrans, or transfer the exact amount and send a proof. The plan starts when Midtrans confirms payment or staff verify the transfer. Who has days they paid for can buy something larger, with those days off the price, and gets an invoice for the next period before this one ends. Under "Invoice details" they correct the name, address and tax number for their next invoices. Without a way to pay the page says whom to ask, as `contact` in `config/sunrice-saas.php` says it: an email address, a web address, or a text such as a phone number. To move the page, say where in your panel provider, or `null` for nowhere:

```php
    protected ?string $planPage = 'billing/plan';
```

It has the colours and the layout of your panel, as the other pages do.

### Their invoices

The page is at `invoices`: there while billing is on, and it stays for who has an invoice. Each is a page to print, or to save as a PDF from the browser, with the logo of Settings → Branding, or your name when there is none. The logo is the one of today, also on an old invoice; the names, addresses and amounts stay as they were issued. A logo on another host, such as a CDN, is left out. An invoice belongs to a person: nobody else in their workspaces finds it. Move the page in the same way, or leave it out with `null`. Then nothing can be bought:

```php
    protected ?string $invoicesPage = 'billing/invoices';
```

Proofs of payment are on the disk `proofs.disk` of `config/sunrice-saas.php`, by default `local`. It has to be one that the web server can't hand out by itself: a public one is refused. Back it up with your database. **The proof of an approved payment is kept without an end**, since it shows why somebody got a plan. It can have a name and a bank account on it, so say in your privacy policy that you keep it. Anonymizing the account removes all its proofs, approved ones too, and makes an open invoice void. That is so in single tenant too, for what is left from before. Its other invoices stay, with the name and address that are on them.

To do something when an invoice is paid, listen for `Sunrice\Saas\Billing\InvoicePaid`. It comes once for each invoice, after everything is saved, and has the user, the number, the plan and the total. If your listener fails, the plan is still theirs.

### Tools for AI agents, and links

Customers can connect an AI agent when the panel has tools. Every tool extends `CustomerTool`, and names its resource and what it does with it. `find()` and `records()` give only what the person may do that with:

```php
<?php
// app/Ai/RenameSite.php

namespace App\Ai;

use App\Customer\SiteResource;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Workspaces\EntityAbility;

#[Description('Rename a site.')]
final class RenameSite extends CustomerTool
{
    protected string $name = 'rename_site';

    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Update;
    }

    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->required(), 'name' => $schema->string()->required()];
    }

    protected function run(Request $request): Response
    {
        $site = $this->find($request->get('id'));
        $site->update($request->validate(['name' => ['required', 'string', 'max:255']]));

        return $this->json(['name' => $site->name]);
    }
}
```

Do as in the example, and nobody gets more than they may have:

- Start from `find()` or `records()`, never from `Site::query()`. That goes for the `schema()` too: everyone who has the tool reads it.
- A rule such as `unique` or `exists` looks at the whole table, so its message tells what other customers have. Keep it to the person's own, here and in forms, with `Illuminate\Validation\Rule`: `Rule::unique('sites', 'name')->where('workspace_id', $site->workspace_id)->ignore($site)`.
- A tool runs in a transaction. What it wrote to the database is undone when it only reads (`#[IsReadOnly]`), throws `ActionFailed`, or answers with `Response::error()`. Jobs, mail, cache, files and other connections are not undone. Let those wait for `DB::afterCommit()`, and start none from a tool that only reads.

A link to one record, such as a download, is for one person and a while. They sign in to use it. The panel has the route for it, and the tools:

```php
<?php
// app/Providers/CustomerPanelProvider.php

namespace App\Providers;

use App\Ai\RenameSite;
use App\Customer\SiteResource;
use App\Models\Site;
use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Panel;
use Sunrice\Saas\CustomerLink;
use Sunrice\Saas\Workspaces\EntityAbility;

final class CustomerPanelProvider extends \Sunrice\Saas\CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->brand('Acme')->resources(SiteResource::class)
            ->aiAccess()->tools(RenameSite::class)
            ->routes(function (): void {
                $backup = Route::get('sites/{record}/backup', fn (Site $record) => response()->json($record->only('name')))->name('sites.backup');
                CustomerLink::guard($backup, SiteResource::class, EntityAbility::View);
            });
    }
}
```

This makes the address of one, for a `$site` and the `$user` who gets it:

```php
use Sunrice\Saas\CustomerLink;

$address = CustomerLink::to('sites.backup', $site, $user, minutes: 30);
```

### The test

Add this test, with `<env name="SUNRICE_MULTI_TENANT" value="true"/>` in `phpunit.xml`. It asks every route, tool and link of the panel as everybody, and fails for one without a case:

```php
<?php
// tests/Feature/WorkspacesTest.php

namespace Tests\Feature;

use App\Models\Site;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Saas\Testing\Isolation;
use Sunrice\Saas\Workspaces\Workspace;
use Tests\TestCase;

class WorkspacesTest extends TestCase
{
    use RefreshDatabase;

    public function test_nobody_reaches_another_workspace(): void
    {
        Isolation::make()
            ->entity('sites', fn (Workspace $workspace, string $name) => DB::transaction(
                fn () => Site::query()->create(['name' => $name, 'workspace_id' => $workspace->id]),
            ))
            ->panel(input: ['sites' => fn () => ['name' => Str::random()]])
            ->assertIsolated();
    }
}
```

`input` has valid values for a new one, and for the forms of your own actions. What the test cannot run makes it fail, with the name to put in `covered` once it has a test of its own.

A tool gets an `id`, a `workspace_id` and the values for a new one. If it takes anything else, give all of it, with the id you get for each record it names. The test also tries the id of another workspace there. For a tool `copy_site` that also takes `from` and `title`:

```php
->panel(input: [
    'sites' => fn () => ['name' => Str::random()],
    'tools.copy_site' => fn (int|string $id) => ['id' => $id, 'from' => $id, 'title' => Str::random()],
])
```

`Isolation::panel()` says in its docblock what it cannot see. The plan, the limits, the invoices, the billing details and the proofs of payment of a workspace's owner are theirs alone, and the test looks for them in every answer to others. A feature that is on or off stays invisible to it: there is nothing in a yes or no to search for.

## In your own code

- A page outside the panel starts from `Site::accessibleTo($user)`, never from the model alone.
- Ask `$site->isActive()`, or `Site::active()` for a list, before you serve something. An entity over the limit stays, and is not in use.
- Create, restore and move an entity in `DB::transaction(fn () => …, 3)`, made or loaded inside it. `Sunrice\Saas\Limits\LimitReached` says that there is no room.
- Mail, jobs and uploads in a hook wait for `DB::afterCommit()`, because a save can be tried again.
- `Saas::for($owner)->allows('custom_domain')` answers for a feature you declared with `Saas::feature('custom_domain', 'Custom domain')`.
- So much of something each month is an amount. Declare it with the count of what an owner used since the month began. It is then in plans, in Settings → Access, on the page of a customer and under Usage:

  ```php
  Saas::amount('exports', 'Exports', used: fn (int $owner, CarbonImmutable $since) => Export::query()
      ->where('owner_id', $owner)->where('created_at', '>=', $since)->count());
  ```

  Nobody has any until you put it in a plan or in Settings → Access. **Refusing what is too much is yours**: ask `Saas::for($owner)->remaining('exports')`, null for unlimited. Write the owner down with each use, so that it stays theirs after a transfer. The count runs on every page that shows it, so give it an index.
- `Saas::isCustomer($user)` says whether somebody may be a customer now: verified, not locked, multi-tenant. A job or a mail can ask it. It says nothing about a workspace; `$workspace->roleOf($user)` does.
- `Saas::only($workspace, null, fn () => …)` runs something as if there were no other workspace, and `Saas::only($workspace, ['sites' => [12, 15]], fn () => …)` with nothing but those sites. It gives no right, only takes away, and ends with the closure. With things chosen nothing can be added. It holds for `accessibleTo()`, `allows()`, customer resources and tools, and wherever an entity is created, restored or moved. **It can't hold a query that starts from the model or `DB::table()`, or a job that runs later:** give a job the ids of what you found. SPEC 8.10 has the whole list.
- `Saas::for($owner)->planName()` is the name of the plan they have, or null. Show it to them and to staff only.
- Files that customers send: extend `Sunrice\Saas\Support\PrivateFiles`. It draws pictures again, keeps a PDF for a download only, refuses a public disk, and sends a file so that a browser runs nothing of it. **Who may see a file, you check yourself before you send it.**
- Mails about a workspace: extend `Sunrice\Saas\Mail\CustomerMail`. It goes out after the commit, encrypted in the queue, and asks `isTrue()` again when it is sent. It is in the language that who gets it chose in their panel, so make every text in `toMail()` and none in the constructor. It is signed with the name of the customer panel; answer true in `isForStaff()` for a mail to the people who sell, and it has that of theirs.
- Listen to `Sunrice\Saas\Limits\ActivationChanged` to do something when a workspace or entity goes into use, or out of it.
