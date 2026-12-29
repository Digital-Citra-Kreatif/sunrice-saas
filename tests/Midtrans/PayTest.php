<?php

declare(strict_types=1);

use Illuminate\Http\Client\Factory as HttpFactory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoicePaid;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransException;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Refund;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Mail\InvoiceMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;

/** Paying on the page of Midtrans, as the customer sees it. */
beforeEach(function () {
    $this->olga = user('Olga');
    $this->invoice = payment($this->olga)->invoice;
    $this->url = "/app/invoices/{$this->invoice->id}";
    $this->actingAs($this->olga, 'account');
    /** Goes to Midtrans as the button does, and gives the address. */
    $this->pay = fn (?string $url = null): ?string => $this->post(($url ?? $this->url).'/midtrans', [], ['X-Inertia' => 'true'])->headers->get('X-Inertia-Location');
    $this->rows = fn (): array => Payment::query()->where('method', 'midtrans')->orderBy('id')->get()->all();
    $this->last = fn (): Payment => array_last(($this->rows)());
    $this->props = fn (): array => $this->get($this->url)->assertOk()->original->getData()['page']['props'];
});

it('sends them to a page of Midtrans with the exact amount, and tells it whom to notify', function () {
    expect(($this->props)()['midtrans'])->toBe(['offered' => true, 'state' => null]);
    $url = ($this->pay)();
    $payment = ($this->last)();

    expect($url)->toBe('https://app.sandbox.midtrans.com/snap/v4/redirection/token-0001')->and($payment->reference)->toMatch('/\Akelas-kita-[0-9a-z]{26}\z/')
        ->and([$payment->amount, $payment->currency, $payment->status])->toBe([100_000, 'IDR', PaymentStatus::Pending]);
    [$request] = $this->midtrans->asked;
    expect($request['transaction_details'])->toBe(['order_id' => $payment->reference, 'gross_amount' => 100_000])
        ->and($request['item_details'])->toBe([['id' => (string) $this->invoice->id, 'name' => 'INV/2027/0001 Studio', 'price' => 100_000, 'quantity' => 1]])
        ->and($request['customer_details'])->toBe(['first_name' => 'Olga', 'email' => 'olga@example.com'])
        ->and($request['expiry'])->toBe(['start_time' => '2027-01-10 16:00:00 +0700', 'unit' => 'minute', 'duration' => 1440])
        ->and($request['callbacks'])->toBe(['finish' => url("{$this->url}/midtrans")])
        ->and($request->header('X-Override-Notification'))->toBe(['https://kelas.example.com/saas/midtrans']);
    expect(($this->props)()['midtrans'])->toBe(['offered' => true, 'state' => 'open']);
});

it('says nothing to the page but whether they can pay, and keeps no key', function () {
    ($this->pay)();
    $this->midtrans->down = 401;
    ($this->pay)();
    $this->midtrans->is(($this->last)()->reference, 'pending');
    $said = $this->get($this->url)->assertOk()->getContent();
    $kept = json_encode([DB::table('saas_payments')->get(), DB::table('sunrice_activity')->get(), DB::table('sunrice_settings')->get()]);
    foreach ([$said, $kept] as $text) {
        foreach (['SB-Mid', 'signature-key', 'not-a-real'] as $secret) {
            expect($text)->not->toContain($secret);
        }
    }
    expect($said)->not->toContain('token-0001')->and($said)->not->toContain(($this->last)()->reference);
});

it('gives the same page again, however often they open it', function () {
    $urls = [($this->pay)(), ($this->pay)()];
    $this->midtrans->is(($this->last)()->reference, 'pending');
    $this->travel(5)->hours();

    expect([...$urls, ($this->pay)()])->toBe(array_fill(0, 3, $urls[0]))->and(($this->rows)())->toHaveCount(1)->and($this->midtrans->asked())->toHaveCount(1);
});

it('lets the second of two tabs wait for the first', function () {
    config(['cache.default' => 'array']);
    $lock = Cache::lock("saas-midtrans:{$this->invoice->id}", 60);
    $lock->get();
    $this->midtrans->meanwhile = fn () => throw new LogicException('Asked twice at once.');
    Sleep::fake();
    $start = now();
    Sleep::whenFakingSleep(fn ($duration) => $this->travelTo(now()->add($duration)));

    expect(fn () => Midtrans::open($this->invoice, 'https://x.test'))->toThrow(MidtransException::class)->and($start->diffInSeconds(now()))->toBeGreaterThan(14);
});

