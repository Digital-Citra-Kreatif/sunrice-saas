<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\BillingSettings;

/** Settings → Billing, and the invoices staff see. */
beforeEach(function () {
    $this->travelTo('2027-01-10 09:00');
    $this->actingAs($this->rina = staff('Rina', 'saas.settings.billing', 'saas.settings.plans', 'saas.invoices.view'));
    $this->save = fn (array $instead) => $this->put('/admin/settings/billing', billingForm($instead));
    $this->seller = ['sellerName' => 'PT Contoh Jaya', 'sellerAddress' => 'Jalan Melati 5', 'sellerTaxNumber' => '01.234', 'sellerEmail' => 'billing@example.com'];
    $this->bank = ['bankTransfer' => true, 'bankName' => 'Bank Contoh', 'bankNumber' => '000-111-222', 'bankHolder' => 'PT Contoh Jaya'];
});

it('is off, without tax, and numbers as agreed until staff change it', function () {
    $this->get('/admin/settings/billing')->assertInertia(fn (Page $page) => $page->component('Saas/Billing')
        ->where('values', ['billing' => false, 'daysToPay' => 7, 'proofEmail' => '', 'sellerName' => '', 'sellerAddress' => '', 'sellerTaxNumber' => '', 'sellerEmail' => '', 'bankTransfer' => false, 'bankName' => '', 'bankNumber' => '', 'bankHolder' => '', 'bankInstructions' => '', 'midtrans' => false, 'taxRate' => '0', 'taxIncluded' => false, 'numberFormat' => 'INV/{year}/{number}', 'numberDigits' => 4, 'numberYearly' => true])
        ->where('midtrans', ['hasKey' => false, 'sandbox' => true, 'problem' => 'There is no server key.'])->where('open', 0)->where('plans', true)->has('settingsNav')->where('version', billingForm()['version']));
});

it('saves with a reason, and writes down what it was', function () {
    ($this->save)([...$this->seller, ...$this->bank, 'billing' => true, 'taxRate' => '11.5', 'taxIncluded' => true, 'numberFormat' => 'F{year}-{number}', 'numberDigits' => 5])->assertSessionHasNoErrors()->assertSessionHas('success');

    expect((new BillingSettings)->toArray())->toMatchArray([...$this->seller, ...$this->bank, 'billing' => true, 'taxRate' => 1150, 'taxIncluded' => true, 'numberFormat' => 'F{year}-{number}', 'numberDigits' => 5, 'numberYearly' => true])
        ->and(BillingSettings::isOn())->toBeTrue()->and(DB::table('saas_sequences')->sole()->value)->toEqual(0); // The counter is there before the first invoice.
    $line = Activity::query()->latest('id')->first();
    expect($line->note())->toBe('As agreed')->and($line->subject_id)->toBe('billing')->and($line->properties['values'])->toEqual([
        'billing' => ['from' => 'off', 'to' => 'on'], 'seller' => ['from' => 'none', 'to' => 'PT Contoh Jaya'], 'address' => ['from' => 'none', 'to' => 'Jalan Melati 5'],
        'tax number' => ['from' => 'none', 'to' => '01.234'], 'email address' => ['from' => 'none', 'to' => 'billing@example.com'],
        'bank transfer' => ['from' => 'off', 'to' => 'on'], 'bank' => ['from' => 'none', 'to' => 'Bank Contoh'], 'account number' => ['from' => 'none', 'to' => '000-111-222'], 'account holder' => ['from' => 'none', 'to' => 'PT Contoh Jaya'], 'tax' => ['from' => '0%, added', 'to' => '11.5%, included'],
        'invoice number' => ['from' => 'INV/{year}/{number}, 4 digits, again from 1 each year', 'to' => 'F{year}-{number}, 5 digits, again from 1 each year'],
    ]);
});

it('refuses what is wrong, and then changes nothing', function (array $instead, string $field) {
    $before = (new BillingSettings)->toArray();
    ($this->save)([...$this->seller, ...$this->bank, 'billing' => true, ...$instead])->assertSessionHasErrors($field);
    expect((new BillingSettings)->toArray())->toBe($before)->and(Activity::query()->where('subject_id', 'billing')->exists())->toBeFalse();
})->with([
    'no name' => [['sellerName' => ''], 'sellerName'], 'only spaces' => [['sellerAddress' => "  \n "], 'sellerAddress'], 'no tax number, with a tax' => [['sellerTaxNumber' => null, 'taxRate' => '0.5'], 'sellerTaxNumber'],
    'nobody to write to' => [['proofEmail' => 'nobody'], 'proofEmail'], 'no day to pay' => [['daysToPay' => 0], 'daysToPay'], 'too many days to pay' => [['daysToPay' => 61], 'daysToPay'],
    'no address of mail' => [['sellerEmail' => 'nobody'], 'sellerEmail'], 'no reason' => [['reason' => ''], 'reason'],
    'no bank' => [['bankName' => ' '], 'bankName'], 'no account' => [['bankNumber' => ''], 'bankNumber'], 'nobody\'s account' => [['bankHolder' => null], 'bankHolder'], 'Midtrans without a key' => [['midtrans' => true], 'midtrans'], 'no way to pay' => [['bankTransfer' => false], 'bankTransfer'], 'what was changed meanwhile' => [['version' => 'x'], 'version'],
    'less than no tax' => [['taxRate' => '-1'], 'taxRate'], 'too much tax' => [['taxRate' => '100.01'], 'taxRate'], 'three decimals' => [['taxRate' => '1.125'], 'taxRate'], 'tax in letters' => [['taxRate' => '1e1'], 'taxRate'],
    'a number format that repeats' => [['numberFormat' => 'INV/{number}'], 'numberFormat'], 'no digits' => [['numberDigits' => 0], 'numberDigits'], 'a text for a switch' => [['numberYearly' => 'yes'], 'numberYearly'],
]);

