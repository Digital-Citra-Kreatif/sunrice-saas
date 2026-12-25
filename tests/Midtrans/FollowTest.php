<?php

declare(strict_types=1);

use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Notification;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransException;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Mail\MidtransMail;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;

/** Messages that never came: we ask by ourselves. */
beforeEach(function () {
    /** Somebody with a page of Midtrans open. */
    $this->opened = function (string $name): Payment {
        Midtrans::open($invoice = payment(user($name))->invoice, 'https://kelas.example.com/back');

        return Payment::query()->where('invoice_id', $invoice->id)->where('method', 'midtrans')->sole();
    };
    $this->follow = function (int $minutes = 0): bool {
        $this->travel($minutes)->minutes();
        $this->midtrans->asked = [];

        return Artisan::call('saas:midtrans') === 0;
    };
});

it('settles what was paid when no message came', function () {
    $payment = ($this->opened)('Olga');
    $this->midtrans->is($payment->reference, 'settlement');
    expect(($this->follow)())->toBeTrue()->and($this->midtrans->asked)->toBe([])->and($payment->refresh()->status)->toBe(PaymentStatus::Pending); // It isn't time yet.

    expect(($this->follow)(6))->toBeTrue()->and($payment->refresh()->status)->toBe(PaymentStatus::Paid)->and($payment->invoice->refresh()->status)->toBe(InvoiceStatus::Paid)->and($payment->check_at)->toBeNull()
        ->and(Subscription::query()->sole()->user_id)->toBe($payment->invoice->user_id);
    Notification::assertSentTimes(PaymentMail::class, 1);
    expect(($this->follow)(600))->toBeTrue()->and($this->midtrans->asked)->toBe([]); // Never again.
});

it('asks once more about one that was settled when the server stopped, and then never again', function () {
    $payment = ($this->opened)('Olga');
    $this->midtrans->is($payment->reference, 'settlement');
    Midtrans::check($payment);
    $payment->forceFill(['check_at' => now()])->save();
    ($this->follow)(1);
    expect($this->midtrans->asked)->toHaveCount(1)->and($payment->refresh()->status)->toBe(PaymentStatus::Paid)->and($payment->check_at)->toBeNull();
});

it('settles it whatever staff turned off', function (array $off) {
    $payment = ($this->opened)('Olga');
    $this->midtrans->is($payment->reference, 'settlement');
    billing([...$off]);
    app()->forgetScopedInstances();
    ($this->follow)(6);
    expect($payment->refresh()->status)->toBe(PaymentStatus::Paid);
})->with(['Midtrans' => [['midtrans' => false]], 'billing' => [['midtrans' => true, 'billing' => false]]]);

it('asks less and less often, and stops when the page is over', function () {
    $payment = ($this->opened)('Olga');
    $times = 0;
    foreach (range(1, 25 * 12) as $_) {
        ($this->follow)(5);
        $times += count($this->midtrans->asked);
    }
    expect($times)->toBeGreaterThan(24)->toBeLessThan(45)->and($payment->refresh()->status)->toBe(PaymentStatus::Failed)->and($payment->check_at)->toBeNull();
});

it('follows a doubt about a card for as long as Midtrans has it', function () {
    $payment = ($this->opened)('Olga');
    $this->midtrans->is($payment->reference, 'capture', ['fraud_status' => 'challenge']);
    ($this->follow)(6);
    expect($payment->refresh()->status)->toBe(PaymentStatus::Review);
    ($this->follow)(60 * 24 * 3);
    expect($payment->refresh()->status)->toBe(PaymentStatus::Review);
    $this->midtrans->is($payment->reference, 'capture', ['fraud_status' => 'accept']);
    ($this->follow)(61);
    expect($payment->refresh()->status)->toBe(PaymentStatus::Paid);
});

it('tries again to close a page that nobody should pay on, and records what was paid there', function () {
    $payment = ($this->opened)('Olga');
    $this->midtrans->is($payment->reference, 'pending');
    $this->midtrans->down = 500;
    Midtrans::leave($payment->invoice);
    expect($payment->refresh()->status)->toBe(PaymentStatus::Failed)->and($payment->check_at)->not->toBeNull()->and($this->midtrans->closed)->toBe([]);

    $this->midtrans->down = null;
    expect(($this->follow)(1))->toBeTrue()->and($this->midtrans->asked()[0])->toBe('POST /v2/ID/expire')->and($this->midtrans->closed)->toHaveCount(1)->and($payment->refresh()->check_at)->toBeNull();

    // Of another one the money was there first, and its invoice is no longer valid.
    $late = ($this->opened)('Ben');
    $this->midtrans->down = 500;
    $late->invoice->forceFill(['status' => InvoiceStatus::Void, 'voided_at' => now()])->save();
    Midtrans::leave($late->invoice);
    $this->midtrans->down = null;
    $this->midtrans->is($late->reference, 'settlement');
    ($this->follow)(1);
    expect($late->refresh()->status)->toBe(PaymentStatus::Review)->and(Midtrans::came($late))->toBeTrue()->and($late->invoice->refresh()->status)->toBe(InvoiceStatus::Void)->and(Subscription::query()->exists())->toBeFalse();
});

