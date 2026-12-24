<?php

declare(strict_types=1);

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Billing\MidtransException;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Mail\InvoiceMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Tests\Midtrans\FakeMidtrans;
use Workbench\App\Models\User;

/** Billing is on, and still nobody can pay: no paid plan ends for that (SPEC 10.1). */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']);
    $this->rina = staff('Rina', 'saas.customers.view', 'saas.settings.billing');
    $this->buys = function (string $name, string $currency = 'IDR'): void {
        SettlePayment::run(Transfers::begin(Invoices::issue(user($name)->id, product([], ['monthly_price' => 90_000, 'currency' => $currency])->id, Interval::Month))->id);
    };
    ($this->buys)('Olga'); // Until 10 February.
    billing(['midtrans' => true, 'bankTransfer' => false]);
    $this->tick = function (string ...$moments): void {
        foreach ($moments as $moment) {
            app()->forgetScopedInstances();
            $this->travelTo(Carbon::parse($moment, 'Asia/Jakarta'));
            $this->artisan('saas:tick')->assertSuccessful();
        }
    };
    $this->is = function (string $name = 'olga'): array {
        $plan = Subscription::query()->whereIn('user_id', User::query()->where('email', "{$name}@example.com")->select('id'))->sole();

        return [$plan->status, $plan->end() === null ? null : Calendar::day($plan->end())];
    };
    $this->notices = fn (): string => implode(' ', array_column($this->actingAs($this->rina, 'web')->get('/admin')->assertOk()->original->getData()['page']['props']['notices'] ?? [], 'text'));
});

it('ends no plan while the key is missing or wrong, says so, and gives the normal days from when it works', function (Closure $break, Closure $repair, string $why) {
    expect(($this->notices)())->toBe('');
    $break($this);
    Notification::fake();
    ($this->tick)('2027-02-05 09:00');
    expect(($this->notices)())->toContain('customers have no way to pay that works')->toContain($why)->not->toContain('not-a-real');
    ($this->tick)('2027-02-11 00:05', '2027-02-25 09:00', '2027-04-25 09:00');
    expect(($this->is)())->toBe([SubscriptionStatus::Active, '2027-02-10'])->and(Invoice::query()->count())->toBe(1)->and(($this->notices)())->toContain('1 paid plan is over and doesn\'t end, because nobody can pay for the next period.');
    Notification::assertNothingSent();
    $this->get('/admin/saas/customers?show=held')->assertInertia(fn (Page $page) => $page->where('customers.total', 1)->where('holds', true));

    $repair($this);
    ($this->tick)('2027-04-25 09:05');
    expect(($this->is)())->toBe([SubscriptionStatus::Grace, '2027-05-02'])->and(Calendar::day(Invoice::query()->where('status', InvoiceStatus::Open)->sole()->due_at))->toBe('2027-05-02')->and(($this->notices)())->toBe('');
    Notification::assertSentTimes(InvoiceMail::class, 1);

    // And again, now that the days of grace were running: also for less than an hour.
    $break($this);
    ($this->tick)('2027-05-02 23:58', '2027-05-03 00:03');
    $repair($this);
    ($this->tick)('2027-05-03 00:08');
    expect(($this->is)())->toBe([SubscriptionStatus::Grace, '2027-05-10'])->and(Subscription::query()->sole()->grace_days)->toBe(0);
    ($this->tick)('2027-05-11 00:05');
    expect(($this->is)()[0])->toBe(SubscriptionStatus::Ended);
})->with([
    'no key' => [fn () => config(['sunrice-saas.midtrans.server_key' => '']), fn () => config(['sunrice-saas.midtrans.server_key' => FakeMidtrans::KEY]), 'no server key'],
    'the other mode' => [fn () => config(['sunrice-saas.midtrans.sandbox' => false]), fn () => config(['sunrice-saas.midtrans.sandbox' => true]), 'key of the sandbox'],
    'one that Midtrans refuses' => [function ($test): void {
        $test->midtrans->down = 401;
        expect(fn () => MidtransApi::try())->toThrow(MidtransException::class);
    }, function ($test): void {
        $test->midtrans->down = null;
        $test->artisan('saas:midtrans')->assertSuccessful();
    }, 'doesn\'t know this server key'],
]);

it('holds plans in a currency that nobody can pay in, and no others', function () {
    billing();
    app()->forgetScopedInstances();
    ($this->buys)('Dora', 'USD');
    billing(['midtrans' => true, 'bankTransfer' => false]);
    ($this->tick)('2027-02-05 09:00');
    expect(($this->notices)())->toContain('Customers can only pay in rupiah now')->and(Invoice::query()->where('status', InvoiceStatus::Open)->sole()->currency)->toBe('IDR');
    ($this->tick)('2027-02-11 00:05', '2027-02-19 00:05');
    expect(($this->is)('dora'))->toBe([SubscriptionStatus::Active, '2027-02-10'])->and(($this->is)()[0])->toBe(SubscriptionStatus::Ended);

    billing(['midtrans' => true]);
    ($this->tick)('2027-02-19 00:10');
    expect(($this->is)('dora'))->toBe([SubscriptionStatus::Grace, '2027-02-26'])->and(Invoice::query()->where('status', InvoiceStatus::Open)->where('currency', 'USD')->count())->toBe(1)->and(($this->notices)())->toBe('');
});

