<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\Tax;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\AccessForm;
use Sunrice\Saas\Tests\Concurrency\ConcurrencyTestCase;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;
use Sunrice\Saas\Tests\Midtrans\MidtransTestCase;
use Sunrice\Saas\Tests\MultiTenantTestCase;
use Sunrice\Saas\Tests\TestCase;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

require_once __DIR__.'/WithoutImagick.php';

pest()->extend(TestCase::class)->in('Feature');
// Who may do what, whatever the limits: tests/Limits is about those.
pest()->extend(MultiTenantTestCase::class)->beforeEach(fn () => settings(['freeLimits' => ['workspaces' => null, 'sites' => null]]))->in('Workspaces');
pest()->extend(MultiTenantTestCase::class)->in('Limits');
// They are off until staff turn them on.
pest()->extend(MultiTenantTestCase::class)->beforeEach(fn () => rules(['plans' => true]))->in('Plans', 'Staff');
pest()->extend(MultiTenantTestCase::class)->beforeEach(function () {
    rules(['plans' => true]);
    billing();
})->in('Billing');
pest()->extend(MultiTenantTestCase::class)->in('Customer');
pest()->extend(MidtransTestCase::class)->beforeEach(function () {
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    billing(['midtrans' => true]);
    $this->midtrans = new FakeMidtrans;
    $this->travelTo('2027-01-10 09:00');
})->in('Midtrans');
pest()->extend(ConcurrencyTestCase::class)->beforeEach(fn () => app()->instance(PlanSettings::class, (new PlanSettings)->fill(['plans' => true])))->in('Concurrency'); // Not saved: that would stay.

/** Someone with a verified address, and "secret-pass": ana@example.com for "Ana". */
function user(string $name, array $attributes = []): User
{
    static $password = null; // Made once: that is slow on purpose.

    return User::query()->create(['name' => $name, 'email' => Str::slug($name).'@example.com', 'password' => $password ??= Hash::make('secret-pass'), 'email_verified_at' => now(), ...$attributes]);
}

function workspaces(): Workspaces
{
    return app(Workspaces::class);
}

/** Lets someone in the way they get in: invited by the owner, and accepted. Gives the id of their row. Without the mail, which takes longer than all of a small test. */
function admit(User $user, Workspace $workspace, Role $role = Role::Member): int
{
    $notifications = Notification::getFacadeRoot();
    Notification::fake();
    $invitation = workspaces()->invite($workspace->owner, $workspace, $user->email, $role);
    workspaces()->accept($user, $invitation->plainToken);
    Notification::swap($notifications);

    return $invitation->id;
}

/** Hands a workspace over the way it is done: offered to a member, by the id of their row, and taken over by them. */
function transfer(User $owner, Workspace $workspace, int $row): void
{
    workspaces()->offer($owner, $workspace, $row);
    workspaces()->takeOver(User::query()->findOrFail(Member::query()->findOrFail($row)->user_id), $workspace);
}

function site(string $name, Workspace $workspace): Site
{
    return Site::query()->create(['name' => $name, 'workspace_id' => $workspace->id]);
}

/** What staff decide for everyone. */
function settings(array $values): void
{
    app(AccessSettings::class)->fill($values)->save();
}

/** What staff decide about plans for everyone. */
function rules(array $values): void
{
    (new PlanSettings)->fill($values)->save();
}

/** What staff decide about invoices for everyone: billing on, with a seller, unless it says otherwise. */
function billing(array $values = []): void
{
    billed($values)->save();
}

/** The same for a race: not saved, since that would stay. */
function raceBilling(array $values = []): void
{
    app()->instance(BillingSettings::class, billed($values));
}

function billed(array $values): BillingSettings
{
    return (new BillingSettings)->fill(['billing' => true, 'sellerName' => 'PT Contoh Jaya', 'sellerAddress' => "Jalan Melati 5\nJakarta 10110", 'sellerTaxNumber' => '01.234.567.8-901.000', 'sellerEmail' => 'billing@example.com',
        'bankTransfer' => true, 'bankName' => 'Bank Contoh', 'bankNumber' => '000-111-222', 'bankHolder' => 'PT Contoh Jaya', ...$values]);
}

/** An invoice for a month of a plan with this price. */
function invoice(User $user, int $price = 100_000, array $customer = []): Invoice
{
    return Invoices::issue($user->id, product(['sites' => 5], ['monthly_price' => $price])->id, Interval::Month, $customer);
}

