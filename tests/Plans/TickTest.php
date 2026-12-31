<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Console\Scheduling\Event as Scheduled;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Exceptions;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\ActivationChanged;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    ($this->at)('2027-01-10 09:00');
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    /** Olga's plan with three sites, all in use: until 10 February. */
    $this->plan = function (array $attributes = []): Subscription {
        $plan = plan($this->olga, ['sites' => 3]);
        array_map(fn (string $name): Site => site($name, $this->bakery), ['One', 'Two', 'Three']);
        $plan->forceFill($attributes)->save();

        return $plan;
    };
    $this->tick = fn () => $this->artisan('saas:tick')->assertSuccessful();
    /** Where the plan is, until when, and how many sites are in use. */
    $this->now = fn (): array => [
        ($plan = Subscription::query()->sole())->status->value,
        $plan->grace_ends_at === null ? null : Calendar::day($plan->grace_ends_at),
        Site::query()->whereNull('inactive_reason')->count(),
    ];
    /** Everything a tick could write. */
    $this->rows = fn (): array => array_map(fn (string $table): array => DB::table($table)->orderBy('id')->get()->map(fn (object $row): array => (array) $row)->all(), ['saas_subscriptions', 'saas_overrides', 'saas_workspaces', 'sites', 'sunrice_activity']);
});

/** What the log says of customers: action, name, values and note. */
function ticked(): array
{
    return Activity::query()->where('subject_type', 'customer')->orderBy('id')->get()
        ->map(fn (Activity $line): array => [$line->source, $line->action, $line->subject_label, $line->properties['values'], $line->note()])->all();
}

it('goes from a period to grace to the end, and each change comes once', function () {
    ($this->plan)();
    Event::fake([ActivationChanged::class]);
    $steps = [
        '2027-02-10 23:59:59' => ['active', null, 3], // the last second
        '2027-02-11 00:00:00' => ['grace', '2027-02-18', 3],
        '2027-02-18 23:59:59' => ['grace', '2027-02-18', 3],
        '2027-02-19 00:00:00' => ['ended', '2027-02-18', 1],
        '2027-06-01 00:00:00' => ['ended', '2027-02-18', 1],
    ];
    foreach ($steps as $moment => $expected) {
        ($this->at)($moment);
        ($this->tick)();
        expect(($this->now)())->toBe($expected, $moment);

        $rows = ($this->rows)();
        ($this->tick)();
        $this->travel(1)->minutes();
        $moment === '2027-02-10 23:59:59' || $moment === '2027-02-18 23:59:59' || ($this->tick)();
        expect(($this->rows)())->toBe($rows, $moment);
    }

    expect(ticked())->toEqual([
        ['system', 'changed the plan of', 'Olga', ['status' => ['from' => 'active', 'to' => 'grace'], 'end of grace' => ['from' => 'none', 'to' => '2027-02-18']], 'The end date has passed.'],
        ['system', 'changed the plan of', 'Olga', ['status' => ['from' => 'grace', 'to' => 'ended']], 'The end date has passed.'],
    ]);
    Event::assertDispatchedTimes(ActivationChanged::class, 2);
    expect(Site::query()->count())->toBe(3);
});

it('takes nothing early after a week without it, and gives grace its full length from the moment it runs', function () {
    ($this->plan)();
    ($this->at)('2027-02-17 15:30');
    expect(Saas::for($this->olga)->limit('sites'))->toBe(3); // Nobody ran it.

    ($this->tick)();
    expect(($this->now)())->toBe(['grace', '2027-02-24', 3])
        ->and(Subscription::query()->sole()->grace_ends_at->greaterThanOrEqualTo(now()->addDays(7)))->toBeTrue();

    ($this->at)('2027-02-25 00:00'); // Grace is over, and not a second time.
    ($this->tick)();
    expect(($this->now)())->toBe(['ended', '2027-02-24', 1]);
});

