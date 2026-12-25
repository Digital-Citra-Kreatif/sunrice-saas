<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Workspaces\Role;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

final class PanelWithPlanElsewhere extends CustomerPanelProvider
{
    protected ?string $planPage = 'billing/my-plan';

    protected function configure(Panel $panel): void
    {
        $panel->path('app');
    }
}
final class PanelWithoutPlan extends CustomerPanelProvider
{
    protected ?string $planPage = null;

    protected function configure(Panel $panel): void
    {
        $panel->path('app');
    }
}

/** The plan of who is signed in: what they see of it, and what they can do before there are payments. */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    ($this->at)('2027-01-10 09:00');
    rules(['plans' => true]);
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    [$this->olga, $this->mia] = [user('Olga'), user('Mia')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    /** What is for sale: nothing, less, more, and what costs nothing. */
    $this->studio = product(['sites' => 3, 'custom_domain' => 1], ['name' => 'Studio', 'sort' => 2, 'monthly_price' => 100, 'yearly_price' => 1000, 'trial_days' => 14]);
    $this->small = product(['sites' => 2], ['name' => 'Small', 'sort' => 1, 'monthly_price' => 40, 'trial_days' => 14]);
    $this->big = product(['sites' => 9, 'custom_domain' => 1], ['name' => 'Big', 'sort' => 3, 'monthly_price' => 900]);
    $this->basic = product(['sites' => 2], ['name' => 'Basic', 'sort' => 4, 'monthly_price' => 0]);
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
    /** Sends it as the page does, with the plan as it is now. */
    $this->send = fn (string $what, ?Product $product = null, array $instead = []) => $this->post("/app/plan/{$what}", ['version' => Subscription::version(Subscription::query()->firstWhere('user_id', $this->olga->id)), 'product' => $product?->id, 'interval' => 'month', ...$instead]);
    /** A plan that staff gave Olga, paid, until 10 February, with three sites. */
    $this->paid = function (?Product $product = null, bool $forever = false): void {
        Subscriptions::start($this->olga->id, $product ?? $this->studio, Interval::Month, $forever);
        array_map(fn (string $name): Site => site($name, $this->bakery), $product === null ? ['One', 'Two', 'Three'] : []);
    };
    /** Plan, status, last day, last day of grace, and how many sites are in use. */
    $this->now = fn (): ?array => ($plan = Subscription::query()->firstWhere('user_id', $this->olga->id)) === null ? null : [
        Product::query()->find($plan->product_id)->name, $plan->status->value, $plan->ends_at === null ? null : Calendar::day($plan->ends_at),
        $plan->status->value === 'grace' ? Calendar::day($plan->grace_ends_at) : null, Site::query()->whereNull('inactive_reason')->count(),
    ];
    $this->tick = fn (string $moment) => [($this->at)($moment), $this->artisan('saas:tick')->assertSuccessful()];
    /** What each plan offers them: "Small" => "next month". */
    $this->offers = function (): array {
        $offers = [];
        $this->get('/app/plan')->assertOk()->assertInertia(function (Page $page) use (&$offers): void {
            foreach ($page->toArray()['props']['products'] as $product) {
                $offers[$product['name']] = implode(', ', array_map(fn (array $option): string => implode(' ', $option), $product['options']));
            }
        });

        return $offers;
    };
    ($this->as)($this->olga);
});

