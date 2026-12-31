<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Credit;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Refund;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;

/** Money that went back: never more than was paid, here and as credit together (SPEC 6.4). */
beforeEach(function () {
    $this->travelTo('2027-04-01 02:00'); // April has thirty days
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    billing();
    $this->ana = user('Ana');
    $this->studio = product(['sites' => 5], ['monthly_price' => 90_000, 'yearly_price' => 900_000]);
    $this->large = product(['sites' => 9], ['name' => 'Large', 'monthly_price' => 200_000]);
    $this->order = function (Product $product, bool $renews = false): Payment {
        return Transfers::begin(Invoices::issue($this->ana->id, $product->id, Interval::Month, renews: $renews ? Subscription::of($this->ana->id) : null));
    };
    $this->buy = function (Product $product, bool $renews = false): Payment {
        SettlePayment::run(($payment = ($this->order)($product, $renews))->id);

        return $payment->refresh();
    };
    $this->plan = fn (): Subscription => Subscription::query()->firstWhere('user_id', $this->ana->id);
    $this->refund = function (Payment $payment, array $form = []): TestResponse {
        return $this->post("/admin/saas/payments/{$payment->id}/refund", ['amount' => 90_000, 'refunded' => $payment->fresh()->refunded_amount, 'reason' => 'As agreed', ...$form]);
    };
    $this->actingAs($this->rina = staff('Rina', 'saas.payments.view', 'saas.payments.refund'));
});

it('writes down what went back, in parts and never more than was paid', function () {
    $payment = ($this->buy)($this->studio);
    Notification::fake();
    foreach ([['amount' => 90_001], ['amount' => 0], ['amount' => -1], ['amount' => '5'], ['amount' => 1.5], ['amount' => null]] as $wrong) {
        ($this->refund)($payment, ['end' => false, ...$wrong])->assertSessionHasErrors('amount');
    }
    ($this->refund)($payment)->assertSessionHasErrors('end');
    ($this->refund)($payment, ['end' => 'yes'])->assertSessionHasErrors('end');
    expect($payment->refresh()->refunded_amount)->toBe(0);

    ($this->refund)($payment, ['amount' => 30_000, 'end' => false])->assertSessionHasNoErrors()->assertSessionHas('success');
    expect([$payment->refresh()->refunded_amount, $payment->status])->toBe([30_000, PaymentStatus::Paid]);
    // A colleague who still sees the page of before.
    ($this->refund)($payment, ['amount' => 30_000, 'refunded' => 0, 'end' => false])->assertSessionHasErrors('amount');
    ($this->refund)($payment, ['amount' => 60_001, 'end' => false])->assertSessionHasErrors('amount');
    ($this->refund)($payment, ['amount' => 60_000, 'end' => false])->assertSessionHasNoErrors();
    expect([$payment->refresh()->refunded_amount, $payment->status, $payment->invoice->refresh()->status])->toBe([90_000, PaymentStatus::Refunded, InvoiceStatus::Paid]);
    ($this->refund)($payment, ['amount' => 1, 'end' => false])->assertSessionHasErrors('amount');

    // The plan is as it was: nobody asked to end it.
    expect([($this->plan)()->status, Calendar::day(($this->plan)()->ends_at)])->toBe([SubscriptionStatus::Active, '2027-05-01']);
    $lines = Activity::query()->where('subject_type', 'payment')->where('action', 'refunded')->orderBy('id')->get();
    expect($lines)->toHaveCount(2)->and($lines[1]->user_name)->toBe('Rina')->and($lines[1]->note())->toBe('As agreed')
        ->and($lines[1]->properties['values']['given back'])->toEqual(['from' => 'IDR 30000', 'to' => 'IDR 90000']);
    Notification::assertSentToTimes($this->ana, PaymentMail::class, 2);
    // A queue that is late still sends both.
    expect(Notification::sent($this->ana, PaymentMail::class)->every(fn (PaymentMail $mail): bool => $mail->shouldSend($this->ana)))->toBeTrue();
    Notification::assertCount(2);
});

