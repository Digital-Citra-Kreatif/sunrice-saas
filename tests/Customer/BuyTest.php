<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Workspaces\Role;

final class PanelThatSellsNothing extends CustomerPanelProvider
{
    protected ?string $invoicesPage = null;

    protected function configure(Panel $panel): void
    {
        $panel->path('app');
    }
}

/** Buying a plan: an invoice, the account, a proof, and then to wait for staff. */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    ($this->at)('2027-01-10 09:00');
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    billing(['taxRate' => 1100]);
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->studio = product(['sites' => 3], ['name' => 'Studio', 'monthly_price' => 100_000, 'yearly_price' => 1_000_000, 'trial_days' => 14]);
    $this->basic = product([], ['name' => 'Basic', 'monthly_price' => 0]);
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
    $this->buy = fn (array $instead = []): TestResponse => $this->post('/app/plan/buy', ['version' => Subscription::version(Subscription::query()->firstWhere('user_id', $this->olga->id)), 'product' => $this->studio->id, 'interval' => 'month', ...$instead]);
    /** Whether Studio can be bought now, on the page and by sending it. */
    $this->sells = function (): bool {
        $options = [];
        ($this->as)($this->olga)->get('/app/plan')->assertOk()->assertInertia(function (Page $page) use (&$options): void {
            $options = collect($page->toArray()['props']['products'])->firstWhere('name', 'Studio')['options'];
        });
        $count = Invoice::query()->count();
        DB::beginTransaction();
        $sent = ($this->buy)(['replace' => Invoice::query()->where('status', InvoiceStatus::Open)->value('number')])->getSession()->get('errors') === null;
        expect(Invoice::query()->count())->toBe($count + (int) $sent);
        DB::rollBack();
        expect(in_array(['what' => 'buy', 'interval' => 'month'], $options, true))->toBe($sent);

        return $sent;
    };
    ($this->as)($this->olga);
});

it('goes from the plan to an invoice, the account and the exact amount, a proof, and the plan', function () {
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('billTo', ['name' => 'Olga', 'address' => '', 'taxNumber' => ''])->where('invoice', null)->where('products.0.prices.0', ['interval' => 'month', 'price' => 100_000, 'shorter' => 0, 'credit' => 0, 'total' => 111_000]));

    ($this->buy)(['name' => 'CV Roti', 'address' => 'Jalan Roti 1', 'taxNumber' => '02.2'])->assertRedirect('/app/invoices/'.($invoice = Invoice::query()->sole())->id);
    expect([$invoice->user_id, $invoice->total, $invoice->customer])->toEqual([$this->olga->id, 111_000, ['name' => 'CV Roti', 'email' => 'olga@example.com', 'address' => 'Jalan Roti 1', 'tax_number' => '02.2']])
        ->and(Subscription::query()->count())->toBe(0);
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('billTo.name', 'CV Roti')
        ->where('invoice', ['number' => 'INV/2027/0001', 'total' => 111_000, 'currency' => 'IDR', 'due' => '2027-01-17', 'waits' => false, 'refused' => false, 'url' => "/app/invoices/{$invoice->id}"]));

    $url = "/app/invoices/{$invoice->id}";
    $this->get($url)->assertInertia(fn (Page $page) => $page->component('Saas/MyInvoices/Show')->where('invoice.total', 111_000)->where('takesProof', true)->where('ask', 'billing@example.com')->where('list', url('/app/invoices'))
        ->where('payment', ['status' => 'pending', 'account' => ['bank' => 'Bank Contoh', 'number' => '000-111-222', 'holder' => 'PT Contoh Jaya', 'instructions' => ''], 'message' => '', 'day' => '2027-01-10', 'hasProof' => false]));
    $this->get("{$url}/proof")->assertNotFound();
    $this->post("{$url}/proof", ['proof' => picture(), 'amount' => 1, 'status' => 'paid', 'reviewed_at' => '2027-01-01'])->assertRedirect()->assertSessionHasNoErrors()->assertSessionHas('success');
    expect(Payment::query()->sole()->only(['status', 'amount', 'paid_at', 'reviewed_at']))->toBe(['status' => PaymentStatus::Review, 'amount' => 111_000, 'paid_at' => null, 'reviewed_at' => null])->and(Subscription::query()->count())->toBe(0);
    $this->get("{$url}/proof")->assertOk()->assertHeader('Content-Type', 'image/jpeg');
    $this->get($url)->assertInertia(fn (Page $page) => $page->where('takesProof', false)->where('payment.status', 'review')->where('payment.hasProof', true));
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('invoice.waits', true));
    expect(($this->sells)())->toBeFalse();

    SettlePayment::run(Payment::query()->sole()->id);
    $this->get($url)->assertInertia(fn (Page $page) => $page->where('payment.status', 'paid')->where('invoice.end', '2027-02-10'));
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('plan.name', 'Studio')->where('invoice', null));
});