describe('who', function () {
    it('is only who is signed in, verified and not locked', function () {
        $new = user('New', ['email_verified_at' => null]);
        foreach ([['get', ''], ['post', '/start'], ['post', '/start/impact']] as [$method, $path]) {
            auth('account')->logout();
            $this->{$method}("/app/plan{$path}")->assertRedirect('/account/login');
            $this->actingAs(staff("Rina {$path}", 'saas.customers.plan'), 'web')->{$method}("/app/plan{$path}")->assertRedirect('/account/login'); // Signed in to the staff panel only.
            auth('web')->logout();
            ($this->as)($new)->{$method}("/app/plan{$path}")->assertRedirect('/account/verify');
        }
        ($this->as)($this->olga)->get('/app/plan')->assertOk();
        app(AccountGuard::class)->lock($this->olga);
        ($this->send)('start', $this->basic)->assertRedirect();
        $this->assertGuest('account');
        expect(Subscription::query()->count())->toBe(0);
    });

    it('is about themselves, whoever\'s workspace they work in', function (Role $role) {
        ($this->paid)();
        admit($this->mia, $this->bakery, $role);
        ($this->as)($this->mia);
        foreach (['/app/plan', "/app/plan?user={$this->olga->id}&workspace={$this->bakery->id}"] as $page) {
            $this->get($page)->assertDontSee('2027-02-10')->assertInertia(fn (Page $page) => $page->where('plan', null)->where('lost', [])->where('has.1.value', 1));
        }

        // Her own changes, and nobody else's: not the one whose workspace is open.
        $before = Subscription::query()->firstWhere('user_id', $this->olga->id)->toArray();
        $this->get("/app/workspaces/{$this->bakery->id}")->assertOk();
        ($this->send)('trial', $this->studio, ['version' => Subscription::version(null), 'user_id' => $this->olga->id, 'workspace_id' => $this->bakery->id])->assertSessionHasNoErrors();
        expect(Subscription::query()->firstWhere('user_id', $this->olga->id)->toArray())->toBe($before)
            ->and(Saas::for($this->mia)->limit('sites'))->toBe(3)
            ->and(Activity::query()->latest('id')->first()->subject_id)->toBe((string) $this->mia->id);
    })->with([Role::Member, Role::Admin]);

    it('is not staff who use the panel as somebody else: they look, and change it with a reason elsewhere', function () {
        ($this->paid)();
        $before = Subscription::query()->sole()->toArray();
        $this->artisan('migrate')->assertSuccessful();
        auth()->shouldUse('web'); // As every request begins.
        $sue = user('Sue')->assignRole('super-admin');
        $this->actingAs($sue, 'web')->post('/admin/users/'.staff('Rina')->id.'/actions/impersonate')->assertSessionHasNoErrors();
        auth('account')->setUser($this->olga);
        $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('impersonating', true)->where('plan.name', 'Studio'));
        foreach (['cancel', 'next'] as $what) {
            auth()->shouldUse('web');
            ($this->send)($what, $this->small)->assertSessionHasErrors(['to' => 'You are using the panel as someone else. Change a plan on the page of the customer.']);
        }
        expect(Subscription::query()->sole()->toArray())->toBe($before);
    });
});

it('lets staff delete no plan that somebody chose for later', function () {
    ($this->paid)();
    ($this->send)('next', $this->small)->assertSessionHasNoErrors();
    expect(fn () => $this->small->fresh()->delete())->toThrow(ValidationException::class)
        ->and(Product::query()->find($this->small->id)?->used_at)->not->toBeNull()->and(Product::query()->find($this->big->id)->delete())->toBeTrue();
});

