<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\Tick;
use Sunrice\Saas\Staff\Products;
use Sunrice\Saas\Staff\StaffChanges;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/* What staff do with plans while a colleague, the customer or the tick does something too. */
beforeEach(function () {
    $this->olga = user('olga', ['email' => 'olga@race.example.com']);
    override($this->olga, 'workspaces', 3);
    $this->bakery = workspaces()->create($this->olga, 'Race bakery');
    $this->studio = product(['sites' => 5]);
    $this->rina = staff('Rina', 'saas.customers.plan', 'saas.customers.dates', 'saas.customers.status', 'saas.products.create', 'saas.products.update', 'saas.products.delete');
    $this->rina->forceFill(['email' => 'rina@race.example.com'])->save();
    $this->actingAs($this->rina);
    $this->version = fn (): string => Subscription::version(Subscription::query()->where('user_id', $this->olga->id)->first());
    $this->lines = fn (): int => DB::table('sunrice_activity')->where('user_id', $this->rina->id)->count();
});

afterEach(function () {
    if (isset($this->rina)) {
        DB::table('sunrice_activity')->where('user_id', $this->rina->id)->orWhere('subject_type', 'customer')->delete();
    }
});

it('makes the change of one of ten colleagues who look at the same plan', function (bool $has) {
    $has && Subscriptions::start($this->olga->id, $this->studio, Interval::Month);
    $version = ($this->version)();
    $products = array_map(fn (int $i): int => product(['sites' => 10 + $i], ['name' => "P{$i}"])->id, range(1, 10));

    $results = $this->race('users', $this->olga->id, array_map(fn (int $id) => fn () => app(StaffChanges::class)->plan($this->rina, $this->olga, 'plan', [
        'product' => $id, 'interval' => 'month', 'forever' => false, 'version' => $version, 'reason' => 'A race',
    ]), $products));

    expect(array_count_values($results))->toEqual(['ok' => 1, ValidationException::class => 9])->and(($this->lines)())->toBe(1);
})->with(['with a plan' => true, 'without one' => false]);

it('takes no more out of use than was shown, though the customer adds more at that moment', function () {
    Subscriptions::start($this->olga->id, $this->studio, Interval::Month);
    $small = product(['sites' => 1], ['name' => 'Small']);
    $form = ['product' => $small->id, 'interval' => 'month', 'forever' => false, 'version' => ($this->version)(), 'reason' => 'A race', 'confirmed' => []];

    $results = $this->race('users', $this->olga->id, [
        ...array_map(fn (int $i) => fn () => DB::transaction(fn () => Site::query()->create(['name' => "S{$i}", 'workspace_id' => $this->bakery->id])), range(1, 6)),
        fn () => app(StaffChanges::class)->plan($this->rina, $this->olga, 'plan', $form),
    ]);

    expect(DB::table('sites')->where('workspace_id', $this->bakery->id)->whereNotNull('inactive_reason')->count())->toBe(0)
        ->and(array_diff($results, ['ok', LimitReached::class, ValidationException::class]))->toBe([]);
});

it('ends nothing that staff gave more time, and says so to staff who were too late', function () {
    $plan = Subscriptions::start($this->olga->id, $this->studio, Interval::Month);
    $plan->forceFill(['ends_at' => now()->subMinutes(5)])->save();
    $version = ($this->version)();
    $until = now()->addDays(40)->toDateString();

    $results = $this->race('users', $this->olga->id, [
        fn () => app(StaffChanges::class)->plan($this->rina, $this->olga, 'dates', ['until' => $until, 'version' => $version, 'reason' => 'A race']),
        ...array_fill(0, 3, fn () => app(Tick::class)->run()),
    ]);

    $now = $plan->fresh();
    expect($results[0])->toBeIn(['ok', ValidationException::class])
        ->and([$now->status->value, $now->ends_at->isFuture()])->toBe($results[0] === 'ok' ? ['active', true] : ['grace', false]);
});

