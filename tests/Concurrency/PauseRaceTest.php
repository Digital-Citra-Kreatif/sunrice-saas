<?php

declare(strict_types=1);

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Renewals;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Pause;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\Tick;
use Sunrice\Saas\Staff\StaffChanges;

/* saas:on moves the dates of somebody while another one does, or while the plan or a limit is changed. */
beforeEach(function () {
    $this->olga = user('olga', ['email' => 'olga@race.example.com']);
    Subscriptions::start($this->olga->id, product(['sites' => 5]), Interval::Month)
        ->forceFill(['starts_at' => now()->subDays(40), 'ends_at' => now()->subDays(7), 'paused_at' => now()->subDays(10)])->save();
    override($this->olga, 'sites', 9, now()->subDays(8));
    DB::table('saas_overrides')->where('user_id', $this->olga->id)->update(['paused_at' => now()->subDays(10)]);
    $this->end = fn () => app(Pause::class)->end() === 0 ?: throw new RuntimeException('It failed for somebody.');
    /** The days that are left of the plan and of the limit. */
    $this->left = fn (): array => array_map(
        fn (mixed $end): int => (int) round(now()->startOfDay()->diffInDays($end)),
        [Subscription::query()->firstWhere('user_id', $this->olga->id)->ends_at->startOfDay(), Carbon::parse(DB::table('saas_overrides')->where('user_id', $this->olga->id)->value('expires_at'))->startOfDay()],
    );
    $this->lines = fn (): int => DB::table('sunrice_activity')->where('subject_type', 'customer')->where('subject_id', (string) $this->olga->id)->count();
});

afterEach(function () {
    if ($this->app !== null) {
        DB::table('sunrice_activity')->where('subject_type', 'customer')->delete();
    }
});

it('moves them once when it runs four times at the same moment, and the tick too', function () {
    $tick = fn () => app(Tick::class)->run()[1] === 0 ?: throw new RuntimeException('It failed for somebody.');
    $results = $this->race('users', $this->olga->id, [...array_fill(0, 4, $this->end), $tick, $tick]);

    expect($results)->each->toBe('ok')->and(($this->left)())->toBe([3, 2])->and(($this->lines)())->toBe(2);
});

it('moves them once when the customer or staff change something meanwhile', function (string $who) {
    $rina = staff('Rina', 'saas.customers.dates', 'saas.customers.overrides');
    $rina->forceFill(['email' => 'rina@race.example.com'])->save();
    $version = Subscription::version(Subscription::query()->firstWhere('user_id', $this->olga->id));
    [$change, $left] = match ($who) {
        'customer' => [fn () => app(OwnPlan::class)->change($this->olga, 'cancel', ['version' => $version]), [3, 2]],
        'staff, the end' => [fn () => app(StaffChanges::class)->plan($rina, $this->olga, 'dates', ['until' => Calendar::day(now()->addDays(30)), 'version' => $version, 'reason' => 'A race']), [30, 2]],
        'staff, the limit' => [fn () => app(StaffChanges::class)->override($rina, $this->olga, ['key' => 'sites', 'to' => 'number', 'value' => 8, 'until' => Calendar::day(now()->addDays(20)), 'reason' => 'A race']), [3, 20]],
    };

    $results = $this->race('users', $this->olga->id, [$this->end, $change, $this->end]);

    // Who saw the plan before it was moved is asked to look again.
    expect([$results[0], $results[2]])->toBe(['ok', 'ok'])->and($results[1])->toBeIn($who === 'staff, the limit' ? ['ok'] : ['ok', ValidationException::class])
        ->and(($this->left)())->toBe($results[1] === 'ok' ? $left : [3, 2])
        ->and(DB::table('saas_overrides')->whereNotNull('paused_at')->count() + Subscription::query()->whereNotNull('paused_at')->count())->toBe(0);
})->with(['customer', 'staff, the end', 'staff, the limit']);

it('moves what was changed just before, as it is by then', function () {
    $results = $this->raceAfter('users', $this->olga->id, function (): void {
        Subscriptions::end($this->olga->id);
        DB::table('saas_overrides')->where('user_id', $this->olga->id)->update(['value' => 7, 'paused_at' => null, 'expires_at' => now()->addDays(20)]);
    }, array_fill(0, 3, $this->end));

    expect($results)->each->toBe('ok')->and(($this->left)())->toBe([3, 20])->and(($this->lines)())->toBe(0)
        ->and(Subscription::query()->firstWhere('user_id', $this->olga->id)->status->value)->toBe('ended');
});

it('moves the last day of an invoice once, whatever is done with it at that moment', function (string $table, bool $paid) {
    raceBilling();
    Notification::fake();
    $invoice = invoice($this->olga);
    $payment = Transfers::begin($invoice);
    DB::table('saas_invoices')->where('id', $invoice->id)->update(['due_at' => now('UTC')->subDays(35), 'paused_at' => now('UTC')->subDays(38)]);
    $results = $this->race($table, $table === 'users' ? $this->olga->id : $invoice->id, [
        $this->end, $this->end, fn () => Renewals::run() === 0 || throw new RuntimeException('It failed for somebody.'), $this->end,
        ...($paid ? [fn () => SettlePayment::run($payment->id)] : []),
    ]);

    $invoice = Invoice::query()->findOrFail($invoice->id);
    expect($results)->each->toBe('ok')->and($invoice->status->value)->toBe($paid ? 'paid' : 'open')
        ->and(($this->left)()[1])->toBe(2)->and($invoice->paused_at !== null && ! $paid)->toBeFalse();
    $paid || expect(Calendar::day($invoice->due_at))->toBe(Calendar::day(now()->addDays(3)));
})->with(['users', 'saas_invoices'])->with(['not paid' => false, 'paid' => true]);
