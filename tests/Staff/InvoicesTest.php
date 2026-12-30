<?php

declare(strict_types=1);

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceDetails;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Mail\InvoiceMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;

/** Invoices that staff make for a customer, or make void. */
beforeEach(function () {
    $this->travelTo('2027-04-01 02:00');
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    billing();
    $this->ana = user('Ana');
    $this->studio = product(['sites' => 5], ['monthly_price' => 90_000]);
    $this->large = product(['sites' => 9], ['name' => 'Large', 'monthly_price' => 200_000, 'yearly_price' => 2_000_000]);
    $this->plan = fn (): ?Subscription => Subscription::of($this->ana->id);
    $this->pay = fn (Invoice $invoice): bool => SettlePayment::run(Transfers::last($invoice)->id);
    $this->last = fn (): Invoice => Invoice::query()->latest('id')->firstOrFail();
    $this->make = fn (?Product $product = null, array $form = []): TestResponse => $this->post("/admin/saas/customers/{$this->ana->id}/invoices", [
        'product' => ($product ?? $this->studio)->id, 'interval' => 'month', 'version' => Subscription::version(($this->plan)()), 'reason' => 'By phone', ...$form,
    ]);
    $this->actingAs($this->rina = staff('Rina', 'saas.customers.view', 'saas.invoices.view', 'saas.invoices.create', 'saas.invoices.void'));
});

it('makes one that starts a plan once it is paid, with a mail to the customer', function () {
    $first = invoice($this->ana, 1_000, ['name' => 'CV Ana', 'address' => 'Jalan Mawar 1', 'tax_number' => '09.1']);
    ($this->make)($this->large, ['interval' => 'year', 'price' => 1, 'total' => 1, 'user_id' => $this->rina->id])->assertSessionHasNoErrors()->assertSessionHas('success');
    $invoice = ($this->last)();
    expect($invoice)->user_id->toBe($this->ana->id)->total->toBe(2_000_000)->renews->toBeFalse()->status->toBe(InvoiceStatus::Open)
        ->and($invoice->customer)->toEqual(['name' => 'CV Ana', 'address' => 'Jalan Mawar 1', 'tax_number' => '09.1', 'email' => 'ana@example.com'])
        ->and($first->refresh()->status)->toBe(InvoiceStatus::Void)->and(($this->plan)())->toBeNull();
    $line = Activity::query()->where('subject_type', 'invoice')->sole();
    expect([$line->user_name, $line->note(), $line->subject_id, $line->properties['values']['total']])->toEqual(['Rina', 'By phone', (string) $invoice->id, ['from' => 'none', 'to' => 'IDR 2000000']]);
    Notification::assertSentToTimes($this->ana, InvoiceMail::class, 1);
    Notification::assertCount(1);
    expect(($this->pay)($invoice))->toBeTrue()->and(($this->plan)()->product_id)->toBe($this->large->id);
});

it('makes it out to the invoice details of the customer', function () {
    $first = invoice($this->ana, 1_000, ['name' => 'CV Ana', 'address' => 'Jalan Mawar 1', 'tax_number' => '09.1']);
    InvoiceDetails::save($this->ana->id, ['name' => 'PT Ana', 'address' => 'Jalan Melati 2', 'tax_number' => '']);
    ($this->make)($this->large)->assertSessionHasNoErrors();
    expect(($this->last)()->customer)->toEqual(['name' => 'PT Ana', 'address' => 'Jalan Melati 2', 'tax_number' => '', 'email' => 'ana@example.com'])
        ->and($first->refresh()->customer['name'])->toBe('CV Ana');
});

it('says in the mail what it is for, and nothing of an end', function (string $locale, string $says, string $next) {
    app()->setLocale($locale);
    config(['sunrice-admin.locale' => $locale]);
    ($this->make)();
    $mail = Notification::sent($this->ana, InvoiceMail::class)->sole();
    expect(html_entity_decode((string) $mail->toMail()->render()))->toContain($says, 'INV/2027/0001', Paper::money(90_000, 'IDR'), 'Studio', '/app/invoices/'.($this->last)()->id)->not->toContain('By phone')
        ->and($mail->shouldSend($this->ana))->toBeTrue();
    ($this->pay)(($this->last)());
    expect($mail->shouldSend($this->ana))->toBeFalse();
    Notification::fake();
    ($this->make)()->assertSessionHasNoErrors();
    expect(html_entity_decode((string) Notification::sent($this->ana, InvoiceMail::class)->sole()->toMail()->render()))->toContain($next);
})->with([['en', 'We made an invoice for you', 'It is for your next period'], ['id', 'sudah terbit. Jatuh tempo', 'untuk periode berikutnya']]);

