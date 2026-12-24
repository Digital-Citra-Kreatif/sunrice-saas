<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Workbench\App\Models\User;

/** Turning the app single tenant with customers who pay (SPEC 2.3). */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']);
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    $this->tick = function (string ...$moments): void {
        foreach ($moments as $moment) {
            ($this->at)($moment);
            $this->artisan('saas:tick')->assertSuccessful();
        }
    };
    ($this->at)('2027-04-01 09:00');
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    billing();
    $this->ana = user('Ana');
    $this->studio = product(['sites' => 5], ['monthly_price' => 90_000]);
    $this->large = product(['sites' => 9], ['name' => 'Large', 'monthly_price' => 200_000]);
    $this->order = fn (User $user, ?Product $product = null, ?Subscription $renews = null): Payment => Transfers::begin(Invoices::issue($user->id, ($product ?? $this->studio)->id, Interval::Month, renews: $renews));
    $this->buy = fn (User $user): bool => SettlePayment::run(($this->order)($user)->id);
    $this->plan = fn (?User $of = null): Subscription => Subscription::query()->firstWhere('user_id', ($of ?? $this->ana)->id);
    $this->open = fn (): Invoice => Invoice::query()->where('status', InvoiceStatus::Open)->sole();
    /** What a command says, and whether it went well. */
    $this->run = function (string $command): array {
        $ok = Artisan::call($command) === 0;

        return [(string) preg_replace(['/\.{3,}/', '/\s+/'], ['', ' '], Artisan::output()), $ok];
    };
    $this->turn = fn (bool $on) => config(['sunrice-saas.multi_tenant' => $on]);
    $this->off = function (string $moment): void {
        ($this->at)($moment);
        ($this->turn)(false);
        expect(($this->run)('saas:off')[1])->toBeTrue();
    };
    $this->on = function (string $moment): void {
        ($this->at)($moment);
        ($this->turn)(true);
        expect(($this->run)('saas:on')[1])->toBeTrue();
    };
    $this->rows = fn (): array => array_map(fn (string $table): array => DB::table($table)->orderBy('id')->get()->map(fn (object $row): array => (array) $row)->all(), ['saas_subscriptions', 'saas_invoices', 'saas_payments', 'sunrice_activity']);
});

it('lists who pays, and goes on only for who says how many that are', function () {
    ($this->buy)($this->ana);
    ($this->buy)($ben = user('Ben'));
    SettlePayment::run(($this->order)($ben, renews: ($this->plan)($ben))->id); // He paid for May too.
    ($this->order)(user('Cas'));
    Subscriptions::start(user('Dea')->id, $this->studio, Interval::Month); // Staff gave it.
    ($this->buy)($eli = user('Eli'));
    Subscriptions::end($eli->id);
    $rows = ($this->rows)();

    [$said, $ok] = ($this->run)('saas:off --dry-run');
    expect($ok)->toBeTrue()->and($said)->toContain('Paying customers 2', 'Ana <ana@example.com> Studio, until 2027-05-01', 'Ben <ben@example.com> Studio, until 2027-06-01', 'Invoices still to be paid, which nobody can until it is on again 1', 'Proofs of payment that wait for an answer 0', '--paying=2')
        ->not->toContain('dea@')->not->toContain('cas@')->not->toContain('eli@');
    foreach (['saas:off', 'saas:off --paying=1', 'saas:off --paying=3', 'saas:off --paying=02', 'saas:off --paying=', 'saas:off --paying=all'] as $command) {
        [$said, $ok] = ($this->run)($command);
        expect($ok)->toBeFalse()->and($said)->toContain('Nothing was changed')->not->toContain('SUNRICE_MULTI_TENANT=false');
    }
    [$said, $ok] = ($this->run)('saas:off --paying=2');
    expect($ok)->toBeTrue()->and($said)->toContain('SUNRICE_MULTI_TENANT=false')->and(($this->rows)())->toBe($rows);
});

