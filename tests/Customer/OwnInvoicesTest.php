<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\Workspaces\Role;

final class PanelWithInvoicesElsewhere extends CustomerPanelProvider
{
    protected ?string $invoicesPage = 'account/bills';

    protected function configure(Panel $panel): void
    {
        $panel->path('app');
    }
}
final class PanelWithoutInvoices extends CustomerPanelProvider
{
    protected ?string $invoicesPage = null;

    protected function configure(Panel $panel): void
    {
        $panel->path('app');
    }
}

/** The invoices of who is signed in: a list, and one to print. */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->travelTo(CarbonImmutable::parse('2027-05-10 00:30', 'Asia/Jakarta')); // the 9th in UTC
    rules(['plans' => true]);
    billing(['taxRate' => 1100]);
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
    $this->menu = fn (): array => array_column(array_merge(...array_column($this->get('/app')->viewData('page')['props']['navigation'], 'items')), 'label');
});

it('lists their own, the newest first', function () {
    [$first, $second] = [invoice($this->olga, 50_000), invoice($this->olga)];
    invoice(user('Ben'));
    ($this->as)($this->olga)->get('/app/invoices')->assertInertia(fn (Page $page) => $page->component('Saas/MyInvoices/Index')->has('invoices.rows', 2)
        ->where('invoices.rows.0', ['id' => $second->id, 'number' => 'INV/2027/0002', 'status' => 'open', 'plan' => 'Studio', 'interval' => 'month', 'total' => 111_000, 'currency' => 'IDR', 'issued' => '2027-05-10', 'due' => '2027-05-17'])
        ->where('invoices.rows.1.status', 'void')->where('invoices.rows.1.id', $first->id)->where('url', url('/app/invoices')));
});

it('is a page of its own to print, in the language of who reads it', function (string $locale, array $says) {
    $invoice = invoice($this->olga, 99_999, ['name' => 'CV Roti', 'address' => "Jalan Roti 1\nBandung", 'tax_number' => '02.222']);
    config(['sunrice-admin.locale' => $locale]);

    $page = ($this->as)($this->olga)->get("/app/invoices/{$invoice->id}/print")->assertOk()->assertHeader('X-Frame-Options', 'DENY');
    expect($page->headers->get('Cache-Control'))->toContain('no-store')->toContain('private');
    foreach (['INV/2027/0001', 'PT Contoh Jaya', '01.234.567.8-901.000', 'CV Roti', '02.222', ...$says] as $said) {
        $page->assertSee($said);
    }
    // The policy of the panel lets nothing run that hasn't the nonce of this page.
    preg_match("/'nonce-([^']+)'/", (string) $page->headers->get('Content-Security-Policy'), $nonce);
    expect(substr_count($page->getContent(), 'nonce="'.($nonce[1] ?? 'none').'"'))->toBe(2);
})->with([
    'English' => ['en', ['To be paid', '10 May 2027', '17 May 2027', 'Studio, for a month', 'Tax 11%', "IDR\u{A0}99,999", "IDR\u{A0}110,999"]],
    'Indonesian' => ['id', ['Belum dibayar', '10 Mei 2027', '17 Mei 2027', 'Studio, untuk satu bulan', 'Pajak 11%', "Rp\u{A0}99.999", "Rp\u{A0}110.999"]],
]);

it('shows what is in the copies, as text', function () {
    $evil = '<script>alert(1)</script>"\'&';
    billing(['sellerName' => $evil, 'sellerAddress' => $evil, 'sellerTaxNumber' => $evil]);
    $invoice = invoice($this->olga, 1000, ['name' => $evil, 'address' => $evil, 'tax_number' => $evil]);
    ($this->as)($this->olga)->get("/app/invoices/{$invoice->id}/print")->assertOk()->assertDontSee('<script>alert', false)->assertSee($evil);
});