it('asks first what came of a page that is over, and only then makes another', function (?string $status, bool $isPaid) {
    $old = ($this->pay)();
    $status === null || $this->midtrans->is(($this->last)()->reference, $status);
    $this->travel(23 * 60 + 55)->minutes(); // Midtrans would still take money on it.
    $new = ($this->pay)();
    [$first, $second] = [...($this->rows)(), null];

    if ($isPaid) {
        expect($new)->toBeNull()->and($second)->toBeNull()->and($first->status)->toBe(PaymentStatus::Paid)->and($this->invoice->refresh()->status)->toBe(InvoiceStatus::Paid);
    } else {
        expect($new)->not->toBe($old)->and($new)->toContain('token-')->and([$first->status, $second->status])->toBe([PaymentStatus::Failed, PaymentStatus::Pending])
            ->and($this->midtrans->closed)->toBe(['token-0001'])->and($first->check_at)->toBeNull();
    }
})->with(['never used' => [null, false], 'a virtual account that nobody paid' => ['pending', false], 'a card that was refused' => ['deny', false], 'paid, and we never heard' => ['settlement', true]]);

it('says it when Midtrans can\'t be reached, and lets them transfer', function (int $down) {
    $this->midtrans->down = $down;
    $this->post("{$this->url}/midtrans")->assertSessionHasErrors(['midtrans' => 'We can\'t reach Midtrans now, and you have paid nothing. Try again in a few minutes, or pay by bank transfer.']);
    expect(($this->props)())->takesProof->toBeTrue()->and(($this->props)()['midtrans'])->toBe(['offered' => $down !== 401, 'state' => null]); // With a key that Midtrans doesn't know nobody can pay.

    // The same attempt goes on when it is back.
    $this->midtrans->down = null;
    expect(($this->pay)())->toContain('token-')->and(($this->rows)())->toHaveCount(1);
    $this->post("{$this->url}/proof", ['proof' => picture()])->assertSessionHasNoErrors();
})->with(['no answer' => 0, 'an error' => 500, 'a wrong key' => 401, 'too many requests' => 429]);

it('takes another number at Midtrans after a refusal', function () {
    $this->midtrans->down = 400;
    $this->post("{$this->url}/midtrans")->assertSessionHasErrors('midtrans');
    $this->midtrans->down = null;
    ($this->pay)();
    expect(array_map(fn (Payment $payment): PaymentStatus => $payment->status, ($this->rows)()))->toBe([PaymentStatus::Failed, PaymentStatus::Pending]);
});

it('never says a key in what goes to the log', function (int $down) {
    $this->midtrans->down = $down;
    try {
        Midtrans::open($this->invoice, 'https://x.test');
    } catch (MidtransException $e) {
        foreach (['SB-Mid', 'not-a-real', base64_encode(FakeMidtrans::KEY.':')] as $secret) {
            expect((string) $e)->not->toContain($secret);
        }
        expect($e->getPrevious())->toBeNull();

        return;
    }
    $this->fail('Nothing was thrown.');
})->with([0, 400, 401, 500]);

it('closes the page when they send a proof, and opens none while somebody looks at that', function (?string $status, array $asked) {
    ($this->pay)();
    $status === null || $this->midtrans->is(($this->last)()->reference, $status);
    $this->post("{$this->url}/proof", ['proof' => picture()])->assertSessionHasNoErrors();

    expect(($this->last)()->status)->toBe(PaymentStatus::Failed)->and($this->midtrans->closed)->toBe(['token-0001'])->and(array_slice($this->midtrans->asked(), 1))->toBe($asked)
        ->and(($this->props)()['midtrans'])->toBe(['offered' => false, 'state' => null])->and(($this->pay)())->toBeNull()->and(($this->rows)())->toHaveCount(1);
})->with([
    'nothing chosen' => [null, ['POST /v2/ID/expire', 'POST /snap/v1/transactions/TOKEN/cancel', 'GET /v2/ID/status']],
    'a virtual account' => ['pending', ['POST /v2/ID/expire', 'POST /snap/v1/transactions/TOKEN/cancel', 'GET /v2/ID/status']],
]);