describe('the page', function () {
    it('shows what is sold and has a price, and nothing of what only staff know', function () {
        product(['sites' => 50], ['name' => 'Agreed']); // without a price: given by staff only
        product(['sites' => 60], ['name' => 'Old', 'monthly_price' => 1, 'active' => false]);
        settings(['disabledFeatures' => ['custom_domain']]);
        $this->get('/app/plan')->assertDontSee('Agreed')->assertDontSee('Old')->assertInertia(fn (Page $page) => $page->component('Saas/Plan')->where('plan', null)
            ->where('has', [['label' => 'Workspaces', 'feature' => false, 'value' => 3], ['label' => 'Sites', 'feature' => false, 'value' => 1]])
            ->where('products.1', [
                'id' => $this->studio->id, 'name' => 'Studio', 'description' => null, 'currency' => $this->studio->refresh()->currency, 'trialDays' => 14,
                'prices' => [['interval' => 'month', 'price' => 100, 'shorter' => 0, 'credit' => 0, 'total' => 100], ['interval' => 'year', 'price' => 1000, 'shorter' => 0, 'credit' => 0, 'total' => 1000]],
                'includes' => [['label' => 'Workspaces', 'feature' => false, 'value' => 3], ['label' => 'Sites', 'feature' => false, 'value' => 3]],
                'options' => [['what' => 'trial', 'interval' => 'month']],
            ])->where('may', ['cancel' => false, 'keep' => false, 'details' => false])->where('impersonating', false));
        expect(($this->offers)())->toBe(['Small' => 'trial month', 'Studio' => 'trial month', 'Big' => '', 'Basic' => 'start month']);
    });

    it('says what they have, until when, and what the end means', function (Closure $given, array $plan, array $lost, array $offers, array $may) {
        $given->call($this);
        $this->get('/app/plan')->assertInertia(function (Page $page) use ($plan, $lost, $may): void {
            $page->where('may', [...array_combine(['cancel', 'keep'], $may), 'details' => false]);
            expect($page->toArray()['props']['plan'])->toMatchArray($plan)->and($page->toArray()['props']['lost'])->toBe($lost);
        });
        expect(array_filter(($this->offers)()))->toBe($offers);
    })->with([
        'a period' => [fn () => ($this->paid)(), ['name' => 'Studio', 'status' => 'active', 'end' => '2027-02-10', 'graceEnd' => null, 'then' => 'grace', 'graceDays' => 7, 'cancelled' => false, 'over' => false, 'next' => null], ['sites' => 2, 'custom_domain' => 1], ['Small' => 'next month', 'Basic' => 'next month'], [true, false]],
        'without grace' => [fn () => [rules(['graceDays' => 0]), ($this->paid)()], ['then' => 'end'], ['sites' => 2, 'custom_domain' => 1], ['Small' => 'next month', 'Basic' => 'next month'], [true, false]],
        'cancelled' => [fn () => [($this->paid)(), ($this->send)('cancel')], ['then' => 'end', 'cancelled' => true], ['sites' => 2, 'custom_domain' => 1], ['Small' => 'next month', 'Basic' => 'next month'], [false, true]],
        'less chosen for after it' => [fn () => [($this->paid)(), ($this->send)('next', $this->small)], ['then' => 'next', 'next' => ['name' => 'Small', 'free' => false]], ['sites' => 1, 'custom_domain' => 1], ['Basic' => 'next month'], [true, true]],
        'a trial' => [fn () => [($this->send)('trial', $this->studio), array_map(fn ($name) => site($name, $this->bakery), ['One', 'Two'])], ['status' => 'trialing', 'end' => '2027-01-24', 'then' => 'end'], ['sites' => 1, 'custom_domain' => 1], ['Basic' => 'next month'], [false, false]],
        'grace' => [fn () => [($this->paid)(), ($this->tick)('2027-02-11 00:00')], ['status' => 'grace', 'end' => '2027-02-10', 'graceEnd' => '2027-02-18', 'then' => 'end'], ['sites' => 2, 'custom_domain' => 1], ['Basic' => 'start month'], [false, false]],
        'over, until the next tick' => [fn () => [($this->paid)(), ($this->at)('2027-02-11 00:00')], ['status' => 'active', 'over' => true], ['sites' => 2, 'custom_domain' => 1], [], [false, false]],
        'without an end' => [fn () => ($this->paid)(forever: true), ['end' => null, 'then' => 'never'], [], [], [false, false]],
        'one that costs nothing' => [fn () => ($this->send)('start', $this->basic), ['name' => 'Basic', 'end' => '2027-02-10', 'then' => 'same'], [], ['Small' => 'trial month', 'Studio' => 'trial month'], [true, false]],
    ]);

    it('looks up what the days they paid are worth once, for however many plans', function () {
        billing();
        $studio = Invoices::issue($this->olga->id, $this->studio->id, Interval::Month, []);
        SettlePayment::run(Transfers::begin($studio)->id);
        ($this->at)('2027-01-20 09:00');
        $count = function (): int {
            DB::flushQueryLog();
            DB::enableQueryLog();
            ($this->as)($this->olga)->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('products.2.prices.0.credit', 67));

            return count(array_filter(array_column(DB::getQueryLog(), 'query'), fn (string $sql): bool => str_contains($sql, 'saas_invoices') || str_contains($sql, 'saas_payments')));
        };
        $few = $count();
        foreach (range(1, 5) as $more) {
            product(['sites' => 20], ['name' => "More {$more}", 'sort' => 10 + $more, 'monthly_price' => 2000, 'yearly_price' => 20000]);
        }

        expect($count())->toBe($few);
    });

    it('shows no plan that has ended', function () {
        ($this->paid)();
        Subscriptions::end($this->olga->id);
        $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('plan', null)->where('lost', [])->where('has.1.value', 1));
        expect(($this->offers)())->toBe(['Small' => 'trial month', 'Studio' => 'trial month', 'Big' => '', 'Basic' => 'start month']);
    });

    it('says whom to ask, as the app says it', function (mixed $contact, ?array $said) {
        config(['sunrice-saas.contact' => $contact]);
        $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('contact', $said));
    })->with([
        'an address' => ['help@example.com', ['text' => 'help@example.com', 'url' => 'mailto:help@example.com']], 'a page' => ['https://example.com/help', ['text' => 'https://example.com/help', 'url' => 'https://example.com/help']],
        'a number' => ['+62 800 0000', ['text' => '+62 800 0000', 'url' => null]], 'no web address' => ['javascript:alert(1)', ['text' => 'javascript:alert(1)', 'url' => null]], 'nothing' => [null, null], 'empty' => [' ', null],
    ]);
});

