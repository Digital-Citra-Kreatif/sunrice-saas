<?php

declare(strict_types=1);

use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Sunrice\Notifications\Letter;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Payment;

it('sends one activation after verified settlement through the real registry', function () {
    Notification::swap(new ChannelManager(app()));
    Mail::fake();
    Midtrans::open(invoice(user('Ana')), 'https://example.com/back');
    $reference = Payment::query()->where('method', 'midtrans')->sole()->reference;
    $this->midtrans->is($reference, 'settlement');
    foreach ([1, 2] as $attempt) {
        $this->postJson('/saas/midtrans', $this->midtrans->message($reference))->assertOk();
    }
    expect(DB::table('sn_deliveries')->sole())->event->toBe('saas.plan.activated')->status->toBe('sent');
    Mail::assertSentCount(1);
    Mail::assertSent(Letter::class, fn (Letter $letter) => $letter->hasTo('ana@example.com'));
});