it('is offered to who has nothing that was paid and still runs', function (Closure $has, string $at, bool $sells) {
    $has($this);
    ($this->at)($at);
    $this->artisan('saas:tick')->assertSuccessful();
    expect(($this->sells)())->toBe($sells);
})->with([
    'no plan' => [fn () => null, '2027-01-10 09:00', true],
    'a trial' => [fn ($test) => Subscriptions::trial($test->olga->id, $test->studio, Interval::Month), '2027-01-12 09:00', true],
    'after it' => [fn ($test) => Subscriptions::trial($test->olga->id, $test->studio, Interval::Month), '2027-01-25 00:05', true],
    'a free plan' => [fn ($test) => Subscriptions::start($test->olga->id, $test->basic, Interval::Month), '2027-01-12 09:00', true],
    'a plan with a price' => [fn ($test) => Subscriptions::start($test->olga->id, $test->studio, Interval::Month), '2027-01-12 09:00', false],
    'grace' => [fn ($test) => Subscriptions::start($test->olga->id, $test->studio, Interval::Month), '2027-02-11 00:05', true],
    'a plan without an end' => [fn ($test) => Subscriptions::start($test->olga->id, $test->basic, Interval::Month, true), '2027-01-12 09:00', false],
    'days that were paid, of a plan that is free since' => [function ($test) {
        SettlePayment::run(payment($test->olga)->id);
        Product::query()->latest('id')->first()->forceFill(['monthly_price' => 0])->save();
    }, '2027-01-12 09:00', false],
]);

it('is not there while there is no way to pay, and then says whom to ask', function (Closure $off) {
    config(['sunrice-saas.contact' => 'hello@example.com']);
    $off($this);
    expect(($this->sells)())->toBeFalse();
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('billTo', null)->where('contact', ['text' => 'hello@example.com', 'url' => 'mailto:hello@example.com']));
})->with([
    'billing off' => [fn () => billing(['billing' => false])],
    'bank transfer off' => [fn () => billing(['bankTransfer' => false])],
]);

it('is not there in an app that leaves the pages of invoices out, and a payment still settles', function () {
    $payment = payment($this->olga);
    $this->customerPanel = PanelThatSellsNothing::class;
    $this->deploy(multiTenant: true);
    expect(($this->sells)())->toBeFalse();
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('billTo', null)->where('invoice', null));
    Notification::fake();
    expect(SettlePayment::run($payment->id))->toBeTrue();
    Notification::assertSentTo($this->olga, PaymentMail::class, fn (PaymentMail $mail): bool => (string) $mail->toMail()->render() !== '');
});

it('takes every amount from the database, and only what is for sale', function (Closure $form) {
    ($this->buy)($form($this))->assertSessionHasErrors();
    expect(Invoice::query()->count() + Payment::query()->count() + Subscription::query()->count())->toBe(0);
})->with([
    'free, so nothing to pay' => [fn ($test) => ['product' => $test->basic->id]],
    'not for sale' => [fn () => ['product' => product([], ['monthly_price' => 5, 'active' => false])->id]],
    'without a price' => [fn () => ['product' => product([])->id]],
    'without a price for a year' => [fn () => ['product' => product([], ['monthly_price' => 5])->id, 'interval' => 'year']],
    'unknown' => [fn () => ['product' => 999]],
    'not a number' => [fn ($test) => ['product' => (string) $test->studio->id]],
    'no such period' => [fn () => ['interval' => 'day']],
    'a page from before' => [fn () => ['version' => 'x']],
    'a story for a name' => [fn () => ['name' => str_repeat('a', 101)]],
    'a list for an address' => [fn () => ['address' => ['x']]],
]);

it('has no eye for a price or a person in what is sent', function () {
    $ben = user('Ben');
    ($this->buy)(['price' => 1, 'total' => 1, 'amount' => 1, 'subtotal' => 1, 'currency' => 'USD', 'taxRate' => 0, 'user_id' => $ben->id, 'customer' => $ben->id, 'status' => 'paid', 'invoice_id' => 1])->assertSessionHasNoErrors();
    expect(Invoice::query()->sole()->only(['user_id', 'total', 'currency', 'status']))->toBe(['user_id' => $this->olga->id, 'total' => 111_000, 'currency' => 'IDR', 'status' => InvoiceStatus::Open]);
});