describe('a trial', function () {
    it('starts at once, and ends by itself at the end of its last day', function () {
        ($this->send)('trial', $this->studio)->assertSessionHasNoErrors()->assertSessionHas('success', 'Your trial has started.');
        array_map(fn (string $name): Site => site($name, $this->bakery), ['One', 'Two', 'Three']);
        expect(($this->now)())->toBe(['Studio', 'trialing', '2027-01-24', null, 3]);
        $line = Activity::query()->latest('id')->first();
        expect([$line->action, $line->subject_label, $line->user_name, $line->note()])->toBe(['changed the plan of', 'Olga', 'Olga', 'By the customer.'])
            ->and($line->properties['values']['status'])->toEqual(['from' => 'none', 'to' => 'trialing']);
        ($this->tick)('2027-01-24 23:59');
        expect(($this->now)()[1])->toBe('trialing');
        ($this->tick)('2027-01-25 00:00');
        expect(($this->now)())->toBe(['Studio', 'ended', '2027-01-24', null, 1]);
    });

    it('is had once per account', function (Closure $before) {
        $before->call($this);
        $was = ($this->now)();
        expect(implode(' ', ($this->offers)()))->not->toContain('trial');
        foreach ([$this->studio, $this->small] as $product) {
            ($this->send)('trial', $product)->assertSessionHasErrors('to');
        }
        expect(($this->now)())->toBe($was);
    })->with([
        'during it' => [fn () => ($this->send)('trial', $this->studio)],
        'after it' => [fn () => [($this->send)('trial', $this->studio), ($this->tick)('2027-01-25 00:00')]],
        'after staff ended it' => [fn () => [($this->send)('trial', $this->studio), Subscriptions::end($this->olga->id)]],
        'after it was paid and ended' => [fn () => [($this->send)('trial', $this->studio), ($this->paid)($this->studio), Subscriptions::end($this->olga->id)]],
        'after it, with something free' => [fn () => [($this->send)('trial', $this->studio), ($this->tick)('2027-01-25 00:00'), ($this->send)('start', $this->basic)]],
    ]);

    it('is not had beside something that is paid', function (Closure $before) {
        $before->call($this);
        $was = ($this->now)();
        ($this->send)('trial', $this->studio)->assertSessionHasErrors('to');
        expect(($this->now)())->toBe($was);
    })->with(['a period' => [fn () => ($this->paid)()], 'cancelled' => [fn () => [($this->paid)(), ($this->send)('cancel')]], 'grace' => [fn () => [($this->paid)(), ($this->tick)('2027-02-11 00:00')]], 'without an end' => [fn () => ($this->paid)($this->basic, forever: true)],
        'with something free after it' => [fn () => [($this->paid)(), ($this->send)('next', $this->basic)->assertSessionHasNoErrors()]]]);

    it('is only of what has one', function (Closure $change, string $interval = 'month') {
        $change->call($this);
        ($this->send)('trial', $this->studio, ['interval' => $interval])->assertSessionHasErrors('to');
        expect(($this->now)())->toBeNull();
    })->with([
        'no days' => [fn () => $this->studio->forceFill(['trial_days' => 0])->save()], 'retired' => [fn () => $this->studio->forceFill(['active' => false])->save()],
        'trials off' => [fn () => rules(['trials' => false])], 'costs nothing' => [fn () => $this->studio->forceFill(['monthly_price' => 0, 'yearly_price' => null])->save()],
        'without a price' => [fn () => $this->studio->forceFill(['monthly_price' => null, 'yearly_price' => null])->save()], 'another period' => [fn () => null, 'year'], 'no period' => [fn () => null, 'day'],
    ]);

    it('gives back what they had for nothing', function () {
        ($this->send)('start', $this->basic);
        ($this->send)('trial', $this->studio)->assertSessionHasNoErrors();
        $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('plan.product', $this->studio->id)->where('plan.then', 'next')->where('plan.next', ['name' => 'Basic', 'free' => true])->where('may.keep', true));
        ($this->tick)('2027-01-25 00:00');
        expect(($this->now)())->toBe(['Basic', 'active', '2027-02-24', null, 0])->and(Saas::for($this->olga)->limit('sites'))->toBe(2);
    });
});