it('saves a plan of one of ten colleagues who edit it at once, and loses no copy of a customer', function () {
    $version = Products::form($this->studio->refresh())['version'];
    $results = $this->race('saas_products', $this->studio->id, [
        ...array_map(fn (int $i) => fn () => app(Products::class)->save($this->rina, $this->studio, productForm(['version' => $version, 'includes' => ['sites' => ['value' => 100 + $i]]])), range(1, 10)),
        fn () => Subscriptions::start($this->olga->id, $this->studio, Interval::Month),
    ]);

    expect(array_count_values(array_slice($results, 0, 10)))->toEqual(['ok' => 1, ValidationException::class => 9])->and($results[10])->toBe('ok')
        ->and(($this->lines)())->toBe(1)
        ->and($this->studio->refresh()->used_at)->not->toBeNull()
        ->and(Subscription::query()->where('user_id', $this->olga->id)->sole()->includes['sites'])->toBeIn([5, $this->studio->includes['sites']]);
});

it('deletes no plan that somebody gets at that moment', function () {
    $results = $this->race('saas_products', $this->studio->id, [
        fn () => app(Products::class)->delete($this->rina, $this->studio),
        fn () => Subscriptions::start($this->olga->id, $this->studio, Interval::Month),
    ]);

    expect($results)->toBeIn([['ok', ModelNotFoundException::class], [ValidationException::class, 'ok']])
        ->and(Product::query()->whereKey($this->studio->id)->exists())->toBe($results[1] === 'ok');
});

it('gives a plan to nobody once it is no longer sold', function () {
    $form = ['product' => $this->studio->id, 'interval' => 'month', 'forever' => false, 'version' => 'none', 'reason' => 'A race'];
    $results = $this->raceAfter('users', $this->olga->id, fn () => Product::query()->whereKey($this->studio->id)->update(['active' => false]), [
        fn () => app(StaffChanges::class)->plan($this->rina, $this->olga, 'plan', $form),
    ]);

    expect($results)->toBe([ValidationException::class])->and(User::query()->whereKey($this->olga->id)->exists())->toBeTrue();
});

it('makes no invoice void that is paid at that moment, and lets nobody pay a void one', function (bool $proof, bool $paysFirst) {
    raceBilling();
    Notification::fake();
    Storage::fake('local');
    $payment = payment($this->olga);
    $form = ['product' => $this->studio->id, 'interval' => 'month', 'forever' => true, 'version' => ($this->version)(), 'reason' => 'A race'];
    $give = fn () => app(StaffChanges::class)->plan($this->rina, $this->olga, 'plan', $form);
    $pay = fn () => $proof ? Transfers::submit($payment->invoice, picture()) : (SettlePayment::run($payment->id) || throw new RuntimeException);

    // Both wait for the same lock, mostly in this order. Whichever it is, they agree.
    $wait = fn (Closure $second) => function () use ($second) {
        usleep(150_000);
        $second();
    };

    [$paid, $given] = $this->race('users', $this->olga->id, [$paysFirst ? $pay : $wait($pay), $paysFirst ? $wait($give) : $give]);

    $plan = Subscription::query()->where('user_id', $this->olga->id)->sole();
    $is = [$payment->invoice->refresh()->status, $payment->refresh()->status, $plan->ends_at === null];
    expect($is)->toBe(match (true) {
        $paid !== 'ok' => [InvoiceStatus::Void, $proof ? PaymentStatus::Failed : PaymentStatus::Review, true], // Money that comes after that waits for staff.
        $proof => [InvoiceStatus::Open, PaymentStatus::Review, true],
        default => [InvoiceStatus::Paid, PaymentStatus::Paid, false],
    })->and($given)->toBe($paid === 'ok' && ! $proof ? ValidationException::class : 'ok'); // The plan is another one then.
})->with(['a proof' => true, 'the payment itself' => false])->with(['first' => true, 'second' => false]);
