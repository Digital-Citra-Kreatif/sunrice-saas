<?php

declare(strict_types=1);

use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Mail\MidtransMail;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;

/** Money that comes when the app was turned single tenant (SPEC 2.3). */
beforeEach(function () {
    $this->olga = user('Olga');
    $this->invoice = payment($this->olga)->invoice;
    Midtrans::open($this->invoice, 'https://kelas.example.com/back');
    $this->payment = Payment::query()->where('method', 'midtrans')->sole();
    $this->turn = function (bool $on): void {
        $this->deploy(multiTenant: $on);
        $this->travelTo(now()); // The clock goes on in the new app.
        Notification::fake();
        Storage::fake('local');
        $asked = $this->midtrans ?? null;
        $this->midtrans = new FakeMidtrans;
        [$this->midtrans->orders, $this->midtrans->pages] = [$asked->orders, $asked->pages];
    };
    $this->said = function (string $command): string {
        Artisan::call($command);

        return (string) preg_replace(['/\.{3,}/', '/\s+/'], ['', ' '], Artisan::output());
    };
});

it('records it, mails the seller and lists it, and gives nobody a plan', function (Closure $comes) {
    ($this->turn)(false);
    $this->midtrans->is($this->payment->reference, 'settlement', ['gross_amount' => '99000.00']); // What came is what they read.
    $before = Activity::query()->count();
    $comes($this);
    $comes($this);

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Review)->and(Midtrans::came($this->payment))->toBeTrue()->and($this->payment->check_at)->toBeNull()
        ->and($this->invoice->refresh()->status)->toBe(InvoiceStatus::Open)->and(Subscription::query()->exists())->toBeFalse()->and(Activity::query()->count())->toBe($before);
    Notification::assertCount(1);
    Notification::assertSentOnDemand(MidtransMail::class, function (MidtransMail $mail, array $channels, object $to): bool {
        $text = html_entity_decode((string) $mail->toMail()->render());

        return $to->routes === ['mail' => 'billing@example.com'] && $mail->shouldSend($to) && str_contains($text, $this->invoice->number) && str_contains($text, '99,000') && str_contains($text, $this->payment->reference) && ! str_contains($text, 'Olga');
    });
    expect(($this->said)('saas:off'))->toContain("Money that came through Midtrans, and nobody decided about 1 {$this->invoice->number}, IDR 99000 {$this->payment->reference}");
})->with([
    'by a message' => [fn ($test) => $test->postJson('/saas/midtrans', $test->midtrans->message($test->payment->reference))->assertOk()],
    'by the check' => [function ($test) {
        $test->travel(30)->minutes();
        $test->artisan('saas:midtrans')->assertSuccessful();
    }],
]);

it('lets staff decide about it once customers are back', function () {
    ($this->turn)(false);
    $this->midtrans->is($this->payment->reference, 'settlement');
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->payment->reference))->assertOk();
    ($this->said)('saas:off');
    $this->travel(60)->days();
    ($this->turn)(true);
    ($this->said)('saas:on');
    $this->artisan('saas:tick')->assertSuccessful();

    $this->actingAs(staff('Rina', 'saas.payments.view', 'saas.payments.review'))->post("/admin/saas/payments/{$this->payment->id}/approve", [])->assertSessionHasNoErrors();
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid)->and(Subscription::query()->sole()->user_id)->toBe($this->olga->id);
    Notification::assertSentTo($this->olga, PaymentMail::class);
});

it('tells the seller about a doubted card, and again when its money is there', function () {
    ($this->turn)(false);
    $this->midtrans->is($this->payment->reference, 'capture', ['fraud_status' => 'challenge']);
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->payment->reference))->assertOk();
    $sent = fn (): int => Notification::sent(new AnonymousNotifiable, MidtransMail::class)->count();
    expect($sent())->toBe(1)->and(($this->said)('saas:off'))->not->toContain('Money that came');
    $this->midtrans->is($this->payment->reference, 'capture', ['fraud_status' => 'accept']);
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->payment->reference))->assertOk();
    expect($sent())->toBe(2)->and($this->payment->refresh()->status)->toBe(PaymentStatus::Review)->and(Midtrans::came($this->payment))->toBeTrue()->and(Subscription::query()->exists())->toBeFalse();
});

it('really sends that mail, in Indonesian where the app is', function () {
    ($this->turn)(false);
    app()->setLocale('id');
    Notification::swap(new ChannelManager(app()));
    $this->midtrans->is($this->payment->reference, 'settlement');
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->payment->reference))->assertOk();
    $mail = Mail::mailer('array')->getSymfonyTransport()->messages()->sole()->getOriginalMessage();
    expect($mail->getTo()[0]->getAddress())->toBe('billing@example.com')->and($mail->getSubject())->toContain($this->invoice->number)->and($mail->getHtmlBody())->toContain('Ada dana masuk lewat Midtrans')->toContain('Area pelanggan di aplikasi Anda sedang tidak ada');
});

it('says before the switch what is under way, and doesn\'t stop for that', function () {
    $said = ($this->said)('saas:off');
    expect($said)->toContain("Payments under way at Midtrans, recorded if they come 1 {$this->invoice->number}, IDR 100000 {$this->payment->reference}")->toContain('SUNRICE_MULTI_TENANT=false');
    $this->midtrans->is($this->payment->reference, 'settlement', ['gross_amount' => '5.00']);
    Midtrans::check($this->payment);
    expect(($this->said)('saas:off'))->toContain('Payments wait for an answer: 1')->not->toContain('SUNRICE_MULTI_TENANT=false');
});

it('has the address for messages, and no other page', function () {
    ($this->turn)(false);
    $this->postJson('/saas/midtrans', $this->midtrans->message('of-another-app'))->assertOk();
    $this->postJson('/saas/midtrans', $this->midtrans->message('x', key: 'wrong'))->assertForbidden();
    $this->post("/app/invoices/{$this->invoice->id}/midtrans")->assertNotFound();
    expect($this->midtrans->asked)->toBe([]);
});

it('tells the seller when money of a plan goes back, and lists it', function () {
    $this->midtrans->is($this->payment->reference, 'settlement');
    Midtrans::check($this->payment);
    ($this->turn)(false);
    $this->midtrans->is($this->payment->reference, 'chargeback');
    $this->postJson('/saas/midtrans', $this->midtrans->message($this->payment->reference))->assertOk();
    Notification::assertSentOnDemand(MidtransMail::class, function (MidtransMail $mail, array $channels, object $to): bool {
        $text = html_entity_decode((string) $mail->toMail()->render());

        return $to->routes === ['mail' => 'billing@example.com'] && $mail->shouldSend($to) && str_contains($text, 'went back') && str_contains($text, '100,000') && str_contains($text, $this->payment->reference) && str_contains($text, 'no customer area');
    });
    expect(($this->said)('saas:off'))->toContain("Money that went back at Midtrans, and nobody recorded 1 {$this->invoice->number}");
});