it('says in the mail how much went back', function (string $locale, string $says) {
    app()->setLocale($locale);
    config(['sunrice-admin.locale' => $locale]);
    $payment = ($this->buy)($this->studio);
    Notification::fake();
    ($this->refund)($payment, ['amount' => 12_345, 'end' => false])->assertSessionHasNoErrors();
    $mail = Notification::sent($this->ana, PaymentMail::class)->sole();
    expect(html_entity_decode((string) $mail->toMail()->render()))->toContain($says, Paper::money(12_345, 'IDR'), $payment->invoice->number, "/app/invoices/{$payment->invoice_id}")->not->toContain('As agreed')
        ->and($mail->shouldSend($this->ana))->toBeTrue();
})->with([['en', 'We sent you back'], ['id', 'Kami sudah mengembalikan']]);

it('ends the plan when staff say so, after they saw what goes out of use', function () {
    $bakery = workspaces()->create($this->ana, 'Bakery');
    $payment = ($this->buy)($this->studio);
    foreach (['One', 'Two', 'Three'] as $name) {
        site($name, $bakery);
    }
    $impact = $this->postJson("/admin/saas/payments/{$payment->id}/refund/impact", ['end' => true])->assertOk()->json();
    expect($impact)->toBe(['sites' => 2])->and($this->postJson("/admin/saas/payments/{$payment->id}/refund/impact", ['end' => false])->json())->toBe([]);
    ($this->refund)($payment, ['end' => true])->assertSessionHasErrors('confirmed');
    expect($payment->refresh()->refunded_amount)->toBe(0)->and(($this->plan)()->status)->toBe(SubscriptionStatus::Active);
    ($this->refund)($payment, ['amount' => 80_000, 'end' => true, 'confirmed' => $impact])->assertSessionHasNoErrors();
    ($this->refund)($payment, ['amount' => 10_000])->assertSessionHasNoErrors(); // There is nothing to ask any more.
    expect($payment->refresh()->status)->toBe(PaymentStatus::Refunded)->and(($this->plan)()->status)->toBe(SubscriptionStatus::Ended)->and(Saas::for($this->ana)->limit('sites'))->toBe(1);
    expect(Activity::query()->where('subject_type', 'customer')->where('action', 'changed the plan of')->latest('id')->first()->note())->toBe('As agreed');
});

it('takes back a period that was paid early, and asks no money for it again', function () {
    ($this->buy)($this->studio);
    $early = ($this->buy)($this->studio, renews: true);
    expect(($this->plan)()->next_invoice_id)->toBe($early->invoice_id);
    $this->get("/admin/saas/payments/{$early->id}")->assertInertia(fn (Page $page) => $page->where('payment.has', 'next')->where('payment.left', 90_000)->where('may.refund', true));
    ($this->refund)($early, ['end' => true])->assertSessionHasNoErrors();
    expect(($this->plan)())->next_invoice_id->toBeNull()->cancelled_at->not->toBeNull()->status->toBe(SubscriptionStatus::Active);
    $this->travelTo('2027-05-02 00:05');
    $this->artisan('saas:tick');
    expect(($this->plan)()->status)->toBe(SubscriptionStatus::Ended)->and(Invoice::query()->where('status', InvoiceStatus::Open)->count())->toBe(0);
});

it('gives no credit for what went back, and nothing back that was given as credit', function (bool $taxed) {
    $taxed && billing(['taxRate' => 1100]);
    $of = fn (int $price): int => $taxed ? intdiv($price * 111, 100) : $price;
    $payment = ($this->buy)($this->studio);
    ($this->refund)($payment, ['amount' => $of(30_000), 'end' => false])->assertSessionHasNoErrors();
    $credit = fn (): int => Credit::sum(Credit::of(($this->plan)(), 'IDR', $taxed ? 1100 : 0, false));
    expect($credit())->toBe(60_000);
    $this->travelTo('2027-04-16 02:00'); // Half of it is over.
    expect($credit())->toBe(30_000);

    ($this->buy)($this->large);
    ($this->refund)($payment, ['amount' => $of(30_000) + 1])->assertSessionHasErrors('amount');
    $this->get("/admin/saas/payments/{$payment->id}")->assertInertia(fn (Page $page) => $page->where('payment.left', $of(30_000))->where('payment.has', null));
    ($this->refund)($payment, ['amount' => $of(30_000)])->assertSessionHasNoErrors();
    expect($payment->refresh()->status)->toBe(PaymentStatus::Paid); // The rest is in the plan they have now.
    ($this->refund)($payment, ['amount' => 1])->assertSessionHasErrors('amount');
})->with(['without tax' => false, 'with tax' => true]);