it('asks nothing when nobody pays, and does not take another number', function () {
    expect(($this->run)('saas:off')[1])->toBeTrue()->and(($this->run)('saas:off --paying=0')[1])->toBeTrue()->and(($this->run)('saas:off --paying=1')[1])->toBeFalse();
});

it('refuses while a proof waits, whatever number is given', function () {
    $payment = ($this->order)($this->ana);
    Transfers::submit($payment->invoice, picture());
    foreach (['saas:off', 'saas:off --paying=0'] as $command) {
        [$said, $ok] = ($this->run)($command);
        expect($ok)->toBeFalse()->and($said)->toContain('wait for an answer to a proof of payment: 1');
    }
    expect(($this->run)('saas:off --dry-run')[1])->toBeTrue();
    SettlePayment::run($payment->id);
    expect(($this->run)('saas:off --paying=1')[1])->toBeTrue();

    // Turned off all the same: their days have to pause, so that is done, and it says what is left.
    Transfers::submit(($this->order)(user('Ben'))->invoice, picture());
    ($this->turn)(false);
    [$said, $ok] = ($this->run)('saas:off');
    expect($ok)->toBeTrue()->and($said)->toContain('Paying customers 1', 'staff can\'t answer them while it is off')->and(($this->plan)()->paused_at)->not->toBeNull();
});

it('names twenty of them, and all with -v', function () {
    foreach (range(1, 22) as $i) {
        $plan = Subscriptions::start(user(sprintf('Kim %02d', $i))->id, $this->studio, Interval::Month);
        $plan->forceFill(['invoice_id' => ($invoice ??= invoice($this->ana))->id])->save();
    }
    expect(($this->run)('saas:off --dry-run')[0])->toContain('Kim 20', 'And more, shown with -v 2')->not->toContain('Kim 21')
        ->and(($this->run)('saas:off --dry-run -v')[0])->toContain('Kim 22')->not->toContain('And more');
});

it('gives an open invoice as many days again as it had, also of who has no plan yet', function () {
    $first = ($this->order)($this->ana)->invoice; // until 8 April
    [$due, $line] = [$first->due_at, $first->only(['number', 'total', 'issued_at'])];
    ($this->off)('2027-04-03 12:00');
    expect($first->refresh()->paused_at)->not->toBeNull()->and(($this->run)('saas:off')[0])->toContain('Paused already, since 2027-04-03 Plans: 0, limits: 0, invoices: 1');
    ($this->at)('2027-09-01 12:00');
    ($this->turn)(true);
    // Before saas:on: nothing makes it void, and the pages have the day as it will be.
    $this->artisan('saas:tick')->assertSuccessful();
    expect(($this->open)()->id)->toBe($first->id)->and(Paper::row($first->refresh())['due'])->toBe('2027-09-06')->and($first->due_at)->toEqual($due);
    $this->actingAs($this->ana, 'account')->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('invoice.due', '2027-09-06'));
    expect(($this->run)('saas:on')[0])->toContain('Paused since 2027-04-03, plans: 0, limits: 0, invoices: 1');

    expect(Calendar::day($first->refresh()->due_at))->toBe('2027-09-06')->and($first->paused_at)->toBeNull()->and($first->only(['number', 'total', 'issued_at']))->toEqual($line);
    $rows = ($this->rows)();
    ($this->run)('saas:on');
    ($this->tick)('2027-10-06 12:00'); // Thirty days after it.
    expect(($this->rows)())->toBe($rows);
    ($this->tick)('2027-10-07 12:00');
    expect($first->refresh()->status)->toBe(InvoiceStatus::Void);
});

it('keeps every day that was paid, also early, and the invoices as they were', function () {
    ($this->buy)($this->ana); // until 1 May
    ($this->tick)('2027-04-25 09:00');
    SettlePayment::run(Transfers::last(($this->open)())->id); // until 1 June
    ($this->tick)('2027-04-27 11:00'); // saas:off counts from the last one.
    ($this->off)('2027-04-27 12:00');
    ($this->tick)('2027-08-05 11:00');
    ($this->on)('2027-08-05 12:00'); // a hundred days
    expect(Calendar::day(($this->plan)()->ends_at))->toBe('2027-08-09')->and(Calendar::day(($this->plan)()->paid_until))->toBe('2027-08-09');
    ($this->tick)('2027-08-10 00:05');
    $plan = ($this->plan)();
    expect([Calendar::day($plan->ends_at), $plan->status->value, $plan->next_invoice_id])->toBe(['2027-09-09', 'active', null])
        ->and(Invoice::query()->where('status', InvoiceStatus::Paid)->count())->toBe(2)->and(Invoice::query()->count())->toBe(2);
});