it('is the next period when it is of what they have, and an upgrade when it is of something else', function () {
    ($this->make)();
    ($this->pay)(($this->last)());
    ($this->make)()->assertSessionHasNoErrors();
    expect(($this->last)())->renews->toBeTrue()->credit->toBe(0);
    ($this->pay)(($this->last)());
    expect(($this->plan)()->next_invoice_id)->toBe(($this->last)()->id)->and(Calendar::day(($this->plan)()->ends_at))->toBe('2027-05-01');
    ($this->make)()->assertSessionHasErrors('product'); // It is paid.

    // Both periods come off.
    ($this->make)($this->large)->assertSessionHasNoErrors();
    expect(($this->last)())->renews->toBeFalse()->credit->toBe(180_000)->total->toBe(20_000);
});

it('refuses what can not be sold, or was seen otherwise', function (Closure $form, string $field) {
    ($this->make)(null, $form($this))->assertSessionHasErrors($field);
    expect(Invoice::query()->count())->toBe(0);
    Notification::assertNothingSent();
})->with([
    'no price for a year' => [fn () => ['interval' => 'year'], 'product'],
    'no such period' => [fn () => ['interval' => 'day'], 'interval'],
    'free' => [fn () => ['product' => product([], ['monthly_price' => 0])->id], 'product'],
    'no price' => [fn () => ['product' => product([])->id], 'product'],
    'no longer sold' => [fn () => ['product' => product([], ['monthly_price' => 5, 'active' => false])->id], 'product'],
    'unknown' => [fn () => ['product' => 999], 'product'],
    'a page from before' => [fn () => ['version' => 'x'], 'reason'],
    'billing off' => [function (): array {
        billing(['billing' => false]);

        return [];
    }, 'product'],
]);

it('shows every amount before it is made, as the invoice will say it', function (bool $included) {
    billing(['taxRate' => 11, 'taxIncluded' => $included]);
    ($this->make)();
    ($this->pay)(($this->last)());
    $this->travel(10)->days();
    $preview = fn (Product $product): TestResponse => $this->postJson("/admin/saas/customers/{$this->ana->id}/invoices/preview", ['product' => $product->id, 'interval' => 'month']);

    foreach ([$this->large, $this->studio] as $product) { // With what is left of their plan taken off, and the next period of the same.
        $made = Invoice::query()->count();
        $said = $preview($product)->assertOk()->json();
        expect(Invoice::query()->count())->toBe($made);
        ($this->make)($product)->assertSessionHasNoErrors();
        $invoice = ($this->last)();
        expect($said)->toEqual([...Paper::parts($invoice), 'total' => $invoice->total, 'currency' => 'IDR'])
            ->and($invoice->tax)->toBeGreaterThan(0)->and($invoice->credit > 0)->toBe($product->is($this->large));
    }
    $preview(product([], ['monthly_price' => 0]))->assertJsonValidationErrorFor('product');
    $this->actingAs(staff('Lea', 'saas.customers.view', 'saas.invoices.view'));
    $preview($this->large)->assertForbidden();
})->with(['tax on top' => false, 'tax in the price' => true]);

it('makes none for another total than was on the screen', function () {
    $open = invoice($this->ana, 1_000);
    $shown = fn (): array => Arr::only($this->postJson("/admin/saas/customers/{$this->ana->id}/invoices/preview", ['product' => $this->studio->id, 'interval' => 'month'])->json(), ['total', 'currency']);
    $seen = $shown();
    $this->studio->forceFill(['monthly_price' => 95_000])->save();
    foreach ([$seen, [...$shown(), 'currency' => 'USD'], ['currency' => 'IDR']] as $wrong) {
        ($this->make)(null, $wrong)->assertSessionHasErrors('total');
    }
    // As if nobody asked: the one that is still to be paid stays, and no number is gone.
    expect(Invoice::query()->sole()->id)->toBe($open->id)->and($open->refresh()->status)->toBe(InvoiceStatus::Open)
        ->and(Activity::query()->where('subject_type', 'invoice')->count())->toBe(0);
    Notification::assertNothingSent();

    ($this->make)(null, $shown())->assertSessionHasNoErrors();
    expect(($this->last)())->total->toBe(95_000)->number->toBe('INV/2027/0002');
});