it('is the invoice of nobody else: not to see, not to pay, and not the proof', function () {
    $invoice = payment($this->olga, proof: picture())->invoice;
    $open = payment($ben = user('Ben'))->invoice;
    [$mia, $adam] = [user('Mia'), user('Adam')];
    admit($mia, $this->bakery);
    admit($adam, $this->bakery, Role::Admin);
    workspaces()->create($ben, 'Butcher');
    foreach ([$mia, $adam, $this->olga] as $person) {
        $target = $person->is($this->olga) ? $open : $invoice;
        foreach (['', '/proof', '/print'] as $page) {
            $missing = ($this->as)($person)->getJson("/app/invoices/999999{$page}")->assertNotFound()->json('message');
            expect(($this->as)($person)->getJson("/app/invoices/{$target->id}{$page}")->assertNotFound()->json('message'))->toBe(str_replace('999999', (string) $target->id, $missing));
        }
        ($this->as)($person)->post("/app/invoices/{$open->id}/proof", ['proof' => picture()])->assertNotFound();
        $this->get("/admin/saas/payments/{$invoice->id}/proof")->assertRedirect('/admin/login');
    }
    expect(Payment::query()->where('invoice_id', $open->id)->sole()->status)->toBe(PaymentStatus::Pending);
});

it('says on the form what is wrong with a file', function () {
    $url = '/app/invoices/'.payment($this->olga)->invoice_id.'/proof';
    $this->post($url)->assertSessionHasErrors(['proof' => 'Choose a file first.']);
    $this->post($url, ['proof' => UploadedFile::fake()->createWithContent('a.jpg', '<html>')])->assertSessionHasErrors(['proof' => 'Send a picture (JPG, PNG or WebP) or a PDF.']);
});

it('lets staff who use the panel as somebody else only look', function () {
    $invoice = payment($this->olga)->invoice;
    $this->artisan('migrate')->assertSuccessful();
    auth()->shouldUse('web'); // As every request begins.
    $this->actingAs(user('Sue')->assignRole('super-admin'), 'web')->post('/admin/users/'.staff('Rina')->id.'/actions/impersonate')->assertSessionHasNoErrors();
    auth('account')->setUser($this->olga);
    $this->get("/app/invoices/{$invoice->id}")->assertInertia(fn (Page $page) => $page->where('impersonating', true));
    auth()->shouldUse('web');
    $this->post("/app/invoices/{$invoice->id}/proof", ['proof' => picture()])->assertSessionHasErrors('proof');
    auth()->shouldUse('web');
    ($this->buy)()->assertSessionHasErrors('to');
    expect(Invoice::query()->count())->toBe(1)->and(Payment::query()->sole()->status)->toBe(PaymentStatus::Pending);
});

it('requires the number of the invoice being replaced even when a request omits it', function () {
    ($this->buy)()->assertSessionHasNoErrors();
    ($this->buy)(['interval' => 'year'])->assertSessionHasErrors('to');
    expect(Invoice::query()->sole()->status)->toBe(InvoiceStatus::Open);
});

it('replaces the invoice they had not paid, ten times an hour', function () {
    foreach (range(1, 10) as $i) {
        ($this->buy)(['replace' => Invoice::query()->where('status', InvoiceStatus::Open)->value('number'), 'interval' => $i % 2 === 0 ? 'month' : 'year'])->assertSessionHasNoErrors();
    }
    ($this->buy)()->assertSessionHasErrors(['to' => 'You made many changes just now. Try again in an hour.']);
    expect(Invoice::query()->count())->toBe(10)->and(Invoice::query()->where('status', InvoiceStatus::Open)->sole()->number)->toBe('INV/2027/0010')
        ->and(Payment::query()->where('status', PaymentStatus::Pending)->count())->toBe(1);
});

it('counts what they choose for later in the same ten, but always lets them cancel', function () {
    Subscriptions::start($this->olga->id, $this->studio, Interval::Month);
    $do = fn (string $what) => $this->post("/app/plan/{$what}", ['version' => Subscription::version(Subscription::of($this->olga->id))]);
    foreach (range(1, 5) as $_) {
        $do('cancel')->assertSessionHasNoErrors();
        $do('keep')->assertSessionHasNoErrors();
    }
    $do('cancel')->assertSessionHasNoErrors();
    $do('keep')->assertSessionHasErrors(['to' => 'You made many changes just now. Try again in an hour.']);
    $this->post('/app/plan/next', ['version' => Subscription::version(Subscription::of($this->olga->id)), 'product' => $this->studio->id, 'interval' => 'year'])->assertSessionHasErrors('to');
    ($this->buy)()->assertSessionHasErrors('to');
    expect(Subscription::of($this->olga->id)->cancelled_at)->not->toBeNull();
});

it('still takes the proof with billing turned off meanwhile, and the page stays', function () {
    $payment = payment($this->olga);
    billing(['billing' => false, 'bankTransfer' => false]);
    $url = "/app/invoices/{$payment->invoice_id}";
    $this->get($url)->assertInertia(fn (Page $page) => $page->where('takesProof', true)->where('payment.account.number', '000-111-222'));
    $this->post("{$url}/proof", ['proof' => picture()])->assertSessionHasNoErrors();
    SettlePayment::run($payment->id);
    $this->get($url)->assertOk();
    expect(Subscription::query()->sole()->invoice_id)->toBe($payment->invoice_id);
});