it('ends everything too when it runs once a day, with days because of that at most once', function (array $plan, array $steps) {
    ($this->plan)([...$plan, 'ends_at' => CarbonImmutable::parse('2027-02-10 23:59:59', 'Asia/Jakarta')]);
    $seen = [];
    foreach (range(0, 119) as $day) {
        $this->travelTo(CarbonImmutable::parse('2027-02-01 03:00', 'Asia/Jakarta')->addDays($day));
        ($this->tick)();
        [$status, $grace, $sites] = ($this->now)();
        $seen["{$status} {$grace}"] ??= now('Asia/Jakarta')->toDateString();
    }
    expect($seen)->toBe($steps)->and($sites)->toBe(1);

    Subscriptions::renew($this->olga->id);
    expect(Subscription::query()->sole()->extended_at)->toBeNull();
})->with([
    'paid' => [[], ['active ' => '2027-02-01', 'grace 2027-02-18' => '2027-02-11', 'grace 2027-02-26' => '2027-02-19', 'ended 2027-02-26' => '2027-02-27']],
    'cancelled' => [['cancelled_at' => new DateTimeImmutable('2027-01-11')], ['active ' => '2027-02-01', 'grace 2027-02-18' => '2027-02-11', 'ended 2027-02-18' => '2027-02-19']],
    'a trial' => [['status' => 'trialing'], ['trialing ' => '2027-02-01', 'grace 2027-02-18' => '2027-02-11', 'ended 2027-02-18' => '2027-02-19']],
]);

it('gives the larger plan no second extension to who chose a smaller one', function () {
    ($this->plan)(['next_product_id' => product(['sites' => 2], ['monthly_price' => 100])->id, 'next_interval' => 'month']);
    foreach (['2027-02-11' => ['grace', 3], '2027-02-19' => ['ended', 1]] as $day => $then) {
        ($this->at)("{$day} 03:00");
        ($this->tick)();
        expect([($this->now)()[0], ($this->now)()[2]])->toBe($then);
    }
});

it('goes by the same moment when the app has another time zone', function () {
    ($this->plan)();
    date_default_timezone_set('America/New_York');
    try {
        ($this->at)('2027-02-10 23:59:59');
        ($this->tick)();
        expect(($this->now)()[0])->toBe('active');
        ($this->at)('2027-02-11 00:00');
        ($this->tick)();
        expect(($this->now)())->toBe(['grace', '2027-02-18', 3]);
    } finally {
        date_default_timezone_set('UTC');
    }
});

it('ends without grace what was not paid for, or was cancelled', function (array $plan) {
    ($this->plan)($plan);
    ($this->tick)();
    expect(($this->now)()[0])->toBe($plan['status'] ?? 'active');

    ($this->at)('2027-02-11 00:00');
    ($this->tick)();
    expect(($this->now)())->toBe(['ended', null, 1]);
})->with(['a trial' => [['status' => 'trialing']], 'cancelled' => [['cancelled_at' => new DateTimeImmutable('2027-01-11')]]]);

it('leaves alone what has no end, or is paused', function (array $plan, string $status) {
    ($this->plan)($plan);
    ($this->at)('2028-01-01 00:00');
    $rows = ($this->rows)();
    ($this->tick)();
    expect(($this->rows)())->toBe($rows)->and(($this->now)()[0])->toBe($status);
})->with([
    'no end' => [['ends_at' => null], 'active'],
    'paused' => [['paused_at' => new DateTimeImmutable('2027-01-20')], 'active'],
    'paused in a trial' => [['paused_at' => new DateTimeImmutable('2027-01-20'), 'status' => 'trialing'], 'trialing'],
    'paused in grace' => [['paused_at' => new DateTimeImmutable('2027-01-20'), 'status' => 'grace', 'grace_ends_at' => new DateTimeImmutable('2027-01-21')], 'grace'],
]);

describe('how long grace is', function () {
    it('is what staff set for this person, else what is for everyone', function (?int $everyone, ?int $own, ?string $until, string $status, ?string $end) {
        $everyone === null || app(PlanSettings::class)->fill(['graceDays' => $everyone])->save();
        ($this->plan)();
        $own === null || override($this->olga, 'grace_days', $own, $until === null ? null : CarbonImmutable::parse($until));
        ($this->at)('2027-02-11 00:03');
        ($this->tick)();
        expect(array_slice(($this->now)(), 0, 2))->toBe([$status, $end]);
    })->with([
        'nothing set' => [null, null, null, 'grace', '2027-02-18'],
        'for everyone' => [3, null, null, 'grace', '2027-02-14'],
        'none for everyone' => [0, null, null, 'ended', null],
        'for them' => [3, 30, null, 'grace', '2027-03-13'],
        'none for them' => [3, 0, null, 'ended', null],
        'for them, until later' => [3, 30, '2027-03-01', 'grace', '2027-03-13'],
        'for them, until it was over' => [3, 30, '2027-02-01', 'grace', '2027-02-14'],
        'less than none' => [-5, null, null, 'ended', null],
    ]);

    it('does not change once it runs, whatever the setting becomes', function () {
        ($this->plan)();
        ($this->at)('2027-02-11 00:03');
        ($this->tick)();
        app(PlanSettings::class)->fill(['graceDays' => 1])->save();
        override($this->olga, 'grace_days', 90);

        ($this->at)('2027-02-18 12:00');
        ($this->tick)();
        expect(($this->now)())->toBe(['grace', '2027-02-18', 3]);
        ($this->at)('2027-02-19 00:00');
        ($this->tick)();
        expect(($this->now)()[0])->toBe('ended');
    });
});

