<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/** Settings → Plan rules: what it asks and shows, and what plans off and on again do to who has one. */
beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    ($this->at)('2027-01-10 09:00');
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    $this->actingAs(staff('Rina', 'saas.settings.plans', 'saas.customers.view', 'saas.customers.plan', 'saas.customers.status', 'saas.customers.dates', 'saas.customers.grace'));
    $this->save = fn (array $instead) => $this->put('/admin/settings/plans', rulesForm($instead));
    $this->tick = fn (string $moment) => [($this->at)($moment), $this->artisan('saas:tick')->assertSuccessful()];
    /** Somebody with three sites and a plan for three. */
    $this->customer = function (string $name, string $how = 'start', ?int $price = 100): User {
        $person = user($name);
        $workspace = workspaces()->create($person, "{$name}'s");
        $product = product(['sites' => 3], ['name' => "Of {$name}", 'monthly_price' => $price, 'trial_days' => 14]);
        Subscriptions::$how($person->id, $product, Interval::Month);
        array_map(fn (int $i): Site => site("{$name} {$i}", $workspace), [1, 2, 3]);

        return $person;
    };
    /** Status, last day, last day of grace, and how many sites are in use. */
    $this->now = fn (User $of): array => [
        ($plan = Subscription::query()->firstWhere('user_id', $of->id))->status->value, Calendar::day($plan->ends_at),
        $plan->status->value === 'grace' ? Calendar::day($plan->grace_ends_at) : null, Site::query()->where('name', 'like', "{$of->name} %")->whereNull('inactive_reason')->count(),
    ];
});

it('shows what is set and how many people it is about', function () {
    ($this->customer)('Ana');
    ($this->customer)('Ben', 'trial');
    ($this->customer)('Cleo');
    ($this->tick)('2027-01-25 00:00');
    ($this->tick)('2027-02-11 00:00');
    ($this->customer)('Dodi');
    ($this->at)('2027-03-12 00:00');
    $this->get('/admin/settings/plans')->assertInertia(fn (Page $page) => $page->component('Saas/PlanRules')->where('plans', true)->where('trials', true)->where('graceDays', 7)
        // Ben's trial has ended, the others are over and nothing ran since.
        ->where('people', ['all' => 3, 'trialing' => 0, 'grace' => 2, 'over' => 3])
        ->has('settingsNav')->where('version', rulesForm()['version']));
});

it('saves what was seen, once, and writes down what it was', function () {
    ($this->save)(['graceDays' => 30, 'trials' => false])->assertSessionHasNoErrors()->assertSessionHas('success');
    expect((new PlanSettings)->toArray())->toMatchArray(['plans' => true, 'trials' => false, 'graceDays' => 30, 'resumedAt' => null]);
    $line = Activity::query()->latest('id')->first();
    expect([$line->subject_label, $line->properties['values'], $line->note()])->toEqual(['Plan rules', ['trials' => ['from' => 'on', 'to' => 'off'], 'days of grace' => ['from' => '7', 'to' => '30']], 'As agreed']);

    $old = rulesForm(['graceDays' => 5]);
    ($this->save)(['graceDays' => 6])->assertSessionHasNoErrors();
    $this->put('/admin/settings/plans', $old)->assertSessionHasErrors('version');
    ($this->save)([])->assertSessionHasErrors(); // nothing is different
    $lock = Cache::lock('saas.plans', 60);
    $lock->get();
    ($this->save)(['graceDays' => 8])->assertSessionHasErrors('version');
    $lock->release();
    expect((new PlanSettings)->graceDays)->toBe(6);
});

it('says at once what is wrong with the form and that the reason is missing', function () {
    ($this->save)(['graceDays' => null, 'reason' => ' '])->assertSessionHasErrors(['graceDays', 'reason']);
    ($this->save)(['graceDays' => 9, 'reason' => ''])->assertSessionHasErrors(['reason'])->assertSessionDoesntHaveErrors(['graceDays', 'version']);
    expect((new PlanSettings)->graceDays)->toBe(7);
});