it('stops when Midtrans is down, and goes on with the others next time', function (int $code) {
    [$first, $second] = [($this->opened)('Olga'), ($this->opened)('Ben')];
    Exceptions::fake();
    $this->midtrans->down = $code;
    expect(($this->follow)(6))->toBeFalse()->and($this->midtrans->asked)->toHaveCount($code === 401 ? 2 : 1); // Then once more about nothing: is it the key?
    Exceptions::assertReportedCount(1);
    Exceptions::assertReported(fn (MidtransException $e): bool => ! str_contains((string) $e, FakeMidtrans::KEY));

    $this->midtrans->down = null;
    $this->midtrans->is($second->reference, 'settlement');
    expect(($this->follow)())->toBeTrue()->and($second->refresh()->status)->toBe(PaymentStatus::Paid)->and($first->refresh()->status)->toBe(PaymentStatus::Pending)->and($first->check_at->isFuture())->toBeTrue();
})->with([0, 500, 401, 403, 429]);

it('asks about the others when one of them goes wrong', function () {
    [$first, $second] = [($this->opened)('Olga'), ($this->opened)('Ben')];
    Exceptions::fake();
    $this->midtrans->orders[$first->reference] = ['transaction_id' => 'mt-000009', 'order_id' => 'of-somebody-else', 'transaction_status' => 'settlement', 'status_code' => '200', 'gross_amount' => '100000.00', 'currency' => 'IDR'];
    $this->midtrans->is($second->reference, 'settlement');
    expect(($this->follow)(6))->toBeFalse()->and($second->refresh()->status)->toBe(PaymentStatus::Paid)->and($first->refresh()->status)->toBe(PaymentStatus::Pending)
        ->and($first->check_at->equalTo(now()->addHour()))->toBeTrue();
});

it('leaves payments of the other mode for later, without asking', function () {
    $payment = ($this->opened)('Olga');
    $this->midtrans->is($payment->reference, 'settlement');
    config(['sunrice-saas.midtrans.sandbox' => false, 'sunrice-saas.midtrans.server_key' => 'Mid-server-not-a-real-key']);
    expect(($this->follow)(6))->toBeTrue()->and($this->midtrans->asked)->toBe([])->and($payment->refresh()->status)->toBe(PaymentStatus::Pending)->and($payment->check_at->isFuture())->toBeTrue();
    config(['sunrice-saas.midtrans.sandbox' => true, 'sunrice-saas.midtrans.server_key' => FakeMidtrans::KEY]);
    ($this->follow)(61);
    expect($payment->refresh()->status)->toBe(PaymentStatus::Paid);
});

it('does nothing with a key that can\'t be used, or before "migrate"', function (Closure $wrong) {
    ($this->opened)('Olga');
    $wrong();
    expect(($this->follow)(6))->toBeFalse()->and($this->midtrans->asked)->toBe([]);
})->with(['the other mode' => [fn () => config(['sunrice-saas.midtrans.sandbox' => false])], 'before migrate' => [fn () => app()->instance(Readiness::MIDTRANS, false)]]);

it('is scheduled only with a key, in both modes', function (bool $multiTenant) {
    $scheduled = fn (): array => array_values(array_filter(app(Schedule::class)->events(), fn (Event $event): bool => str_contains((string) $event->command, 'saas:midtrans')));
    $this->deploy($multiTenant);
    expect($scheduled())->toHaveCount(1)->and($scheduled()[0]->expression)->toBe('*/5 * * * *');
    $this->config['sunrice-saas.midtrans.server_key'] = '';
    $this->deploy($multiTenant);
    expect($scheduled())->toBe([])->and(Artisan::call('saas:midtrans'))->toBe(0)->and(Artisan::output())->toContain('There is no server key');
})->with([true, false]);