describe('what staff gave until a day', function () {
    it('goes when it is over, is in the log, and what no longer fits goes out of use', function () {
        ($this->plan)();
        override($this->olga, 'sites', 1, now()->addDay());
        override($this->olga, 'custom_domain', 1, now()->addDay());
        override($this->olga, 'workspaces', 5, now()->addDays(2));
        override($mira = user('Mira'), 'sites', 4, now()->addDay());
        $garden = workspaces()->create($mira, 'Garden');
        array_map(fn (int $i): Site => site("G{$i}", $garden), range(1, 4));
        DB::table('sites')->update(['inactive_reason' => null]);
        ($this->tick)();
        expect(DB::table('saas_overrides')->count())->toBe(4);

        $this->travel(1)->days(); // To the second: from then on it gives nothing.
        ($this->tick)();
        expect(DB::table('saas_overrides')->pluck('key')->all())->toBe(['workspaces'])
            ->and(($this->now)())->toBe(['active', null, 3 + 1]) // Olga by her plan again, Mira as everyone
            ->and(ticked())->toEqual([
                ['system', 'changed the limits of', 'Olga', ['custom_domain' => ['from' => 'on until 2027-01-11', 'to' => 'the default'], 'sites' => ['from' => '1 until 2027-01-11', 'to' => 'the default']], 'The end date has passed.'],
                ['system', 'changed the limits of', 'Mira', ['sites' => ['from' => '4 until 2027-01-11', 'to' => 'the default']], 'The end date has passed.'],
            ]);
        $rows = ($this->rows)();
        ($this->tick)();
        expect(($this->rows)())->toBe($rows)->and(Subscription::query()->where('user_id', $mira->id)->exists())->toBeFalse();
    });

    it('fits what is in use at once, together with a plan that ended', function () {
        ($this->plan)(['status' => 'trialing']);
        override($this->olga, 'sites', 9, now()->addDay());
        array_map(fn (string $name): Site => site($name, $this->bakery), ['Four', 'Five']);
        Event::fake([ActivationChanged::class]);
        ($this->at)('2027-02-11 00:00');
        ($this->tick)();

        expect(($this->now)())->toBe(['ended', null, 1])->and(count(ticked()))->toBe(2);
        Event::assertDispatchedTimes(ActivationChanged::class, 4);
    });

    it('gives a new one no room meanwhile, though nobody ran it', function () {
        override($this->olga, 'sites', 9, now()->addDay());
        site('One', $this->bakery);
        $this->travel(2)->days();
        expect(fn () => site('Two', $this->bakery))->toThrow(LimitReached::class);
    });
});

it('is reported for whoever it fails for, holds up nobody, and is tried again', function () {
    Exceptions::fake();
    $people = array_map(fn (string $name): User => user($name), ['Ana', 'Ben', 'Cas']);
    foreach ($people as $person) {
        plan($person, []);
        override($person, 'sites', 5, now()->addDay());
    }
    ($this->at)('2027-02-11 00:00');
    Subscription::updating(function (Subscription $plan) use ($people): void {
        $plan->user_id === $people[1]->id && throw new RuntimeException('Broken');
    });
    $status = fn (): array => Subscription::query()->orderBy('user_id')->get()->map(fn (Subscription $plan): string => $plan->status->value)->all();

    try {
        $this->artisan('saas:tick')->expectsOutputToContain('It failed for 1')->assertFailed();
        Exceptions::assertReportedCount(1);
        expect($status())->toBe(['grace', 'active', 'grace'])
            ->and(DB::table('saas_overrides')->pluck('user_id')->all())->toBe([$people[1]->id]) // all of it is undone
            ->and(array_column(ticked(), 2))->toBe(['Ana', 'Ana', 'Cas', 'Cas']);
    } finally {
        Subscription::flushEventListeners();
    }
    ($this->tick)();
    expect($status())->toBe(['grace', 'grace', 'grace']);
});