it('counts what was paid on the page a moment before the proof, and leaves the proof to staff', function () {
    ($this->pay)();
    $this->midtrans->is(($this->last)()->reference, 'settlement');
    $this->post("{$this->url}/proof", ['proof' => picture()])->assertSessionHasNoErrors();

    expect($this->invoice->refresh()->status)->toBe(InvoiceStatus::Paid)->and(($this->last)()->status)->toBe(PaymentStatus::Paid)->and(Transfers::last($this->invoice)->status)->toBe(PaymentStatus::Review);
});

it('closes the page of an invoice that is replaced, made void, or paid in another way', function (Closure $do, InvoiceStatus $is) {
    ($this->pay)();
    $do($this);
    expect($this->invoice->refresh()->status)->toBe($is)->and(($this->last)()->status)->toBe(PaymentStatus::Failed)->and(($this->last)()->check_at)->toBeNull()->and($this->midtrans->closed)->toBe(['token-0001'])
        ->and(($this->pay)())->toBeNull()->and(($this->props)()['midtrans'])->toBe(['offered' => false, 'state' => null]);
})->with([
    'replaced' => [fn ($test) => Invoices::issue($test->olga->id, $test->invoice->product_id, Interval::Month), InvoiceStatus::Void],
    'void' => [fn ($test) => DB::transaction(fn () => Invoices::void($test->invoice->refresh())), InvoiceStatus::Void],
    'of somebody whose data goes' => [fn ($test) => DB::transaction(fn () => Transfers::forget($test->olga->id)), InvoiceStatus::Void],
    'paid by transfer' => [fn ($test) => SettlePayment::run(Transfers::last($test->invoice)->id), InvoiceStatus::Paid],
]);

it('goes on when the page can\'t be closed, and tries that again', function () {
    ($this->pay)();
    $this->midtrans->down = 0;
    DB::transaction(fn () => Invoices::void($this->invoice->refresh()));
    expect($this->invoice->refresh()->status)->toBe(InvoiceStatus::Void)->and(($this->last)()->status)->toBe(PaymentStatus::Failed)->and(($this->last)()->check_at)->not->toBeNull();

    // They pay on it after all.
    $this->midtrans->down = null;
    $this->midtrans->is(($this->last)()->reference, 'settlement');
    $this->postJson('/saas/midtrans', $this->midtrans->message(($this->last)()->reference))->assertOk();
    expect(($this->last)()->status)->toBe(PaymentStatus::Review)->and(Refund::left(($this->last)()))->toBe(100_000)->and(Subscription::query()->count())->toBe(0);
});

it('hands out no page that was made for an invoice that was replaced meanwhile', function () {
    $this->midtrans->meanwhile = function (string $path): void {
        $this->midtrans->meanwhile = null;
        Invoices::issue($this->olga->id, $this->invoice->product_id, Interval::Month);
    };
    expect(fn () => Midtrans::open($this->invoice, 'https://x.test'))->toThrow(ValidationException::class, 'not possible now')
        ->and($this->midtrans->closed)->toBe(['token-0001'])->and(($this->last)()->status)->toBe(PaymentStatus::Failed)->and(($this->last)()->check_at)->toBeNull();
});

it('asks how it went when they come back, and believes nothing that the address says', function () {
    ($this->pay)();
    $reference = ($this->last)()->reference;
    $back = "{$this->url}/midtrans?order_id={$reference}&status_code=200&transaction_status=settlement";
    $this->get($back)->assertRedirect(url($this->url))->assertSessionMissing('success');
    expect(($this->last)()->status)->toBe(PaymentStatus::Pending);

    $this->midtrans->is($reference, 'pending');
    $this->get($back)->assertRedirect(url($this->url));
    expect(($this->props)()['midtrans']['state'])->toBe('chosen');

    $this->midtrans->down = 0;
    $this->get($back)->assertRedirect(url($this->url));

    $this->midtrans->down = null;
    $this->midtrans->is($reference, 'settlement');
    $this->get($back)->assertRedirect(url($this->url))->assertSessionHas('success');
    expect(($this->last)()->status)->toBe(PaymentStatus::Paid)->and(($this->props)()['midtrans'])->toBe(['offered' => false, 'state' => null])->and(($this->props)()['history'])->toHaveCount(1);
});