it('says what to do about money that arrived, while the customer can send a proof', function () {
    $proof = fn (Invoice $invoice): bool => $this->get("/admin/saas/invoices/{$invoice->id}")->inertiaProps('proof');
    $open = payment($this->ana)->invoice;
    expect($proof($open))->toBeTrue();
    Transfers::submit($open, picture());
    expect($proof($open))->toBeFalse(); // It is under Payments.
    expect($proof(invoice(user('Ben'))))->toBeFalse(); // They can't transfer for it.
});

it('still renews what is no longer sold', function () {
    ($this->make)();
    ($this->pay)(($this->last)());
    $this->studio->forceFill(['active' => false])->save();
    ($this->make)()->assertSessionHasNoErrors();
    expect(($this->last)()->renews)->toBeTrue();
});

it('makes none while a proof waits', function () {
    $payment = payment($this->ana, proof: picture());
    ($this->make)()->assertSessionHasErrors();
    expect(Invoice::query()->sole()->id)->toBe($payment->invoice_id);
});

it('makes an open one void, and nobody pays it any more', function () {
    $payment = payment($this->ana);
    $void = fn (Invoice $invoice): TestResponse => $this->post("/admin/saas/invoices/{$invoice->id}/void", ['reason' => 'Wrong plan']);
    $this->get("/admin/saas/invoices/{$payment->invoice_id}")->assertInertia(fn (Page $page) => $page->component('Saas/Invoices/Show')->where('may.void', true)->where('payments', [])); // Nothing came of it yet.
    $void($payment->invoice)->assertSessionHasNoErrors()->assertSessionHas('success');
    expect($payment->refresh()->status)->toBe(PaymentStatus::Failed)->and($payment->invoice->refresh()->status)->toBe(InvoiceStatus::Void)->and(SettlePayment::run($payment->id))->toBeFalse();
    $void($payment->invoice)->assertSessionHasErrors('reason');
    $this->get("/admin/saas/invoices/{$payment->invoice_id}")->assertInertia(fn (Page $page) => $page->where('may.void', false)->where('invoice.voided', '2027-04-01'));
    $line = Activity::query()->where('subject_type', 'invoice')->sole();
    expect([$line->action, $line->note()])->toBe(['voided', 'Wrong plan']);
    Notification::assertNothingSent();

    ($this->make)();
    ($this->pay)($paid = ($this->last)());
    $void($paid)->assertSessionHasErrors('reason');
    expect($paid->refresh()->status)->toBe(InvoiceStatus::Paid);
    $waits = payment(user('Ben'), proof: picture());
    $void($waits->invoice)->assertSessionHasErrors('reason');
    expect($waits->refresh()->status)->toBe(PaymentStatus::Review)->and($waits->invoice->refresh()->status)->toBe(InvoiceStatus::Open);
    $this->get("/admin/saas/invoices/{$waits->invoice_id}")->assertInertia(fn (Page $page) => $page->where('may.void', false));
});

it('has a new renewal after one is void, with the price of now', function () {
    ($this->make)();
    ($this->pay)(($this->last)());
    $this->travelTo('2027-04-25 02:00');
    $this->artisan('saas:tick');
    $this->studio->forceFill(['monthly_price' => 80_000])->save();
    $this->post('/admin/saas/invoices/'.($old = ($this->last)())->id.'/void', ['reason' => 'New price']);
    $this->artisan('saas:tick');
    expect($old->refresh()->status)->toBe(InvoiceStatus::Void)->and(($this->last)()->total)->toBe(80_000);
});

it('is never about themselves', function () {
    $own = invoice($this->rina);
    $this->post("/admin/saas/invoices/{$own->id}/void", ['reason' => 'x y z'])->assertSessionHasErrors('reason');
    $this->get("/admin/saas/invoices/{$own->id}")->assertInertia(fn (Page $page) => $page->where('may.void', false));
    workspaces()->create($this->rina, 'Own');
    $this->post("/admin/saas/customers/{$this->rina->id}/invoices", ['product' => $this->studio->id, 'interval' => 'month', 'version' => Subscription::version(null), 'reason' => 'For me'])->assertSessionHasErrors('reason');
    expect(Invoice::query()->sole()->status)->toBe(InvoiceStatus::Open);
});

