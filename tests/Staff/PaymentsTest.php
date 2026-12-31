<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Staff\StaffPermission;
use Sunrice\Saas\Workspaces\Role;

/** Payments that staff look at. */
beforeEach(function () {
    $this->travelTo('2027-01-10 09:00');
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    billing();
    $this->ana = user('Ana');
    $this->payment = payment($this->ana, proof: picture());
    $this->rina = staff('Rina', 'saas.payments.view', 'saas.payments.review');
    $this->decide = fn (string $what, array $form = [], ?Payment $payment = null): TestResponse => $this->post('/admin/saas/payments/'.($payment ?? $this->payment)->id."/{$what}", $form);
    $this->actingAs($this->rina);
});

it('approves: the plan, a line in the log and one mail, to the owner', function () {
    admit(user('Adam'), workspaces()->create($this->ana, 'Bakery'), Role::Admin);
    ($this->decide)('approve', ['note' => 'Thank you!', 'amount' => 1, 'plan' => 9])->assertSessionHasNoErrors()->assertSessionHas('success');

    $payment = $this->payment->refresh();
    expect([$payment->status, $payment->reviewed_by, $payment->details['message'], $payment->reviewed_at->toDateString()])->toBe([PaymentStatus::Paid, $this->rina->id, 'Thank you!', '2027-01-10'])
        ->and(Subscription::query()->sole()->only(['user_id', 'invoice_id']))->toBe(['user_id' => $this->ana->id, 'invoice_id' => $payment->invoice_id])
        ->and(Storage::disk('local')->exists($payment->proof_path))->toBeTrue(); // It shows why.
    $line = Activity::query()->where('subject_type', 'payment')->sole();
    expect([$line->user_name, $line->note(), $line->subject_id])->toBe(['Rina', 'Thank you!', (string) $payment->id]);
    Notification::assertSentToTimes($this->ana, PaymentMail::class, 1);
    Notification::assertCount(1);

    ($this->decide)('approve')->assertSessionHasErrors('note');
    ($this->decide)('reject', ['note' => 'Not there'])->assertSessionHasErrors('note');
    expect($payment->refresh()->status)->toBe(PaymentStatus::Paid)->and(Subscription::query()->sole()->ends_at->toDateString())->toBe('2027-02-10');
    Notification::assertCount(1);
});

it('rejects with a note, keeps no proof, and lets them try again', function () {
    foreach ([[], ['note' => ''], ['note' => '...'], ['note' => ['x']], ['note' => str_repeat('a', 501)]] as $form) {
        ($this->decide)('reject', $form)->assertSessionHasErrors('note');
    }
    ($this->decide)('reject', ['note' => 'We see no transfer.'])->assertSessionHasNoErrors();

    $payment = $this->payment->refresh();
    expect([$payment->status, $payment->proof_path, $payment->details['message']])->toBe([PaymentStatus::Failed, null, 'We see no transfer.'])
        ->and(Storage::disk('local')->allFiles())->toBe([])->and(Subscription::query()->count())->toBe(0)->and(Invoice::query()->sole()->status)->toBe(InvoiceStatus::Open);
    Notification::assertSentToTimes($this->ana, PaymentMail::class, 1);
    ($this->decide)('approve')->assertSessionHasErrors('note');

    $this->actingAs($this->ana, 'account')->get("/app/invoices/{$payment->invoice_id}")->assertInertia(fn (Page $page) => $page->where('payment.message', 'We see no transfer.')->where('takesProof', true));
    $this->post("/app/invoices/{$payment->invoice_id}/proof", ['proof' => picture()])->assertSessionHasNoErrors();
    $this->actingAs($this->rina, 'web');
    ($this->decide)('approve', [], Payment::query()->latest('id')->first())->assertSessionHasNoErrors();
    expect(Subscription::query()->count())->toBe(1);
});