it('is for who has to pay it, and for nobody else', function () {
    $this->actingAs(user('Ben'), 'account')->post("{$this->url}/midtrans")->assertNotFound();
    $this->get("{$this->url}/midtrans")->assertNotFound();

    expect(Payment::query()->where('method', 'midtrans')->count())->toBe(0)->and($this->midtrans->asked)->toBe([]);
});

it('is only to look at for staff who use the panel as them', function () {
    ($this->pay)();
    $this->midtrans->is(($this->last)()->reference, 'settlement');
    $this->artisan('migrate')->assertSuccessful();
    auth()->shouldUse('web');
    $this->actingAs(user('Sue')->assignRole('super-admin'), 'web')->post('/admin/users/'.staff('Rina')->id.'/actions/impersonate')->assertSessionHasNoErrors();
    auth('account')->setUser($this->olga);
    $this->post("{$this->url}/midtrans")->assertSessionHasErrors(['midtrans' => 'You are using the panel as someone else, so you can only look.']);
    auth()->shouldUse('web');
    $this->get("{$this->url}/midtrans")->assertRedirect(url($this->url));
    expect(($this->last)()->status)->toBe(PaymentStatus::Pending)->and($this->midtrans->asked)->toHaveCount(1);
});

it('opens so many in an hour and no more', function () {
    $this->midtrans->down = 500;
    foreach (range(1, 20) as $ignored) {
        ($this->pay)();
    }
    $this->midtrans->down = null;
    $this->post("{$this->url}/midtrans")->assertSessionHasErrors(['midtrans' => 'You opened many payments just now. Try again in an hour.']);
    expect($this->midtrans->asked)->toHaveCount(20);
});

it('is not offered when staff turn it off, and who has a page keeps it', function (Closure $off) {
    ($this->pay)();
    $other = payment(user('Ben'))->invoice;
    $off();
    app()->forgetScopedInstances();
    expect(($this->props)()['midtrans'])->toBe(['offered' => true, 'state' => 'open'])->and(($this->pay)())->toContain('token-0001')->and(Midtrans::state($other)['offered'])->toBeFalse()
        ->and(fn () => Midtrans::open($other, 'https://x.test'))->toThrow(ValidationException::class);

    $this->midtrans->is(($this->last)()->reference, 'settlement');
    $this->postJson('/saas/midtrans', $this->midtrans->message(($this->last)()->reference))->assertOk();
    expect($this->invoice->refresh()->status)->toBe(InvoiceStatus::Paid)->and(Subscription::query()->sole()->invoice_id)->toBe($this->invoice->id);
})->with(['Midtrans' => [fn () => billing(['midtrans' => false])], 'billing' => [fn () => billing(['billing' => false, 'midtrans' => true])], 'plans' => [fn () => rules(['plans' => false])]]);

it('is the only way to pay when transfers are off, and an invoice gets an account when they are on again', function () {
    billing(['midtrans' => true, 'bankTransfer' => false]);
    $this->post('/app/plan/buy', ['version' => Subscription::version(null), 'product' => $this->invoice->product_id, 'interval' => 'month', 'replace' => $this->invoice->number])->assertSessionHasNoErrors();
    $this->invoice = Invoice::query()->latest('id')->first();
    $this->url = "/app/invoices/{$this->invoice->id}";
    expect(($this->props)())->payment->toBeNull()->takesProof->toBeFalse()->and(($this->pay)())->toContain('token-')
        ->and(implode(' ', (new InvoiceMail($this->invoice, isMade: true))->toMail()->introLines))->not->toContain('proof');

    billing(['midtrans' => true]);
    app()->forgetScopedInstances();
    expect(($this->props)()['payment']['account']['number'])->toBe('000-111-222')->and(($this->props)()['takesProof'])->toBeTrue()->and(Payment::query()->where('invoice_id', $this->invoice->id)->where('method', 'transfer')->count())->toBe(1);
});