it('takes no answer that is missing or odd', function (array $form, string $field) {
    ($this->save)($form)->assertSessionHasErrors($field);
    expect(new PlanSettings)->plans->toBeTrue()->graceDays->toBe(7);
})->with([
    'on or off missing' => [['plans' => null], 'plans'], 'as text' => [['plans' => '0'], 'plans'], 'trials missing' => [['trials' => null], 'trials'],
    'no days' => [['graceDays' => null], 'graceDays'], 'days as text' => [['graceDays' => '9'], 'graceDays'], 'below zero' => [['graceDays' => -1], 'graceDays'], 'too many' => [['graceDays' => 366], 'graceDays'],
]);

it('gives other days of grace to who gets them from now on', function () {
    [$ana, $ben] = [($this->customer)('Ana'), null];
    ($this->tick)('2027-02-11 00:00');
    $ben = ($this->customer)('Ben');
    ($this->save)(['graceDays' => 0])->assertSessionHasNoErrors();
    expect(($this->now)($ana))->toBe(['grace', '2027-02-10', '2027-02-18', 3]);
    ($this->tick)('2027-03-12 00:00');
    expect(($this->now)($ben))->toBe(['ended', '2027-03-11', null, 1]);
});

it('lets a trial go on when trials are turned off', function () {
    $ana = ($this->customer)('Ana', 'trial');
    ($this->save)(['trials' => false]);
    ($this->tick)('2027-01-24 23:59');
    expect(($this->now)($ana))->toBe(['trialing', '2027-01-24', null, 3]);
});