it('gives an upgrade that waits for its payment no money that went back meanwhile', function () {
    $payment = ($this->buy)($this->studio);
    $upgrade = ($this->order)($this->large);
    expect($upgrade->invoice->credit)->toBe(90_000);
    ($this->refund)($payment, ['end' => false])->assertSessionHasNoErrors();
    SettlePayment::run($upgrade->id);
    // They paid 110,000 of 200,000, so they have as much of the month.
    $plan = ($this->plan)();
    expect($plan->product_id)->toBe($this->large->id)->and(Calendar::day($plan->ends_at))->toBe('2027-04-17')
        ->and(Invoice::query()->latest('id')->first()->worth)->toBe(110_000);
});

describe('a plan that was bought with credit', function () {
    beforeEach(function () {
        $this->agency = product(['sites' => 20], ['name' => 'Agency', 'monthly_price' => 600_000]);
        $this->left = fn (Payment ...$payments): array => array_map(fn (Payment $payment): int => Refund::left($payment->fresh()), $payments);
        $this->worth = fn (Payment ...$payments): array => array_map(fn (Payment $payment): int => $payment->invoice()->sole()->worth, $payments);
        /** All that can go back of it. */
        $this->all = fn (Payment $payment, array $form = []) => ($this->refund)($payment, ['amount' => Refund::left($payment->fresh()), ...$form])->assertSessionHasNoErrors();
    });

    it('gives the credit back to where it came from, whatever the tax is by then', function (array $first, array $then, array $amounts) {
        billing($first);
        $one = ($this->buy)($this->studio);
        billing($then);
        $two = ($this->buy)($this->agency);
        billing(['taxRate' => 2500]);
        expect([$one->amount, $two->amount])->toBe($amounts)->and(($this->left)($one, $two)[1])->toBe($amounts[1])->and(($this->left)($one)[0])->toBeLessThan(2);

        ($this->all)($two, ['end' => true]);
        expect(($this->left)($one, $two))->toBe([$amounts[0], 0])->and(($this->worth)($two))->toBe([0]);
        ($this->all)($one);
        expect(($this->left)($one, $two))->toBe([0, 0])->and(Payment::query()->sum('refunded_amount'))->toEqual(array_sum($amounts))
            ->and(Credit::of(($this->plan)(), 'IDR', 0, false))->toBe([]);
        ($this->refund)($one, ['amount' => 1])->assertSessionHasErrors('amount');
    })->with([
        'no tax' => [[], [], [90_000, 510_000]],
        'added' => [['taxRate' => 1100], ['taxRate' => 1100], [99_900, 566_100]],
        'included' => [['taxRate' => 1100, 'taxIncluded' => true], ['taxRate' => 1100, 'taxIncluded' => true], [90_000, 510_000]],
        'another rate' => [['taxRate' => 1100], ['taxRate' => 1200], [99_900, 572_100]],
    ]);

    it('goes back step by step after two upgrades', function () {
        [$one, $two, $three] = [($this->buy)($this->studio), ($this->buy)($this->large), ($this->buy)($this->agency)];
        expect([$one->amount, $two->amount, $three->amount])->toBe([90_000, 110_000, 400_000])->and(($this->left)($one, $two, $three))->toBe([0, 0, 400_000]);
        ($this->all)($three, ['end' => true]);
        expect(($this->left)($one, $two, $three))->toBe([0, 110_000, 0]);
        ($this->all)($two);
        expect(($this->left)($one, $two, $three))->toBe([90_000, 0, 0]);
        ($this->all)($one);
        expect(($this->left)($one, $two, $three))->toBe([0, 0, 0])->and(Payment::query()->sum('refunded_amount'))->toEqual(600_000);
    });

    it('goes on to the one before when that one was given back already', function () {
        [$one, $two] = [($this->buy)($this->studio), ($this->buy)($this->large)];
        ($this->all)($two, ['end' => false]);
        $three = ($this->buy)($this->agency); // With the 90,000 of the first.
        expect($three->amount)->toBe(510_000)->and(($this->left)($one, $two))->toBe([0, 0]);
        ($this->all)($three, ['end' => true]);
        expect(($this->left)($one, $two, $three))->toBe([90_000, 0, 0])->and(($this->worth)($two, $three))->toBe([0, 0]);
    });

    it('gives it back to both when it came from two', function () {
        $one = ($this->buy)($this->studio);
        $early = ($this->buy)($this->studio, renews: true);
        $this->travelTo('2027-04-16 02:00');
        $two = ($this->buy)($this->agency);
        expect($two->amount)->toBe(600_000 - 90_000 - 45_000)->and(($this->left)($one, $early, $two))->toBe([45_000, 0, 465_000]);
        ($this->all)($two, ['end' => true]);
        expect(($this->left)($one, $early, $two))->toBe([90_000, 90_000, 0]);
    });

    it('waits until all of the money went back and the plan is over, in either order', function () {
        [$one, $two] = [($this->buy)($this->studio), ($this->buy)($this->agency)];
        ($this->refund)($two, ['amount' => 500_000, 'end' => false])->assertSessionHasNoErrors();
        expect(($this->left)($one, $two))->toBe([0, 10_000]);
        ($this->all)($two, ['end' => false]); // They keep the plan, which cost them the first 90,000.
        expect(($this->left)($one, $two))->toBe([0, 0])->and(($this->worth)($two))->toBe([90_000])->and(Credit::sum(Credit::of(($this->plan)(), 'IDR', 0, false)))->toBe(90_000);
        Subscriptions::end($this->ana->id);
        expect(($this->left)($one, $two))->toBe([90_000, 0])->and(($this->worth)($two))->toBe([0]);
        Subscriptions::end($this->ana->id);
        expect(($this->left)($one, $two))->toBe([90_000, 0]);
    });

    it('waits for the rest when the plan was ended with a part', function () {
        [$one, $two] = [($this->buy)($this->studio), ($this->buy)($this->agency)];
        ($this->refund)($two, ['amount' => 500_000, 'end' => true])->assertSessionHasNoErrors();
        expect(($this->left)($one, $two))->toBe([0, 10_000]);
        ($this->all)($two);
        expect(($this->left)($one, $two))->toBe([90_000, 0]);
    });

    it('doesn\'t mind a second payment that nobody approved', function () {
        [$one, $two] = [($this->buy)($this->studio), ($this->buy)($this->agency)];
        $twice = (new Payment)->forceFill([...$two->replicate(['paid_at'])->getAttributes(), 'reference' => 'Twice', 'status' => PaymentStatus::Review]);
        $twice->save();
        ($this->all)($twice);
        Subscriptions::end($this->ana->id);
        expect(($this->left)($one, $two))->toBe([0, 510_000]);
    });
});