it('sells nothing in another currency when it is the only way to pay', function () {
    $dollars = product([], ['name' => 'Abroad', 'monthly_price' => 10, 'currency' => 'USD']);
    $rupiah = product([], ['name' => 'Here', 'monthly_price' => 10]);
    $offers = fn (Product $product): bool => in_array(['what' => 'buy', 'interval' => 'month'], collect($this->get('/app/plan')->assertOk()->original->getData()['page']['props']['products'])->firstWhere('id', $product->id)['options'], true);
    $buy = fn (Product $product) => $this->actingAs($this->olga, 'account')->post('/app/plan/buy', ['replace' => $this->invoice->number, 'version' => Subscription::version(null), 'product' => $product->id, 'interval' => 'month']);
    expect([$offers($dollars), $offers($rupiah)])->toBe([true, true]);

    billing(['midtrans' => true, 'bankTransfer' => false]);
    app()->forgetScopedInstances();
    expect([$offers($dollars), $offers($rupiah)])->toBe([false, true]);
    $before = Invoice::query()->count();
    $buy($dollars)->assertSessionHasErrors('to');
    expect(Invoice::query()->count())->toBe($before);
    $buy($rupiah)->assertSessionHasNoErrors();
});

it('makes no invoice for a next period in another currency when it is the only way to pay', function (string $currency, bool $bankTransfer, bool $comes) {
    $product = product([], ['name' => 'Abroad', 'monthly_price' => 10, 'currency' => $currency]);
    $ben = user('Ben');
    Subscriptions::start($ben->id, $product, Interval::Month);
    billing(['midtrans' => true, 'bankTransfer' => $bankTransfer]);
    $this->travel(27)->days();
    app()->forgetScopedInstances();
    $this->actingAs($ben, 'account')->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('renews', $comes));
    $this->artisan('saas:tick')->assertSuccessful();
    expect(Invoice::query()->where('user_id', $ben->id)->exists())->toBe($comes);
})->with([['USD', false, false], ['USD', true, true], ['IDR', false, true]]);

it('is only for rupiah', function () {
    DB::table('saas_invoices')->update(['currency' => 'USD']);
    expect(Midtrans::state($this->invoice->refresh())['offered'])->toBeFalse()->and(fn () => Midtrans::open($this->invoice, 'https://x.test'))->toThrow(ValidationException::class);
});

it('counts each press, also when the page can\'t be closed or is there already', function () {
    foreach (range(1, 20) as $ignored) {
        ($this->pay)();
    }
    $this->post("{$this->url}/midtrans")->assertSessionHasErrors(['midtrans' => 'You opened many payments just now. Try again in an hour.']);
    $this->travel(23 * 60 + 55)->minutes();
    $this->midtrans->forbidden = ['expire', 'cancel'];
    $this->midtrans->asked = [];
    foreach (range(1, 60) as $ignored) {
        ($this->pay)();
    }
    expect(count($this->midtrans->asked))->toBeLessThanOrEqual(60);
    // Once that page is over by itself there is another.
    $this->midtrans->forbidden = [];
    $this->travel(61)->minutes();
    expect(($this->pay)())->toContain('token-');
});

it('sends them nowhere but to Midtrans', function (string $url, bool $isFine) {
    Http::swap(new HttpFactory);
    Http::fake(['*' => Http::response(['token' => 'token-0001', 'redirect_url' => $url], 201)]);
    $this->post("{$this->url}/midtrans", [], ['X-Inertia' => 'true'])->{$isFine ? 'assertSessionHasNoErrors' : 'assertSessionHasErrors'}('midtrans');
})->with([
    ['https://app.sandbox.midtrans.com/snap/v4/redirection/a', true], ['https://app.midtrans.com/snap/v4/redirection/a', false], ['https://app.sandbox.midtrans.com.example.com/a', false],
    ['https://app.sandbox.midtrans.com@example.com/a', false], ['https://example.com/app.sandbox.midtrans.com/', false], ['http://app.sandbox.midtrans.com/a', false],
]);

it('follows Midtrans to no other address, so the key stays with it', function () {
    Http::swap(new HttpFactory);
    Http::fake(fn (Request $request) => str_contains($request->url(), 'example.com') ? Http::response(['token' => 'token-0001', 'redirect_url' => 'https://app.sandbox.midtrans.com/a'], 201) : Http::response('', 307, ['Location' => 'https://example.com/elsewhere']));
    $this->post("{$this->url}/midtrans")->assertSessionHasErrors('midtrans');
    Http::assertSentCount(1);
    Http::assertNotSent(fn (Request $request): bool => str_contains($request->url(), 'example.com'));
});