it('shows what there is on the page of the customer, only to who may see it', function () {
    foreach (range(1, 6) as $price) {
        invoice($this->ana, $price * 1_000);
    }
    $url = "/admin/saas/customers/{$this->ana->id}";
    $this->get($url)->assertInertia(fn (Page $page) => $page->has('invoices', 5)->where('invoices.0.total', 6_000)->where('may.invoice', true)->where('products.0.prices', [90_000]));
    $lea = staff('Lea', 'saas.customers.view', 'saas.payments.view');
    $this->actingAs($lea)->get($url)->assertInertia(fn (Page $page) => $page->where('invoices', null)->where('may.invoice', false)->where('products', []));
    $this->get('/admin/saas/invoices/'.($this->last)()->id)->assertForbidden();
    billing(['billing' => false]);
    $this->actingAs($this->rina)->get($url)->assertInertia(fn (Page $page) => $page->has('invoices', 5)->where('may.invoice', false));
});

it('counts one that staff made for who has a trial as the period after it', function () {
    $this->studio->forceFill(['trial_days' => 14])->save();
    Subscriptions::trial($this->ana->id, $this->studio, Interval::Month);
    ($this->make)()->assertSessionHasNoErrors();
    ($this->pay)(($this->last)());
    expect(($this->plan)()->status->value)->toBe('trialing')->and(($this->plan)()->next_invoice_id)->toBe(($this->last)()->id)->and(Payment::query()->sole()->status)->toBe(PaymentStatus::Paid);
});

it('settles only the verified amount from the invoice page, once, with a private reason', function () {
    $payment = payment($this->ana);
    $url = "/admin/saas/invoices/{$payment->invoice_id}";
    $this->get($url)->assertInertia(fn (Page $page) => $page->where('may.paid', false));
    $this->actingAs($staff = staff('Mira', 'saas.invoices.view', 'saas.invoices.paid'));
    $this->get($url)->assertInertia(fn (Page $page) => $page->where('may.paid', true));
    $form = ['amount' => 100_000, 'currency' => 'IDR', 'reason' => 'Bank statement 123', 'user_id' => $staff->id, 'payment_id' => 9999];
    foreach ([['amount' => 1], ['amount' => 100000.5], ['currency' => 'USD']] as $wrong) {
        $this->post("{$url}/paid", $wrong + $form)->assertSessionHasErrors('amount');
    }
    expect(($this->plan)())->toBeNull();
    $this->post("{$url}/paid", $form)->assertSessionHasNoErrors()->assertSessionHas('success');
    $this->get($url)->assertInertia(fn (Page $page) => $page->where('may.paid', false)->where('invoice.status', 'paid'));
    $this->post("{$url}/paid", $form)->assertSessionHasErrors('reason');
    expect(Payment::query()->sole())->status->toBe(PaymentStatus::Paid)->reviewed_by->toBe($staff->id)
        ->and($payment->refresh()->details)->not->toHaveKey('message')
        ->and(Subscription::query()->sole())->user_id->toBe($this->ana->id)->invoice_id->toBe($payment->invoice_id)
        ->and(Activity::query()->where('subject_type', 'payment')->sole()->note())->toBe($form['reason']);
    Notification::assertCount(1);
});

it('never marks its own invoice, a void invoice or one awaiting review paid', function () {
    $this->actingAs($staff = staff('Mira', 'saas.invoices.view', 'saas.invoices.paid'));
    $void = invoice($this->ana);
    $waiting = payment($this->ana, proof: picture());
    foreach ([$void, $waiting->invoice, invoice($staff)] as $invoice) {
        $url = "/admin/saas/invoices/{$invoice->id}";
        $this->get($url)->assertInertia(fn (Page $page) => $page->where('may.paid', false));
        $this->post("{$url}/paid", ['amount' => 100_000, 'currency' => 'IDR', 'reason' => 'Bank statement'])->assertSessionHasErrors('reason');
    }
    expect(Payment::query()->sole()->status)->toBe(PaymentStatus::Review)->and(Subscription::query()->count())->toBe(0);
});