it('mails whoever staff chose when somebody has to look, once, and with nothing but the number', function () {
    billing(['midtrans' => true, 'proofEmail' => 'finance@example.com']);
    app()->forgetScopedInstances();
    $payment = ($this->opened)('Olga');
    $sent = fn (): int => Notification::sent(new AnonymousNotifiable, MidtransMail::class)->count();
    $this->midtrans->is($payment->reference, 'capture', ['fraud_status' => 'challenge']);
    ($this->follow)(6);
    ($this->follow)(61);
    expect($sent())->toBe(1);
    Notification::assertSentOnDemand(MidtransMail::class, function (MidtransMail $mail, array $channels, object $to) use ($payment): bool {
        $text = html_entity_decode((string) $mail->toMail()->render());
        expect($to->routes)->toBe(['mail' => 'finance@example.com'])->and($mail->toMail()->subject)->toContain($payment->invoice->number)->and($text)->toContain('has doubts')->toContain("/admin/saas/payments/{$payment->id}")
            ->not->toContain('Olga')->not->toContain('100,000')->not->toContain($payment->reference)->and($mail->shouldSend($to))->toBeTrue();

        return true;
    });

    $this->midtrans->is($payment->reference, 'settlement', ['gross_amount' => '1.00']);
    ($this->follow)(61);
    expect($sent())->toBe(2)->and($payment->refresh()->status)->toBe(PaymentStatus::Review);
    ($this->follow)(61);
    Midtrans::check($payment);
    expect($sent())->toBe(2);
    $payment->forceFill(['status' => PaymentStatus::Refunded, 'refunded_amount' => $payment->received()])->save();
    expect((new MidtransMail($payment))->shouldSend(new AnonymousNotifiable))->toBeFalse(); // Somebody was faster.
});

it('mails nobody about what settles by itself, or when staff chose nobody', function () {
    $first = ($this->opened)('Olga');
    $this->midtrans->is($first->reference, 'capture', ['fraud_status' => 'challenge']);
    ($this->follow)(6);
    billing(['midtrans' => true, 'proofEmail' => 'finance@example.com']);
    app()->forgetScopedInstances();
    $this->midtrans->is($first->reference, 'capture', ['fraud_status' => 'accept']);
    ($this->follow)(61);
    expect($first->refresh()->status)->toBe(PaymentStatus::Paid);
    Notification::assertNotSentTo(new AnonymousNotifiable, MidtransMail::class);
});

it('says whether the keys work, and never shows them', function (?int $down, bool $works, string $says) {
    $this->midtrans->down = $down;
    $ok = Artisan::call('saas:midtrans --keys') === 0;
    $said = (string) preg_replace('/\s+/', ' ', Artisan::output());
    expect($ok)->toBe($works)->and($said)->toContain($says)->toContain('Sandbox')->toContain('kelas-kita-')->toContain('https://kelas.example.com/saas/midtrans')->toContain('Its own')
        ->not->toContain(FakeMidtrans::KEY)->not->toContain(FakeMidtrans::SIGNATURE)->not->toContain('not-a-real')
        ->and($this->midtrans->asked())->toBe(['GET /v2/ID/status'])->and(Payment::query()->exists())->toBeFalse();
})->with([[null, true, 'The server key works'], [401, false, 'it does not know the server key. It can be of the other mode'], [403, false, 'may not ask for the status'], [0, false, 'Midtrans did not answer.']]);

it('says so when a key can\'t work, without asking', function (array $config, string $says) {
    config($config);
    expect(Artisan::call('saas:midtrans --keys'))->toBe(1)->and((string) preg_replace('/\s+/', ' ', Artisan::output()))->toContain($says)->not->toContain('not-a-real')->and($this->midtrans->asked)->toBe([]);
})->with([
    [['sunrice-saas.midtrans.server_key' => null], 'There is no server key'],
    [['sunrice-saas.midtrans.sandbox' => false], 'This is a key of the sandbox, and Midtrans is set to production.'],
]);

it('asks at the same moments whatever the time zone of the app', function (string $zone) {
    config(['app.timezone' => $zone]);
    date_default_timezone_set($zone);
    try {
        $this->travelTo(now()->setTimezone($zone));
        ($this->opened)('Olga');
        $asked = [];
        foreach (range(5, 180, 5) as $minutes) {
            $this->midtrans->down = $minutes === 60 ? 500 : null; // Then again after five minutes.
            ($this->follow)(5);
            $this->midtrans->asked === [] || $asked[] = $minutes;
        }
        expect($asked)->toBe([5, 10, 15, 20, 25, 35, 45, 60, 65, 85, 110, 140, 175]);
    } finally {
        date_default_timezone_set('UTC');
    }
})->with(['UTC', 'Asia/Jakarta', 'America/New_York']);