it('asks nobody to pay again while money that came waits', function (Closure $comes, string $status) {
    ($this->pay)();
    $payment = ($this->last)();
    $comes($this, $payment);
    expect($payment->refresh()->status->value)->toBe($status)->and(Midtrans::came($payment))->toBeTrue();
    $props = ($this->props)();
    expect($props['midtrans'])->toBe(['offered' => false, 'state' => 'review'])->and($props['takesProof'])->toBeFalse()->and($props['history'][0]['status'])->toBe('review')
        ->and(OwnInvoices::due($this->olga)['waits'])->toBeTrue()->and($props['invoice']['state'])->toBe('review');
    $this->get("{$this->url}/print")->assertSee('In review')->assertSee('Do not pay it again.')->assertDontSee('Amount due')->assertDontSee('Due date')->assertDontSee('How to pay');
    $asked = count($this->midtrans->asked);
    $this->post("{$this->url}/midtrans")->assertSessionHasErrors('midtrans');
    $this->post("{$this->url}/proof", ['proof' => picture()])->assertSessionHasErrors('proof');
    expect($this->midtrans->asked)->toHaveCount($asked)->and(($this->rows)())->toHaveCount(1)
        ->and(fn () => Invoices::issue($this->olga->id, $this->invoice->product_id, Interval::Month))->toThrow(ValidationException::class)->and($this->invoice->refresh()->status)->toBe(InvoiceStatus::Open);
})->with([
    'and could not be settled yet' => [function ($test, Payment $payment): void {
        Invoice::updating(fn () => throw new RuntimeException('Something in the app is broken.'));
        $test->midtrans->is($payment->reference, 'settlement');
        $test->postJson('/saas/midtrans', $test->midtrans->message($payment->reference))->assertStatus(500);
    }, 'pending'],
    'for staff' => [function ($test, Payment $payment): void {
        $test->midtrans->is($payment->reference, 'settlement', ['gross_amount' => '99000.00']);
        Midtrans::check($payment);
    }, 'review'],
]);

it('takes a payment again once staff gave that money back', function () {
    ($this->pay)();
    $this->midtrans->is(($this->last)()->reference, 'settlement', ['gross_amount' => '99000.00']);
    Midtrans::check(($this->last)());
    Refund::record(($this->last)(), 99_000);
    expect(($this->props)())->takesProof->toBeTrue()->midtrans->toBe(['offered' => true, 'state' => null]);
});

it('orders once and activates only the buyer on a verified settlement, even on retries', function () {
    $buyer = user('Mira');
    $this->actingAs($buyer, 'account');
    $form = ['version' => Subscription::version(null), 'product' => $this->invoice->product_id, 'interval' => 'month', 'replace' => null, 'user_id' => $this->olga->id, 'status' => 'paid'];
    $this->post('/app/plan/buy', $form)->assertSessionHasNoErrors();
    $order = Invoice::query()->where('user_id', $buyer->id)->sole();
    $url = "/app/invoices/{$order->id}";
    ($this->pay)($url);
    $this->post('/app/plan/buy', $form)->assertRedirect($url);
    $this->post('/app/plan/buy', ['replace' => 'old', 'name' => 'Other'] + $form)->assertSessionHasErrors('to');
    expect(Invoice::query()->where('user_id', $buyer->id)->sole()->id)->toBe($order->id);
    $reference = ($this->last)()->reference;
    $this->midtrans->is($reference, 'settlement');
    $this->postJson('/saas/midtrans', $this->midtrans->message($reference, key: 'wrong'))->assertForbidden();
    expect(Subscription::query()->count())->toBe(0);
    Event::fake([InvoicePaid::class]);
    foreach ([1, 2] as $attempt) {
        $this->postJson('/saas/midtrans', $this->midtrans->message($reference))->assertOk();
        expect(Subscription::query()->sole())->user_id->toBe($buyer->id)->invoice_id->toBe($order->id);
    }
    Event::assertDispatchedTimes(InvoicePaid::class, 1);
    $this->post('/app/plan/buy', $form)->assertSessionHasErrors('confirmed');
});