/** A picture as a phone sends it, with what somebody could hide in one. */
function picture(string $name = 'proof.jpg', int $width = 60): UploadedFile
{
    ob_start();
    imagejpeg(imagecreatetruecolor($width, 80));

    return UploadedFile::fake()->createWithContent($name, ob_get_clean().'<?php secret');
}

/** An invoice that waits for its payment, and with a file one that somebody has to look at. */
function payment(User $user, int $price = 100_000, ?UploadedFile $proof = null): Payment
{
    $payment = Transfers::begin($invoice = invoice($user, $price));
    $proof === null || Transfers::submit($invoice, $proof);

    return $payment->refresh();
}

/** What staff decide for one person. */
function override(User $user, string $key, mixed $value, ?DateTimeInterface $until = null): void
{
    DB::table('saas_overrides')->updateOrInsert(['user_id' => $user->id, 'key' => $key], ['value' => $value, 'expires_at' => $until, 'reason' => 'A test']);
}

/** A plan to sell, with these limits and features by key. */
function product(array $includes = [], array $attributes = []): Product
{
    return Product::query()->forceCreate(['name' => 'Studio', 'includes' => $includes, ...$attributes]);
}

/** Gives somebody a plan with these limits and features, from now. */
function plan(User $user, array $includes, SubscriptionStatus $status = SubscriptionStatus::Active): Subscription
{
    $plan = Subscriptions::start($user->id, product($includes), Interval::Month);
    $plan->forceFill(['status' => $status])->save();

    return $plan;
}

/** Someone who can open the panel, with these permissions and no others. */
function staff(string $name, string ...$permissions): User
{
    foreach (['sunrice.access', ...$permissions] as $permission) {
        Permission::findOrCreate($permission);
    }

    return user($name)->givePermissionTo('sunrice.access', ...$permissions);
}

/** The notice staff see on their dashboard, or null. */
function notice(User $staff): ?string
{
    return test()->actingAs($staff)->get('/admin')->assertOk()->original->getData()['page']['props']['notices'][0]['text'] ?? null;
}

/** Settings → Access as the page would send it, with these answers instead. */
function accessForm(array $instead = []): array
{
    return array_replace_recursive([
        'version' => AccessForm::version(new AccessSettings),
        'limits' => ['workspaces' => ['to' => 'number', 'value' => 3], 'sites' => ['to' => 'number', 'value' => 3]],
        'open' => ['sites' => true],
        'features' => ['custom_domain' => 'own'],
        'customers' => ['create' => true, 'invite' => true, 'transfer' => true],
        'reason' => 'New prices',
    ], $instead);
}

/** Settings → Plan rules as the page would send it, with these answers instead. */
function rulesForm(array $instead = []): array
{
    $now = new PlanSettings;

    return ['version' => AccessForm::version($now), 'plans' => $now->plans, 'trials' => $now->trials, 'graceDays' => $now->graceDays, 'renewalDays' => $now->renewalDays, 'reminderDays' => $now->reminderDays, 'reason' => 'As agreed', ...$instead];
}

/** Settings → Billing as the page would send it, with these answers instead. */
function billingForm(array $instead = []): array
{
    $now = new BillingSettings;

    return ['version' => AccessForm::version($now), ...$now->toArray(), 'taxRate' => Tax::percent($now->taxRate), 'reason' => 'As agreed', ...$instead];
}

/** A plan as its page would send it, with these answers instead. */
function productForm(array $instead = []): array
{
    return array_replace_recursive([
        'version' => '', 'name' => 'Studio', 'description' => 'For a team', 'monthly' => 100_000, 'yearly' => null, 'trial' => 0, 'active' => true,
        'includes' => ['workspaces' => ['to' => 'default'], 'sites' => ['to' => 'number', 'value' => 9], 'custom_domain' => ['to' => 'on']],
    ], $instead);
}

/** A row as a bulk import leaves it: past the model. */
function orphan(string $name): Site
{
    return Site::query()->findOrFail(DB::table('sites')->insertGetId(['name' => $name]));
}

/** Not in use for this reason (null: in use), as if it had always been so. */
function inactive(Model $model, ?string $reason): void
{
    $model->newQueryWithoutScopes()->whereKey($model->getKey())->toBase()->update(['inactive_reason' => $reason]);
    $model->refresh();
}
