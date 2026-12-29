<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\Tick;
use Sunrice\Saas\Staff\StaffChanges;

/* What a customer does with their own plan while they do it twice, or staff or the tick do something too. */
beforeEach(function () {
    $this->olga = user('olga', ['email' => 'olga@race.example.com']);
    $this->studio = product(['sites' => 5], ['monthly_price' => 100, 'trial_days' => 14]);
    $this->free = product(['sites' => 2], ['name' => 'Free', 'monthly_price' => 0, 'used_at' => now()]);
    /** As it was sent by a page that was loaded now. */
    $this->ask = function (string $what, ?int $product = null): Closure {
        $form = ['version' => Subscription::version(Subscription::query()->where('user_id', $this->olga->id)->first()), 'product' => $product, 'interval' => 'month'];

        return fn () => app(OwnPlan::class)->change($this->olga, $what, $form);
    };
    $this->plan = fn (): ?Subscription => Subscription::query()->where('user_id', $this->olga->id)->first();
});

afterEach(function () {
    if (isset($this->olga)) {
        DB::table('sunrice_activity')->where('subject_type', 'customer')->delete();
    }
});

it('issues one invoice when the same purchase arrives concurrently', function () {
    raceBilling();
    $buy = ($this->ask)('buy', $this->studio->id);
    expect($this->race('users', $this->olga->id, [$buy, $buy, $buy]))->toBe(['ok', 'ok', 'ok']);
    $invoice = DB::table('saas_invoices')->where('user_id', $this->olga->id)->sole();
    expect(DB::table('saas_payments')->where('invoice_id', $invoice->id)->count())->toBe(1)
        ->and(($this->plan)())->toBeNull();
});

it('gives one trial to who asks for ten at the same moment', function () {
    $other = product(['sites' => 9], ['name' => 'Other', 'monthly_price' => 100, 'trial_days' => 30]);
    $asks = array_map(fn (int $i): Closure => ($this->ask)('trial', $i % 2 === 0 ? $this->studio->id : $other->id), range(1, 10));

    $results = $this->race('users', $this->olga->id, $asks);

    expect(array_count_values($results))->toEqual(['ok' => 1, ValidationException::class => 9])
        ->and(DB::table('sunrice_activity')->where('subject_id', (string) $this->olga->id)->count())->toBe(1);
});

it('takes the last of what was seen, or refuses it, when staff change the plan at that moment', function () {
    Subscriptions::start($this->olga->id, $this->studio, Interval::Month);
    $rina = staff('Rina', 'saas.customers.status');
    $rina->forceFill(['email' => 'rina@race.example.com'])->save();
    $version = Subscription::version(($this->plan)());

    $results = $this->race('users', $this->olga->id, [
        ($this->ask)('cancel'), ($this->ask)('next', $this->free->id),
        fn () => app(StaffChanges::class)->plan($rina, $this->olga, 'status', ['to' => 'ended', 'version' => $version, 'reason' => 'A race']),
    ]);

    expect(array_count_values($results))->toEqual(['ok' => 1, ValidationException::class => 2]);
});

it('cannot be undone once the tick has ended it', function () {
    Subscriptions::start($this->olga->id, $this->studio, Interval::Month);
    Subscriptions::next($this->olga->id, cancel: true);
    ($this->plan)()->forceFill(['ends_at' => now()->subMinutes(5)])->save();

    $results = $this->race('users', $this->olga->id, [($this->ask)('keep'), fn () => app(Tick::class)->run(), ($this->ask)('keep')]);

    expect($results)->toBe([ValidationException::class, 'ok', ValidationException::class])->and(($this->plan)()->status->value)->toBe('ended');
});

it('gives a plan as staff have it at that moment', function (Closure $given, Closure $ask, string $status, array $edit) {
    $given->call($this);
    $ask = $ask->call($this);

    DB::transaction(function () use ($ask, $edit): void {
        $prices = fn (): array => [$this->free->fresh()->monthly_price, $this->studio->fresh()->monthly_price];
        expect($prices())->toBe([0, 100]);
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        DB::connection('second')->table('saas_products')->update([...$edit, 'includes' => '{"sites":50}']);
        expect($prices())->toBe([0, 100]); // still the old moment
        try {
            $ask();
        } catch (ValidationException) {
        }
    });

    expect(Saas::for($this->olga)->limit('sites'))->not->toBe(50)->and(($this->plan)()?->status->value ?? 'none')->toBe($status);
})->with([
    'who takes it' => [fn () => null, fn () => ($this->ask)('start', $this->free->id), 'none', ['monthly_price' => 500]],
    'who takes it when it is retired' => [fn () => null, fn () => ($this->ask)('start', $this->free->id), 'none', ['active' => false]],
    'who tries one that is retired' => [fn () => null, fn () => ($this->ask)('trial', $this->studio->id), 'none', ['active' => false]],
    'who tries one that has no trial any more' => [fn () => null, fn () => ($this->ask)('trial', $this->studio->id), 'none', ['trial_days' => 0]],
    'who has it, at the end of the period' => [
        fn () => Subscriptions::start($this->olga->id, $this->free, Interval::Month)->forceFill(['ends_at' => now()->subMinutes(5)])->save(),
        fn () => fn () => Subscriptions::expire($this->olga->id), 'grace', ['monthly_price' => 500],
    ],
]);

it('gives a trial of as many days, and with as much, as it has at that moment', function () {
    $ask = ($this->ask)('trial', $this->studio->id);

    DB::transaction(function () use ($ask): void {
        expect($this->studio->fresh()->trial_days)->toBe(14);
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        DB::connection('second')->table('saas_products')->where('id', $this->studio->id)->update(['trial_days' => 3, 'includes' => '{"sites":7}']);
        $ask();
    });

    expect(($this->plan)()->ends_at->lessThan(now()->addDays(4)->endOfDay()))->toBeTrue()->and(Saas::for($this->olga)->limit('sites'))->toBe(7);
});