it('says so when Midtrans doesn\'t work beside bank transfer, and holds nothing then', function () {
    billing(['midtrans' => true]);
    app()->forgetScopedInstances();
    config(['sunrice-saas.midtrans.server_key' => '']);
    expect(($this->notices)())->toContain('money that comes through it isn\'t noticed')->toContain('no server key')->and(Subscription::holds())->toBeFalse();
});

/** Olga has a plan of 90.000 a month until 10 February, and takes this one after it. */
function choosesNext(string $currency, int $price = 5): Product
{
    $small = product(['sites' => 1], ['name' => 'Small', 'monthly_price' => $price, 'currency' => $currency]);
    Subscriptions::next(User::query()->firstWhere('email', 'olga@example.com')->id, $small, Interval::Month);

    return $small;
}

it('keeps nobody on a paid plan because of what they chose themselves', function (Closure $choose) {
    $choose();
    ($this->tick)('2027-02-05 09:00');
    // What they have comes again, with an invoice and the usual days.
    expect(Subscription::query()->sole())->next_product_id->toBeNull()->next_interval->toBeNull()->and($open = Invoice::query()->where('status', InvoiceStatus::Open)->sole())->total->toBe(90_000)->currency->toBe('IDR')
        ->and(Activity::query()->get()->pluck('properties.note'))->toContain('Nobody can pay for what they chose for the next period.')->and($open->renews)->toBeTrue();
    ($this->tick)('2027-02-11 00:05');
    expect(($this->is)())->toBe([SubscriptionStatus::Grace, '2027-02-18']);
    ($this->tick)('2027-02-19 00:05');
    expect(($this->is)()[0])->toBe(SubscriptionStatus::Ended)->and(($this->notices)())->toBe('');
})->with([
    'chosen before the switch' => [fn () => choosesNext('USD')],
    'the plan got another currency later' => [fn () => choosesNext('IDR')->forceFill(['currency' => 'USD'])->save()],
]);

it('gives the usual days to who was kept for that reason until now', function () {
    choosesNext('USD');
    $this->travelTo(Carbon::parse('2028-01-07 09:00', 'Asia/Jakarta'));
    expect(Customers::held()->count())->toBe(0); // Also before that is put right.
    ($this->tick)('2028-01-07 09:00');
    expect(($this->is)()[0])->toBe(SubscriptionStatus::Grace)->and(Subscription::query()->sole()->next_product_id)->toBeNull();
    ($this->tick)('2028-01-14 09:00', '2028-01-15 00:05');
    expect(($this->is)()[0])->toBe(SubscriptionStatus::Ended);
});

it('leaves what they chose when it can be paid, is free, or when nobody can pay for what they have either', function (Closure $choose, array $is) {
    $product = $choose();
    ($this->tick)('2027-02-05 09:00');
    expect(Subscription::query()->sole()->next_product_id)->toBe($product->id);
    ($this->tick)('2027-02-11 00:05', '2027-02-19 00:05');
    expect([($this->is)()[0], Subscription::query()->sole()->product_id === $product->id])->toBe($is);
})->with([
    'the same currency' => [fn () => choosesNext('IDR'), [SubscriptionStatus::Ended, true]],
    'free' => [fn () => choosesNext('USD', 0), [SubscriptionStatus::Active, true]],
    'both in another currency' => [function (): Product {
        $small = choosesNext('USD');
        Product::query()->update(['currency' => 'USD']);

        return $small;
    }, [SubscriptionStatus::Active, false]],
]);

it('waits with that for as long as nobody can pay at all', function () {
    choosesNext('USD');
    config(['sunrice-saas.midtrans.server_key' => '']);
    ($this->tick)('2027-02-05 09:00', '2027-02-11 00:05', '2027-03-11 00:05');
    expect(($this->is)())->toBe([SubscriptionStatus::Active, '2027-02-10'])->and(Subscription::query()->sole()->next_product_id)->not->toBeNull();
    config(['sunrice-saas.midtrans.server_key' => FakeMidtrans::KEY]);
    ($this->tick)('2027-03-11 00:10');
    expect(($this->is)())->toBe([SubscriptionStatus::Grace, '2027-03-18']);
});

it('offers nothing for the next period that nobody can pay', function (string $currency, bool $isOffered) {
    app()->forgetScopedInstances();
    Subscription::query()->sole()->forceFill(['includes' => ['sites' => 9]])->save();
    $small = product(['sites' => 5], ['name' => 'Small', 'monthly_price' => 5, 'currency' => $currency]);
    $free = product([], ['name' => 'Basic', 'monthly_price' => 0, 'currency' => $currency]);
    $this->actingAs($olga = User::query()->firstWhere('email', 'olga@example.com'), 'account');
    $options = collect($this->get('/app/plan')->viewData('page')['props']['products'])->mapWithKeys(fn (array $one): array => [$one['id'] => array_column($one['options'], 'what')]);
    expect(in_array('next', $options[$small->id], true))->toBe($isOffered)->and($options[$free->id])->toContain('next');
    $this->post('/app/plan/next', ['version' => Subscription::version(Subscription::query()->sole()), 'product' => $small->id, 'interval' => 'month']);
    expect(Subscription::of($olga->id)->next_product_id)->toBe($isOffered ? $small->id : null);
})->with([['USD', false], ['IDR', true]]);