it('remembers what went back of a period that was paid early, also when it has begun', function (int $back, int $credit) {
    ($this->buy)($this->studio);
    $this->travelTo('2027-04-25 02:00');
    $early = ($this->buy)($this->studio, renews: true);
    ($this->refund)($early, ['amount' => $back, 'end' => false])->assertSessionHasNoErrors();
    $this->travelTo('2027-05-02 00:01');
    $this->artisan('saas:tick')->assertSuccessful();

    expect(($this->plan)()->invoice_id)->toBe($early->invoice_id)->and($early->invoice->refresh()->worth)->toBe(90_000 - $back)
        ->and(Credit::sum(Credit::of(($this->plan)(), 'IDR', 0, false)))->toBe($credit);
})->with(['a part' => [60_000, 29_032], 'all of it' => [90_000, 0]]);

it('sends money back that nobody approved, all of it, and gives nothing for it', function (bool $void) {
    $payment = payment($this->ana, 90_000, picture());
    $void && Invoice::query()->toBase()->update(['status' => 'void']);
    ($this->refund)($payment, ['amount' => 89_999])->assertSessionHasErrors('amount');
    $this->postJson("/admin/saas/payments/{$payment->id}/refund/impact", ['end' => true])->assertExactJson([]);
    ($this->refund)($payment)->assertSessionHasNoErrors();
    expect($payment->refresh()->only(['status', 'refunded_amount', 'reviewed_by']))->toBe(['status' => PaymentStatus::Refunded, 'refunded_amount' => 90_000, 'reviewed_by' => $this->rina->id])
        ->and(Subscription::query()->count())->toBe(0)->and(SettlePayment::run($payment->id))->toBeFalse()->and(Subscription::query()->count())->toBe(0);

    // They can still pay, with another transfer.
    $this->actingAs($this->ana, 'account')->get("/app/invoices/{$payment->invoice_id}")->assertInertia(fn (Page $page) => $page->where('takesProof', ! $void)
        ->where('history', [['id' => $payment->id, 'method' => 'transfer', 'day' => '2027-04-01', 'amount' => 90_000, 'currency' => 'IDR', 'status' => 'refunded', 'refunded' => 90_000]]));
    if (! $void) {
        $this->post("/app/invoices/{$payment->invoice_id}/proof", ['proof' => picture()])->assertSessionHasNoErrors();
        expect(SettlePayment::run(Payment::query()->latest('id')->first()->id))->toBeTrue();
    }
})->with(['while the invoice is open' => false, 'of a void invoice' => true]);