it('needs the permission to look, another one to decide, and nothing else opens it', function () {
    $sue = staff('Sue', ...array_diff(array_map(fn ($permission) => $permission->value, StaffPermission::cases()), ['saas.payments.view', 'saas.payments.review']));
    $lea = staff('Lea', 'saas.payments.view');
    $page = "/admin/saas/payments/{$this->payment->id}";
    foreach (['/admin/saas/payments', $page, "{$page}/proof", '/admin/saas/payments/999/proof'] as $url) {
        $this->actingAs($sue)->get($url)->assertForbidden();
        $this->actingAs($this->ana)->get($url)->assertForbidden();
        str_contains($url, '999') || $this->actingAs($lea)->get($url)->assertOk();
    }
    $this->actingAs($lea)->get($page)->assertInertia(fn (Page $page) => $page->component('Saas/Payments/Show')->where('may', ['review' => false, 'refund' => false, 'invoices' => false, 'customers' => false])->where('payment.proof', 'picture')->where('customer.name', 'Ana'));
    foreach ([$sue, $lea, $this->ana] as $person) {
        $this->actingAs($person);
        ($this->decide)('approve')->assertForbidden();
        ($this->decide)('reject', ['note' => 'No'])->assertForbidden();
    }
    $this->app['auth']->forgetGuards();
    $this->get("{$page}/proof")->assertRedirect('/admin/login');
    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Review);
});

it('is never about their own payment, also not for a super admin or as a colleague', function () {
    $this->artisan('migrate')->assertSuccessful();
    $sari = user('Sari')->assignRole('super-admin');
    $own = payment($sari, proof: picture());
    foreach ([$sari, $this->rina] as $as) {
        $this->actingAs($sari);
        $as->is($sari) || $this->post("/admin/users/{$as->id}/actions/impersonate")->assertSessionHasNoErrors();
        expect(auth()->id())->toBe($as->id);
        ($this->decide)('approve', [], $own)->assertSessionHasErrors('reason');
        ($this->decide)('reject', ['note' => 'No'], $own)->assertSessionHasErrors('reason');
    }
    expect($own->refresh()->status)->toBe(PaymentStatus::Review)->and(Subscription::query()->count())->toBe(0);
});

it('approves nothing that no proof was sent for, or whose invoice went on', function (Closure $spoil, bool $review) {
    $payment = $spoil($this->payment);
    ($this->decide)('approve', [], $payment)->assertSessionHasErrors('note');
    expect(Subscription::query()->count())->toBe(0)->and($payment->refresh()->status)->toBe($review ? PaymentStatus::Review : PaymentStatus::Pending);
    Notification::assertNothingSent();
})->with([
    'no proof' => [fn () => payment(user('Ben')), false],
    'another amount' => [function (Payment $payment): Payment {
        DB::table('saas_payments')->update(['amount' => 1]);

        return $payment;
    }, true],
    'a void invoice' => [function (Payment $payment): Payment {
        DB::table('saas_invoices')->update(['status' => 'void']);

        return $payment;
    }, true],
]);

it('puts first what waits, the oldest on top, and finds one by its customer or number', function () {
    payment(user('Ben'));
    payment(user('Cas'), proof: picture());
    payment(user('Dea'));
    $this->payment->forceFill(['updated_at' => now()->addMinute()])->save(); // Ana sent hers after Cas.
    $rows = function (string $query = ''): array {
        $found = [];
        $this->get("/admin/saas/payments{$query}")->assertOk()->assertInertia(function (Page $page) use (&$found): void {
            $found = array_column(array_column($page->toArray()['props']['payments']['rows'], 'customer'), 'name');
        });

        return $found;
    };
    expect($rows())->toBe(['Cas', 'Ana'])->and($rows('?status=pending'))->toBe(['Dea', 'Ben'])->and($rows('?search=cas%40example'))->toBe(['Cas'])
        ->and($rows('?search=2027/0002&status=pending'))->toBe(['Ben'])->and($rows('?search=%25'))->toBe([]);
    $this->travelTo('2027-02-01 09:00'); // The day is when it was sent, not today.
    $this->get('/admin/saas/payments')->assertInertia(fn (Page $page) => $page->where('payments.rows.0.day', '2027-01-10')->where('payments.rows.1.day', '2027-01-10'));
    $this->get('/admin/saas/payments?status=x')->assertSessionHasErrors('status');
});

it('keeps that order from page to page, each payment once', function () {
    $new = fn (string $status, int $minutes): int => DB::table('saas_payments')->insertGetId([
        'invoice_id' => $this->payment->invoice_id, 'method' => 'transfer', 'reference' => "r{$status}{$minutes}", 'status' => $status, 'amount' => 1, 'currency' => 'IDR', 'details' => '{}',
        'reviewed_at' => $status === 'failed' ? now() : null, 'updated_at' => now()->addMinutes($minutes), 'created_at' => now(),
    ]);
    $waits = [$this->payment->id];
    $others = [];
    foreach (range(1, 30) as $i) {
        array_unshift($others, $new($i % 2 ? 'paid' : 'failed', $i));
        $waits[$i] = $new('review', 100 - $i);
        $new('pending', $i); // Nothing came of it.
    }
    $all = [$waits[0], ...array_reverse(array_slice($waits, 1)), ...$others];
    $page = fn (int $number): array => $this->get("/admin/saas/payments?page={$number}")->assertOk()->inertiaProps('payments');

    foreach ([1, 2, 3, 4] as $number) {
        expect(array_column($page($number)['rows'], 'id'))->toBe(array_slice($all, ($number - 1) * 25, 25));
    }
    expect([$page(2)['total'], $page(2)['pages'], $page(3)['next'], $page(PHP_INT_MAX)['rows']])->toBe([61, 3, null, []]);
});