it('makes no invoice and sends no mail for a plan that is paused', function () {
    ($this->buy)($this->ana);
    ($this->off)('2027-04-20 12:00');
    Notification::fake();
    ($this->at)('2027-07-20 12:00');
    ($this->turn)(true);
    $this->artisan('saas:tick')->assertSuccessful();
    expect(Invoice::query()->count())->toBe(1);
    ($this->run)('saas:on');
    ($this->tick)('2027-07-23 12:00');
    expect(Invoice::query()->count())->toBe(1); // Eleven days were left.
    Notification::assertNothingSent();
    ($this->tick)('2027-07-24 12:00');
    expect(Calendar::day(($this->open)()->due_at))->toBe('2027-07-31');
});

it('gives the credit of an upgrade that waited as if there had been no pause', function () {
    ($this->buy)($this->ana);
    ($this->at)('2027-04-11 09:00');
    $upgrade = ($this->order)($this->ana, $this->large);
    expect($upgrade->invoice->credit)->toBe(60_000);
    ($this->off)('2027-04-11 12:00');
    ($this->on)('2027-06-11 12:00');
    SettlePayment::run($upgrade->id);
    expect(Calendar::day(($this->plan)()->ends_at))->toBe('2027-07-11')->and($upgrade->invoice->refresh()->worth)->toBe(200_000);
});

it('moves the day of their invoice too when somebody changes the plan before saas:on', function () {
    ($this->buy)($this->ana);
    ($this->at)('2027-04-28 09:00');
    $upgrade = ($this->order)($this->ana, $this->large)->invoice; // until 5 May
    ($this->off)('2027-04-28 12:00');
    ($this->at)('2027-06-28 12:00');
    ($this->turn)(true);
    Subscriptions::next($this->ana->id, product(['sites' => 1], ['name' => 'Free', 'monthly_price' => 0]), Interval::Month);
    Subscriptions::next($this->ana->id);
    expect($upgrade->refresh()->paused_at)->toBeNull()->and(Calendar::day($upgrade->due_at))->toBe('2027-07-05');
    $this->artisan('saas:tick')->assertSuccessful();
    expect(($this->open)()->id)->toBe($upgrade->id); // They have to choose, not the scheduler.
    ($this->run)('saas:on');
    expect(Calendar::day($upgrade->refresh()->due_at))->toBe('2027-07-05');
});

it('settles a payment that was approved before saas:on', function () {
    $payment = ($this->order)($this->ana);
    ($this->off)('2027-04-03 12:00');
    ($this->at)('2027-05-03 12:00');
    ($this->turn)(true);
    expect(SettlePayment::run($payment->id))->toBeTrue()->and(Calendar::day(($this->plan)()->ends_at))->toBe('2027-06-03')->and(($this->run)('saas:on')[0])->not->toContain('Paused');

    // It is paid, so the next time leaves it alone.
    $invoice = $payment->invoice->refresh()->getAttributes();
    ($this->tick)('2027-05-10 11:00');
    ($this->off)('2027-05-10 12:00');
    ($this->on)('2027-05-20 12:00');
    expect(Calendar::day(($this->plan)()->ends_at))->toBe('2027-06-13')->and($payment->invoice->refresh()->getAttributes())->toBe($invoice)->and(Paper::row($payment->invoice)['due'])->toBe('2027-04-08');
});

it('changes the last day of an invoice in no other way', function () {
    $invoice = invoice($this->ana);
    expect(fn () => $invoice->forceFill(['due_at' => now()->addYear()])->save())->toThrow(LogicException::class);
});