it('has nothing to give back of what never came', function (Closure $payment) {
    $payment = $payment($this);
    ($this->refund)($payment)->assertSessionHasErrors('amount');
    expect($payment->refresh()->refunded_amount)->toBe(0);
})->with([
    'waiting for a proof' => [fn () => payment(user('Ben'), 90_000)],
    'rejected' => [function (): Payment {
        ($payment = payment(user('Ben'), 90_000))->forceFill(['status' => PaymentStatus::Failed])->save();

        return $payment;
    }],
]);

it('is refused for their own payment', function () {
    $own = payment($this->rina, 90_000);
    SettlePayment::run($own->id);
    ($this->refund)($own, ['end' => false])->assertSessionHasErrors('reason');
    $this->get("/admin/saas/payments/{$own->id}")->assertInertia(fn (Page $page) => $page->where('may.refund', false));
    expect($own->refresh()->refunded_amount)->toBe(0);
});

it('lists what went back, and shows the customer their history', function () {
    $payment = ($this->buy)($this->studio);
    payment(user('Ben'));
    ($this->refund)($payment, ['amount' => 30_000, 'end' => false]);
    $this->get('/admin/saas/payments?status=refunded')->assertInertia(fn (Page $page) => $page->where('counts.paid', 1)->where('counts.refunded', 1)->where('counts.pending', 1)->where('payments.total', 1)->where('payments.rows.0.refunded', 30_000)->where('payments.rows.0.status', 'paid'));
    $this->actingAs($this->ana, 'account')->get("/app/invoices/{$payment->invoice_id}")->assertInertia(fn (Page $page) => $page->where('history.0.refunded', 30_000)->where('history.0.status', 'paid'));
});

it('writes nothing over a payment that is settled', function (array $change) {
    $payment = ($this->buy)($this->studio);
    ($this->refund)($payment, ['amount' => 30_000, 'end' => false]);
    expect(fn () => $payment->refresh()->forceFill($change)->save())->toThrow(LogicException::class);
})->with([
    'less went back' => [['refunded_amount' => 1]],
    'more than was paid' => [['refunded_amount' => 90_001]],
    'not paid any more' => [['status' => PaymentStatus::Failed]],
    'another amount' => [['amount' => 1]],
]);

it('goes on with billing turned off', function () {
    $payment = ($this->buy)($this->studio);
    billing(['billing' => false]);
    ($this->refund)($payment, ['end' => true, 'confirmed' => []])->assertSessionHasNoErrors();
    expect(($this->plan)()->status)->toBe(SubscriptionStatus::Ended);
});

it('writes rupiah as the pages do in every language, and leaves a mail its own', function (string $locale) {
    app()->setLocale($locale);
    $plain = fn (string $said): string => str_replace("\u{a0}", ' ', $said);
    expect($plain(Paper::onScreen(1_001_100, 'IDR')))->toBe('Rp 1.001.100')
        ->and(Paper::onScreen(1_001_100, 'USD'))->toBe(Paper::money(1_001_100, 'USD'))
        ->and($plain(Paper::money(1_001_100, 'IDR')))->toBe($locale === 'id' ? 'Rp 1.001.100' : 'IDR 1,001,100');
})->with(['en', 'id']);