it('needs no tax number from who asks no tax', function () {
    ($this->save)([...$this->seller, ...$this->bank, 'billing' => true, 'sellerTaxNumber' => '', 'taxRate' => '0'])->assertSessionHasNoErrors();
    expect(BillingSettings::isOn())->toBeTrue();
    ($this->save)(['taxRate' => '11'])->assertSessionHasErrors(['sellerTaxNumber' => 'An invoice with tax needs this.']);
});

it('takes the seller away only with billing off', function () {
    billing();
    ($this->save)(['sellerName' => ''])->assertSessionHasErrors('sellerName');
    ($this->save)(['sellerName' => '', 'billing' => false])->assertSessionHasNoErrors();
});

it('needs plans, and plans stay on while it is on', function () {
    rules(['plans' => false]);
    ($this->save)([...$this->seller, ...$this->bank, 'billing' => true])->assertSessionHasErrors('billing');
    rules(['plans' => true]);
    billing();
    $this->put('/admin/settings/plans', rulesForm(['plans' => false]))->assertSessionHasErrors('plans');
    billing(['billing' => false]);
    $this->put('/admin/settings/plans', rulesForm(['plans' => false]))->assertSessionHasNoErrors();
});

it('says the next number while staff type, or what is wrong with the format', function () {
    billing();
    invoice(user('Ana'));
    $ask = fn (array $form) => $this->postJson('/admin/saas/billing/number', ['numberFormat' => 'INV/{year}/{number}', 'numberDigits' => 4, 'numberYearly' => true, ...$form])->assertOk()->json();

    expect($ask([]))->toBe(['next' => 'INV/2027/0002'])
        ->and($ask(['numberFormat' => '{month}{year}-{number}', 'numberDigits' => 2]))->toBe(['next' => '012027-02'])
        ->and($ask(['numberFormat' => 'INV/{number}']))->toHaveKey('problem')->not->toHaveKey('next')
        ->and($ask(['numberFormat' => ['x']]))->toHaveKey('problem');
    $this->actingAs(staff('Sue', 'saas.settings.plans'))->postJson('/admin/saas/billing/number', [])->assertForbidden();
});

it('lists every invoice for who may see them, and finds one by its number or its customer', function () {
    billing();
    [$ana, $ben] = [invoice(user('Ana'), customer: ['name' => 'CV Roti']), invoice(user('Ben'), 250_000)];
    $rows = fn (string $query = ''): array => array_column($this->get("/admin/saas/invoices{$query}")->assertOk()->viewData('page')['props']['invoices']['rows'], 'number');

    expect($rows())->toBe([$ben->number, $ana->number])->and($rows('?search=ana%40'))->toBe([$ana->number])->and($rows('?search=2027/0002'))->toBe([$ben->number])->and($rows('?search=cv+ROTI'))->toBe([$ana->number])
        ->and($rows('?search=%25'))->toBe([])->and($rows('?status=paid'))->toBe([])->and($rows('?status=open'))->toHaveCount(2);
    $this->get('/admin/saas/invoices')->assertInertia(fn (Page $page) => $page->where('invoices.rows.1', [
        'id' => $ana->id, 'number' => $ana->number, 'status' => 'open', 'state' => 'open', 'plan' => 'Studio', 'interval' => 'month', 'total' => 100_000, 'currency' => 'IDR', 'issued' => '2027-01-10', 'due' => '2027-01-17',
        'customer' => ['id' => $ana->user_id, 'name' => 'Ana', 'on' => 'CV Roti'],
    ])->where('invoices.rows.0.customer', ['id' => $ben->user_id, 'name' => 'Ben', 'on' => null])->where('may.customers', false));
    $this->get("/admin/saas/invoices/{$ana->id}/print")->assertOk()->assertSee('CV Roti');
    $this->get('/admin/saas/invoices/999/print')->assertNotFound();
});

it('shows staff without the permission no invoice', function () {
    billing();
    $invoice = invoice(user('Ana'));
    $this->actingAs(staff('Sue', 'saas.customers.view', 'saas.settings.billing', 'saas.workspaces.view'));
    $this->get('/admin/saas/invoices')->assertForbidden();
    $this->get("/admin/saas/invoices/{$invoice->id}/print")->assertForbidden();
    $this->get('/admin/saas/invoices/999/print')->assertForbidden();
});