it('changes nothing that it cannot write in the log', function () {
    Exceptions::fake();
    ($this->plan)();
    override($this->olga, 'sites', 5, now()->addDay());
    ($this->at)('2027-02-11 00:00');
    $rows = ($this->rows)();
    Activity::creating(fn () => throw new RuntimeException('The disk is full.'));
    try {
        $this->artisan('saas:tick')->assertFailed();
    } finally {
        Activity::flushEventListeners();
    }
    expect(($this->rows)())->toBe($rows);
});

it('finds everybody, a hundred at a time', function () {
    $product = product();
    $users = array_map(fn (int $i): array => ['name' => "P{$i}", 'email' => "p{$i}@example.com", 'password' => 'x'], range(1, 230));
    DB::table('users')->insert($users);
    $ids = DB::table('users')->where('password', 'x')->orderBy('id')->pluck('id');
    DB::table('saas_subscriptions')->insert($ids->map(fn (int $id): array => [
        'user_id' => $id, 'product_id' => $product->id, 'interval' => 'month', 'status' => 'active', 'includes' => '{}', 'starts_at' => '2026-01-01 00:00:00', 'ends_at' => '2026-02-01 00:00:00',
    ])->all());
    DB::enableQueryLog();
    ($this->tick)();

    $looked = array_filter(array_column(DB::getQueryLog(), 'query'), fn (string $sql): bool => str_contains($sql, 'union'));
    expect(DB::table('saas_subscriptions')->where('status', 'grace')->count())->toBe(230)
        ->and($looked)->toHaveCount(3)->each->toContain('limit 100');
});

it('is scheduled by the package in multi-tenant, and does nothing at all in single tenant', function () {
    $scheduled = fn (): array => array_values(array_filter(app(Schedule::class)->events(), fn (Scheduled $event): bool => str_contains((string) $event->command, 'saas:')));
    expect($scheduled())->toHaveCount(1)
        ->and([$scheduled()[0]->expression, $scheduled()[0]->withoutOverlapping, $scheduled()[0]->expiresAt])->toBe(['*/5 * * * *', true, 60]);

    ($this->plan)();
    override($this->olga, 'sites', 1, now()->addDay());
    ($this->at)('2027-06-01 00:00');
    $rows = ($this->rows)();
    $this->deploy(multiTenant: false);
    DB::enableQueryLog();
    $this->artisan('saas:tick')->assertSuccessful();
    expect($scheduled())->toBe([])->and(DB::getQueryLog())->toBe([]);
    $this->deploy(multiTenant: true);
    expect(($this->rows)())->toBe($rows);
});

it('tells staff when it has not run for an hour, and only when that matters', function () {
    $this->actingAs(staff('Rina', 'saas.customers.view'));
    $notices = fn (): string => json_encode($this->get('/admin')->assertOk()->inertiaProps('notices'));
    ($this->plan)();
    override($this->olga, 'sites', 5, now()->addDays(3));

    $this->travel(1)->days();
    expect($notices())->not->toContain('saas.tick'); // Nothing was over, so nothing was missed.
    $this->travel(2)->days();
    $this->travel(59)->minutes();
    expect($notices())->not->toContain('saas.tick');
    $this->travel(2)->minutes();
    expect($notices())->toContain('saas.tick');
    ($this->tick)();
    expect($notices())->not->toContain('saas.tick');

    ($this->at)('2027-02-10 22:00');
    expect($notices())->not->toContain('saas.tick');
    ($this->at)('2027-02-11 02:00');
    expect($notices())->toContain('saas.tick');
    Subscription::query()->update(['paused_at' => '2027-01-20 00:00:00']);
    expect($notices())->toContain('saas.tick', 'finish turning it on')->not->toContain('more than an hour ago');
    Subscription::query()->update(['paused_at' => null]);
    $this->actingAs(staff('Tom', 'saas.workspaces.view'));
    expect($notices())->not->toContain('saas.tick');
});

it('is what a renewal at the end undoes, also in grace', function () {
    ($this->plan)();
    ($this->at)('2027-02-14 12:00');
    ($this->tick)();
    Subscriptions::renew($this->olga->id);
    ($this->tick)();
    expect(($this->now)())->toBe(['active', null, 3])->and(Subscription::query()->sole()->interval)->toBe(Interval::Month)
        ->and(Subscription::query()->sole()->status)->toBe(SubscriptionStatus::Active);
});