describe('what costs nothing', function () {
    it('is taken at once by who has nothing, and goes on by itself with what it includes by then', function () {
        ($this->send)('start', $this->basic)->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['Basic', 'active', '2027-02-10', null, 0]);
        $this->basic->refresh()->forceFill(['includes' => ['sites' => 4]])->save();
        ($this->tick)('2027-02-10 23:59');
        expect(Saas::for($this->olga)->limit('sites'))->toBe(2);
        ($this->tick)('2027-02-11 00:00');
        expect(($this->now)())->toBe(['Basic', 'active', '2027-03-10', null, 0])->and(Saas::for($this->olga)->limit('sites'))->toBe(4);
        // Also when it is not sold any more: who has it keeps it.
        $this->basic->forceFill(['active' => false])->save();
        ($this->tick)('2027-03-11 00:00');
        expect(($this->now)())->toBe(['Basic', 'active', '2027-04-10', null, 0]);
    });

    it('has to be paid from the next period on when it gets a price', function () {
        ($this->send)('start', $this->basic);
        $this->basic->refresh()->forceFill(['monthly_price' => 5, 'includes' => ['sites' => 50]])->save();
        ($this->tick)('2027-02-11 00:00');
        expect(($this->now)()[1])->toBe('grace')->and(Saas::for($this->olga)->limit('sites'))->toBe(2);
        ($this->tick)('2027-02-19 00:00');
        expect(($this->now)()[1])->toBe('ended')->and(Saas::for($this->olga)->limit('sites'))->toBe(1);
    });

    it('says what goes out of use when it is taken in grace', function () {
        ($this->paid)();
        ($this->tick)('2027-02-11 00:00');
        $this->postJson('/app/plan/start/impact', ['product' => $this->basic->id, 'interval' => 'month'])->assertExactJson(['sites' => 1, 'custom_domain' => 1]);
        ($this->send)('start', $this->basic)->assertSessionHasErrors('confirmed');
        expect(($this->now)()[1])->toBe('grace');
        // Nor a feature that was not shown, such as when staff took it out of the plan meanwhile.
        ($this->send)('start', $this->basic, ['confirmed' => ['sites' => 1]])->assertSessionHasErrors('confirmed');
        ($this->send)('start', $this->basic, ['confirmed' => ['sites' => 1, 'custom_domain' => 1]])->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['Basic', 'active', '2027-03-11', null, 2]);
    });

    it('is not taken in place of what is paid, only after it', function () {
        ($this->paid)();
        ($this->send)('start', $this->basic)->assertSessionHasErrors('to');
        ($this->send)('next', $this->basic)->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['Studio', 'active', '2027-02-10', null, 3]);
        ($this->tick)('2027-02-11 00:00');
        expect(($this->now)())->toBe(['Basic', 'active', '2027-03-10', null, 2])->and(Saas::for($this->olga)->allows('custom_domain'))->toBeFalse();
    });
});