it('tells on the dashboard how many wait, only who may decide', function () {
    expect(notice($this->rina))->toBe('1 payment waits for you to look at it.')->and(notice(staff('Lea', 'saas.payments.view')))->toBeNull();
    $this->actingAs($this->rina);
    ($this->decide)('approve')->assertSessionHasNoErrors();
    expect(notice($this->rina))->toBeNull();
});

it('says what they have now, and that this comes in its place', function () {
    Subscriptions::start($this->ana->id, product(['sites' => 9], ['name' => 'Gift']), Interval::Month);
    $this->get("/admin/saas/payments/{$this->payment->id}")->assertInertia(fn (Page $page) => $page->where('has', ['name' => 'Gift', 'status' => 'active', 'held' => true, 'end' => '2027-02-10']));
});

it('sends a PDF only as a download', function () {
    $pdf = payment(user('Ben'), proof: UploadedFile::fake()->createWithContent('x.jpg', "%PDF-1.4\n<script>"));
    $this->get("/admin/saas/payments/{$pdf->id}")->assertInertia(fn (Page $page) => $page->where('payment.proof', 'pdf'));
    $this->get("/admin/saas/payments/{$pdf->id}/proof")->assertOk()->assertHeader('Content-Type', 'application/pdf')->assertHeader('Content-Disposition', 'attachment; filename=INV-2027-0002.pdf')->assertHeader('X-Content-Type-Options', 'nosniff');
});

it('goes on with billing turned off', function () {
    billing(['billing' => false]);
    ($this->decide)('approve')->assertSessionHasNoErrors();
    expect(Activity::query()->where('subject_type', 'payment')->sole()->note())->toBe('The money is there.'); // Without a note there is a reason too.
    $this->get('/admin/saas/payments')->assertOk();
    expect(Subscription::query()->count())->toBe(1);
});

it('says in the mail what came of it, in the language of the panel and as text', function (string $locale, string $what, array $says) {
    app()->setLocale($locale);
    config(['sunrice-admin.locale' => $locale]);
    DB::table('saas_invoices')->update(['product' => json_encode(['name' => 'Studio [x](https://evil.example)', 'includes' => ['sites' => 5]])]);
    ($this->decide)($what, ['note' => "Line *one*\nLine [two](https://evil.example)"])->assertSessionHasNoErrors();
    $mail = Notification::sent($this->ana, PaymentMail::class)->sole();
    $html = (string) $mail->toMail($this->ana)->render();
    foreach ([...$says, 'Line *one*', '/app/invoices/'.$this->payment->invoice_id] as $said) {
        expect(html_entity_decode($html))->toContain($said);
    }
    expect($html)->not->toContain('href="https://evil.example')->not->toContain('<em>')->and($mail->shouldSend($this->ana))->toBeTrue();
    DB::table('saas_payments')->update(['status' => 'review']);
    expect($mail->shouldSend($this->ana))->toBeFalse();
})->with([
    ['en', 'approve', ['We received', 'INV/2027/0001', '10 February 2027']], ['en', 'reject', ['We could not accept your payment', 'Open the invoice to send another proof.']],
    ['id', 'approve', ['sudah kami terima. Terima kasih', '10 Februari 2027']], ['id', 'reject', ['belum bisa kami terima', 'Buka invoice untuk mengirim bukti baru.']],
]);

it('counts the search across payment tabs before paging and only for payment readers', function () {
    payment(user('Ben'));
    $url = '/admin/saas/payments?search=Ana&status=pending&page=2';
    $this->get($url)->assertInertia(fn (Page $page) => $page
        ->where('counts.review', 1)->where('counts.all', 1)->where('counts.pending', 0)
        ->where('counts.paid', 0)->where('counts.back', 0)->where('counts.refunded', 0)->where('counts.failed', 0)
        ->where('payments.total', 0));
    $this->actingAs(staff('Ada', 'saas.invoices.view'))->get($url)->assertForbidden();
});