it('says what is in the price, when it was paid, and for which period', function () {
    billing(['taxRate' => 1100, 'taxIncluded' => true]);
    $invoice = invoice($this->olga);
    $invoice->forceFill(['status' => InvoiceStatus::Paid, 'paid_at' => now()->addDay(), 'period_start' => now(), 'period_end' => now()->addMonth()])->save();
    ($this->as)($this->olga)->get("/app/invoices/{$invoice->id}/print")->assertSee('Tax 11%, in the price')->assertSee("IDR\u{A0}9,910")->assertSee('11 May 2027')->assertSee('10 May 2027 – 10 June 2027')->assertDontSee('To be paid');
});

it('has no line about tax without tax', function () {
    billing(['taxRate' => 0]);
    ($this->as)($this->olga)->get('/app/invoices/'.invoice($this->olga)->id.'/print')->assertOk()->assertDontSee('Without tax')->assertDontSee('Tax 0');
});

it('is not there for anybody else, whatever they try', function () {
    $invoice = invoice($this->olga);
    [$mia, $adam] = [user('Mia'), user('Adam')];
    admit($mia, $this->bakery);
    admit($adam, $this->bakery, Role::Admin);
    invoice($adam);
    foreach ([$mia, $adam, user('Stranger')] as $person) {
        $missing = ($this->as)($person)->getJson('/app/invoices/999999/print')->assertNotFound()->json('message');
        expect(($this->as)($person)->getJson("/app/invoices/{$invoice->id}/print")->assertNotFound()->json('message'))->toBe(str_replace('999999', (string) $invoice->id, $missing));
        foreach (["/app/invoices/{$invoice->number}/print", '/app/invoices/'.urlencode($invoice->number).'/print', "/app/invoices/0{$invoice->id}x/print", "/app/invoices/{$invoice->id}"] as $try) {
            ($this->as)($person)->get($try)->assertNotFound()->assertDontSee('PT Contoh');
        }
        ($this->as)($person)->get("/app/invoices?user_id={$this->olga->id}")->assertOk()->assertDontSee($invoice->number);
    }
});

it('sends away who may not come in at all', function () {
    $url = '/app/invoices/'.invoice($this->olga)->id.'/print';
    $this->get($url)->assertRedirect();
    $this->olga->forceFill(['email_verified_at' => null])->save();
    ($this->as)($this->olga)->get($url)->assertRedirect();
    $this->olga->forceFill(['email_verified_at' => now()])->save();
    app(AccountGuard::class)->lock($this->olga);
    ($this->as)($this->olga)->get($url)->assertRedirect();
});

it('stays for who has one when billing is turned off, and is nowhere for who has none', function () {
    $invoice = invoice($this->olga);
    $ben = user('Ben');
    ($this->as)($ben)->get('/app/invoices')->assertOk();
    foreach ([fn () => billing(['billing' => false]), fn () => rules(['plans' => false])] as $off) {
        billing();
        $off();
        ($this->as)($this->olga)->get('/app/invoices')->assertOk()->assertSee('INV');
        ($this->as)($this->olga)->get("/app/invoices/{$invoice->id}/print")->assertOk();
        expect(($this->menu)())->toContain('Invoices');
        ($this->as)($ben)->get('/app/invoices')->assertNotFound();
        expect(($this->menu)())->not->toContain('Invoices');
    }
});

it('is where the app wants it, or nowhere', function () {
    $invoice = invoice($this->olga);
    $this->customerPanel = PanelWithInvoicesElsewhere::class;
    $this->deploy(multiTenant: true);
    ($this->as)($this->olga)->get('/app/account/bills')->assertInertia(fn (Page $page) => $page->where('url', url('/app/account/bills')));
    $this->get("/app/account/bills/{$invoice->id}/print")->assertOk();
    $this->get('/app/invoices')->assertNotFound();

    $this->customerPanel = PanelWithoutInvoices::class;
    $this->deploy(multiTenant: true);
    ($this->as)($this->olga)->get('/app/invoices')->assertNotFound();
    expect(($this->menu)())->not->toContain('Invoices')->toContain('Plan');
});