describe('something smaller', function () {
    it('begins when the period ends, paid or not', function () {
        ($this->paid)();
        ($this->send)('next', $this->small)->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['Studio', 'active', '2027-02-10', null, 3])
            ->and(Activity::query()->latest('id')->first()->properties['values'])->toEqual(['next period' => ['from' => 'the same', 'to' => "Small (#{$this->small->id}), by the month"]]);
        ($this->tick)('2027-02-11 00:00');
        expect(($this->now)())->toBe(['Small', 'grace', '2027-02-10', '2027-02-18', 2])->and(Saas::for($this->olga)->allows('custom_domain'))->toBeFalse();
        ($this->tick)('2027-02-19 00:00');
        expect(($this->now)())->toBe(['Small', 'ended', '2027-02-10', null, 1]);
    });

    it('gives no more than they paid for when it has grown by then', function () {
        ($this->paid)();
        ($this->send)('next', $this->small);
        $this->small->refresh()->forceFill(['includes' => ['sites' => 90]])->save();
        ($this->tick)('2027-02-11 00:00');
        expect(Saas::for($this->olga)->limit('sites'))->toBe(3)->and(($this->now)()[1])->toBe('grace');
    });

    it('is nothing else', function (string $what, Closure $product, array $instead = [], string $field = 'to') {
        ($this->paid)();
        $before = Subscription::query()->sole()->toArray();
        ($this->send)($what, $product->call($this), $instead)->assertSessionHasErrors($field);
        expect(Subscription::query()->sole()->toArray())->toBe($before);
        $this->postJson("/app/plan/{$what}/impact", ['product' => $product->call($this)?->id, 'interval' => 'month', ...$instead])->assertUnprocessable();
    })->with([
        'more' => ['next', fn () => $this->big], 'the same' => ['next', fn () => $this->studio], 'at once' => ['start', fn () => $this->small], 'more, at once' => ['start', fn () => $this->big],
        'more of one and less of another' => ['next', fn () => product(['sites' => 4], ['name' => 'Other', 'monthly_price' => 1])],
        'as much' => ['next', fn () => product(['sites' => 3, 'custom_domain' => 1], ['name' => 'Twin', 'monthly_price' => 1])],
        'retired' => ['next', fn () => product(['sites' => 1], ['name' => 'Old', 'monthly_price' => 1, 'active' => false])], 'without a price' => ['next', fn () => product(['sites' => 1], ['name' => 'Agreed'])],
        'a period it is not sold for' => ['next', fn () => $this->small, ['interval' => 'year']], 'a period there is not' => ['next', fn () => $this->small, ['interval' => 'day']],
        'an own price' => ['next', fn () => $this->big, ['price' => 0, 'monthly_price' => 0]], 'nothing' => ['next', fn () => null, [], 'product'], 'a text' => ['next', fn () => null, ['product' => '1'], 'product'],
        'a list' => ['next', fn () => $this->small, ['interval' => ['month']], 'interval'],
    ]);
});

describe('cancelling', function () {
    it('keeps everything until the end, and then ends without grace', function () {
        ($this->paid)();
        ($this->send)('next', $this->small);
        $this->postJson('/app/plan/cancel/impact')->assertExactJson(['sites' => 2, 'custom_domain' => 1]);
        ($this->send)('cancel')->assertSessionHasNoErrors();
        expect(($this->now)())->toBe(['Studio', 'active', '2027-02-10', null, 3])
            ->and(Activity::query()->latest('id')->first()->properties['values'])->toEqual(['next period' => ['from' => "Small (#{$this->small->id}), by the month", 'to' => 'cancelled']]);
        ($this->tick)('2027-02-10 23:59');
        expect(($this->now)()[1])->toBe('active');
        ($this->tick)('2027-02-11 00:00');
        expect(($this->now)())->toBe(['Studio', 'ended', '2027-02-10', null, 1]);
        foreach (['cancel', 'keep'] as $what) {
            ($this->send)($what)->assertSessionHasErrors('to');
        }
    });

    it('can be undone until the end, and so can a choice', function (Closure $choose) {
        ($this->paid)();
        $before = Subscription::version(Subscription::query()->sole());
        $choose->call($this);
        ($this->at)('2027-02-10 23:59');
        $this->postJson('/app/plan/keep/impact')->assertExactJson([]);
        ($this->send)('keep')->assertSessionHasNoErrors();
        expect(Subscription::version(Subscription::query()->sole()))->toBe($before);
        ($this->send)('keep')->assertSessionHasErrors('to');
        $choose->call($this);
        ($this->at)('2027-02-11 00:00');
        ($this->send)('keep')->assertSessionHasErrors('to');
    })->with(['a cancelled one' => [fn () => ($this->send)('cancel')->assertSessionHasNoErrors()], 'a smaller one' => [fn () => ($this->send)('next', $this->small)->assertSessionHasNoErrors()]]);

    it('is also for what costs nothing, and not for what ends by itself or never', function () {
        ($this->send)('start', $this->basic);
        ($this->send)('cancel')->assertSessionHasNoErrors();
        ($this->tick)('2027-02-11 00:00');
        expect(($this->now)()[1])->toBe('ended');
        ($this->send)('trial', $this->studio)->assertSessionHasNoErrors();
        ($this->send)('cancel')->assertSessionHasErrors('to');
        ($this->paid)(forever: true);
        ($this->send)('cancel')->assertSessionHasErrors('to');
    });
});