describe('plans off', function () {
    it('takes nothing from anybody, that day or later, and ends or renews nothing', function () {
        $people = ['period' => ($this->customer)('Ana'), 'trial' => ($this->customer)('Ben', 'trial'), 'cancelled' => ($this->customer)('Cleo'), 'free' => ($this->customer)('Dodi', price: 0)];
        Subscriptions::next($people['cancelled']->id, cancel: true);
        $people['grace'] = ($this->customer)('Emi');
        Subscriptions::until($people['grace']->id, now()->subSecond()->toImmutable());
        $this->artisan('saas:tick');
        $rows = fn (): array => Subscription::query()->orderBy('id')->get()->toArray();
        $before = $rows();

        ($this->save)(['plans' => false])->assertSessionHasNoErrors();
        ($this->tick)('2027-06-01 00:00');
        expect($rows())->toBe($before)->and(Site::query()->whereNull('inactive_reason')->count())->toBe(15);
        array_map(fn (User $person) => expect(Saas::for($person)->limit('sites'))->toBe(3), $people);

        // Whoever had an end in between gets days to do something about it. Only a plan that costs nothing goes on.
        ($this->save)(['plans' => true])->assertSessionHasNoErrors();
        expect(Site::query()->whereNull('inactive_reason')->count())->toBe(15);
        $this->artisan('saas:tick');
        expect(array_map($this->now, $people))->toBe([
            'period' => ['grace', '2027-02-10', '2027-06-08', 3], 'trial' => ['grace', '2027-01-24', '2027-06-08', 3], 'cancelled' => ['grace', '2027-02-10', '2027-06-08', 3],
            'free' => ['active', '2027-07-01', null, 3], 'grace' => ['grace', '2027-01-10', '2027-06-08', 3],
        ]);
        ($this->tick)('2027-06-08 23:59');
        expect(Site::query()->whereNull('inactive_reason')->count())->toBe(15);
        ($this->tick)('2027-06-09 00:00');
        expect(array_map(fn (User $person): string => ($this->now)($person)[0], $people))->toBe(['period' => 'ended', 'trial' => 'ended', 'cancelled' => 'ended', 'free' => 'active', 'grace' => 'ended']);
    });

    it('gives a day at least when there is no grace, and nothing to who ends afterwards', function () {
        ($this->save)(['graceDays' => 0]);
        $ana = ($this->customer)('Ana');
        ($this->save)(['plans' => false]);
        ($this->at)('2027-02-10 12:00');
        $ben = ($this->customer)('Ben');
        ($this->at)('2027-02-20 12:00');
        ($this->save)(['plans' => true]);
        $this->artisan('saas:tick');
        expect(($this->now)($ana))->toBe(['grace', '2027-02-10', '2027-02-21', 3]);
        ($this->tick)('2027-02-22 00:00');
        ($this->tick)('2027-03-11 00:00');
        expect(($this->now)($ana)[0])->toBe('ended')->and(($this->now)($ben))->toBe(['ended', '2027-03-10', null, 1]);
    });

    it('gives days to who ended just before, and again each time they are turned on', function () {
        $ana = ($this->customer)('Ana');
        Subscriptions::next($ana->id, cancel: true);
        foreach (['2027-02-11' => '2027-02-18', '2027-02-19' => '2027-02-26'] as $day => $until) {
            ($this->at)(CarbonImmutable::parse($day)->subDay()->toDateString().' 12:00');
            ($this->save)(['plans' => false]);
            ($this->at)("{$day} 00:20"); // It ended twenty minutes ago.
            ($this->save)(['plans' => true]);
            $this->artisan('saas:tick');
            expect(($this->now)($ana))->toBe(['grace', '2027-02-10', $until, 3]);
        }
        ($this->tick)('2027-02-27 03:00'); // Noticed late, but they had days already.
        expect(($this->now)($ana)[0])->toBe('ended');
    });

    it('lets what they chose for the next period begin after those days', function () {
        $ana = ($this->customer)('Ana');
        $free = product(['sites' => 2], ['name' => 'Free', 'monthly_price' => 0]);
        Subscriptions::next($ana->id, $free, Interval::Month);
        ($this->save)(['plans' => false]);
        ($this->at)('2027-02-20 00:00');
        ($this->save)(['plans' => true]);
        $this->artisan('saas:tick');
        expect(($this->now)($ana))->toBe(['grace', '2027-02-10', '2027-02-27', 3]);
        ($this->tick)('2027-02-28 00:00');
        expect(($this->now)($ana))->toBe(['active', '2027-03-10', null, 2]);
    });

    it('still ends the limits that staff gave until a day', function () {
        $ana = ($this->customer)('Ana');
        override($ana, 'sites', 5, now()->addDay());
        ($this->save)(['plans' => false]);
        ($this->tick)('2027-01-12 00:00');
        expect(Saas::for($ana)->limit('sites'))->toBe(3);

        // Also of somebody whose plan is over: that stays.
        override($ana, 'sites', 5, now()->addMonth());
        ($this->tick)('2027-03-01 00:00');
        expect(Saas::for($ana)->limit('sites'))->toBe(3)->and(($this->now)($ana)[0])->toBe('active');
    });

    it('lets staff change no plan either, and says why', function () {
        $ana = ($this->customer)('Ana');
        $before = Subscription::query()->sole()->toArray();
        ($this->save)(['plans' => false]);
        $url = "/admin/saas/customers/{$ana->id}";
        $this->get($url)->assertInertia(fn (Page $page) => $page->where('plansOff', true));
        foreach (['plan' => ['product' => $before['product_id'], 'interval' => 'month', 'forever' => true], 'status' => ['to' => 'ended'], 'dates' => ['until' => null]] as $what => $form) {
            $this->post("{$url}/plan/{$what}", [...$form, 'version' => Subscription::version(Subscription::query()->sole()), 'reason' => 'A favour'])
                ->assertSessionHasErrors(['to' => 'Plans are off, so nobody gets or changes one. Turn them on under Settings → Plan rules.']);
        }
        expect(Subscription::query()->sole()->toArray())->toBe($before);
        $this->post("{$url}/limits", ['key' => 'grace_days', 'to' => 'number', 'value' => 30, 'until' => null, 'reason' => 'A favour'])->assertSessionHasNoErrors();
    });

    it('is how every app begins', function () {
        expect((new ReflectionClass(PlanSettings::class))->getDefaultProperties())->toMatchArray(['plans' => false, 'trials' => true, 'graceDays' => 7, 'resumedAt' => null]);
    });
});