it('says nothing about others in the version of a plan', function () {
    $zoe = user('Zoe');
    array_map(fn (User $user) => Subscriptions::start($user->id, $this->studio, Interval::Month), [$this->olga, $zoe]);
    $of = fn (User $user): string => Subscription::version(Subscription::query()->firstWhere('user_id', $user->id));
    $version = $of($this->olga);
    expect($of($zoe))->toBe($version); // no id in it
    config(['app.key' => 'another']);
    expect($of($this->olga))->not->toBe($version);
});

it('changes only the plan they saw', function () {
    ($this->paid)();
    $seen = Subscription::version(Subscription::query()->sole());
    Subscriptions::until($this->olga->id, now()->addDays(3)->toImmutable());
    foreach ([['version' => $seen], ['version' => null]] as $old) {
        ($this->send)('cancel', instead: $old)->assertSessionHasErrors(['confirmed' => 'This has changed meanwhile. Look at it again, then save.']);
    }
    expect(Subscription::query()->sole()->cancelled_at)->toBeNull();
    $this->post('/app/plan/end')->assertNotFound();
});

describe('with plans off', function () {
    it('is gone, page, menu and all, and what they have stays', function () {
        ($this->paid)();
        rules(['plans' => false]);
        $before = Subscription::query()->sole()->toArray();
        $this->get('/app/plan')->assertNotFound();
        foreach (['cancel', 'keep', 'trial', 'start', 'next'] as $what) {
            ($this->send)($what, $this->basic)->assertNotFound();
            $this->postJson("/app/plan/{$what}/impact")->assertNotFound();
        }
        $this->get('/app')->assertInertia(fn (Page $page) => expect(json_encode($page->toArray()['props']))->not->toContain('saas-customer.plan'));
        expect(Subscription::query()->sole()->toArray())->toBe($before)->and(($this->now)())->toBe(['Studio', 'active', '2027-02-10', null, 3]);
        rules(['plans' => true]);
        $this->get('/app')->assertInertia(fn (Page $page) => expect(json_encode($page->toArray()['props']))->toContain('saas-customer.plan'));
    });
});

it('is where the app puts it, or nowhere', function () {
    $this->customerPanel = PanelWithPlanElsewhere::class;
    $this->deploy(multiTenant: true);
    rules(['plans' => true]);
    ($this->as)($this->olga)->get('/app/billing/my-plan')->assertOk()->assertInertia(fn (Page $page) => $page->where('url', url('/app/billing/my-plan')));
    $this->post('/app/billing/my-plan/start', ['version' => Subscription::version(null), 'product' => $this->basic->id, 'interval' => 'month'])->assertSessionHasNoErrors();
    expect(($this->now)()[0])->toBe('Basic');
    $this->get('/app/plan')->assertNotFound();

    $this->customerPanel = PanelWithoutPlan::class;
    $this->deploy(multiTenant: true);
    ($this->as)($this->olga)->get('/app/billing/my-plan')->assertNotFound();
    $this->get('/app/plan')->assertNotFound();
    $this->get('/app')->assertOk();
});
