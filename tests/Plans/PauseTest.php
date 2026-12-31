<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/* The time that an app is single tenant counts for nobody (SPEC 2.3). */
beforeEach(function () {
    $this->zone = 'Asia/Jakarta';
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, $this->zone)->setTimezone(date_default_timezone_get()));
    /** The config value, on every server, and nothing else. The cache of the app stays. */
    $this->turn = function (bool $on): void {
        $ticked = cache('saas.ticked');
        $app = date_default_timezone_get();
        $this->config = ['sunrice-admin.timezone' => $this->zone];
        $this->deploy(multiTenant: $on);
        date_default_timezone_set($app);
        $ticked === null || cache()->forever('saas.ticked', $ticked);
    };
    /** What a command says. */
    $this->run = function (string $command, bool $ok = true): string {
        expect(Artisan::call($command))->toBe($ok ? 0 : 1);

        return (string) preg_replace(['/\.{3,}/', '/\s+/'], ['', ' '], Artisan::output());
    };
    $this->off = function (string $moment, string $options = ''): string {
        ($this->at)($moment);
        ($this->turn)(false);

        return ($this->run)(trim("saas:off {$options}"));
    };
    $this->on = function (string $moment, string $options = ''): string {
        ($this->at)($moment);
        ($this->turn)(true);

        return ($this->run)(trim("saas:on {$options}"));
    };
    /** Somebody with three sites and a plan for three: status, last day, last day of grace, and how many sites are in use. */
    $this->customer = function (string $name, array $attributes = []): User {
        $person = user($name);
        $plan = plan($person, ['sites' => 3]);
        $workspace = workspaces()->create($person, "{$name}'s");
        array_map(fn (int $i): Site => site("{$name} {$i}", $workspace), [1, 2, 3]);
        $plan->forceFill($attributes)->save();

        return $person;
    };
    $this->now = fn (User $of): array => [
        ($plan = Subscription::query()->firstWhere('user_id', $of->id))->status->value,
        $plan->ends_at === null ? null : Calendar::day($plan->ends_at),
        $plan->status->value === 'grace' ? Calendar::day($plan->grace_ends_at) : null,
        Site::query()->active()->where('name', 'like', "{$of->name} %")->count(),
    ];
    $this->end = fn (string $day): CarbonImmutable => CarbonImmutable::parse("{$day} 23:59:59", $this->zone)->utc();
    $this->rows = fn (): array => array_map(fn (string $table): array => DB::table($table)->orderBy('id')->get()->map(fn (object $row): array => (array) $row)->all(), ['saas_subscriptions', 'saas_overrides', 'sites', 'sunrice_activity']);
    ($this->turn)(true);
    ($this->at)('2027-01-10 09:00');
});

afterEach(fn () => date_default_timezone_set('UTC'));

it('gives thirty days that were left again, to the second, whatever the time between', function (string $zone, string $app, string $off, string $on) {
    $this->zone = $zone;
    date_default_timezone_set($app);
    ($this->turn)(true);
    ($this->at)('2027-01-05 09:00');
    $left = fn (string $moment, int $days): CarbonImmutable => CarbonImmutable::parse($moment, $zone)->addDays($days)->setTime(23, 59, 59);
    $olga = ($this->customer)('Olga', ['starts_at' => $left($off, -1), 'ends_at' => $left($off, 30)]);
    override($olga, 'sites', 9, $left($off, 12)->setTimezone($app));
    override($olga, 'workspaces', 4);

    ($this->off)($off);
    ($this->on)($on);

    $plan = Subscription::query()->sole();
    expect($plan->paused_at)->toBeNull()->and($plan->ends_at->getTimestamp())->toBe($left($on, 30)->getTimestamp())
        ->and($plan->starts_at->getTimestamp())->toBe($left($on, -1)->getTimestamp())
        ->and(CarbonImmutable::parse(DB::table('saas_overrides')->where('key', 'sites')->value('expires_at'))->getTimestamp())->toBe($left($on, 12)->getTimestamp())
        ->and(DB::table('saas_overrides')->where('key', 'workspaces')->value('expires_at'))->toBeNull();
})->with([
    'the same day' => ['Asia/Jakarta', 'UTC', '2027-02-01 10:00', '2027-02-01 17:00'],
    'one midnight, on one day in UTC' => ['Asia/Jakarta', 'UTC', '2027-02-01 23:30', '2027-02-02 00:30'],
    'no midnight, but one in UTC' => ['Asia/Jakarta', 'UTC', '2027-02-02 06:30', '2027-02-02 07:30'],
    'months' => ['Asia/Jakarta', 'UTC', '2027-02-01 10:00', '2027-09-17 08:00'],
    'more than a year' => ['Asia/Jakarta', 'Asia/Jakarta', '2027-02-01 10:00', '2028-04-01 08:00'],
    'the clock goes forward' => ['Europe/Amsterdam', 'UTC', '2027-03-20 10:00', '2027-04-10 09:00'],
    'the clock goes back' => ['America/New_York', 'Asia/Jakarta', '2027-10-20 22:00', '2027-11-20 01:00'],
    'the clock changes in the thirty days before' => ['Europe/Amsterdam', 'America/New_York', '2027-03-10 10:00', '2027-05-10 09:00'],
]);

it('moves a trial, grace, what was cancelled and what comes next, and leaves the rest', function () {
    $chosen = product(['sites' => 2], ['name' => 'Small', 'monthly_price' => 0]);
    $people = [
        'trial' => ($this->customer)('Ana', ['status' => 'trialing', 'trialed_at' => now(), 'ends_at' => ($this->end)('2027-01-24')]),
        'grace' => ($this->customer)('Ben', ['status' => 'grace', 'ends_at' => ($this->end)('2027-01-09'), 'grace_ends_at' => ($this->end)('2027-01-16')]),
        'cancelled' => ($this->customer)('Cleo', ['cancelled_at' => now(), 'ends_at' => ($this->end)('2027-01-20')]),
        'next' => ($this->customer)('Dodi', ['next_product_id' => $chosen->id, 'next_interval' => 'month', 'ends_at' => ($this->end)('2027-01-20')]),
        'forever' => ($this->customer)('Eva', ['ends_at' => null]),
        'ended' => ($this->customer)('Finn', ['status' => 'ended', 'ends_at' => ($this->end)('2027-01-02')]),
    ];
    $was = Subscription::query()->pluck('trialed_at', 'user_id')->all();
    $cancelled = Subscription::query()->firstWhere('user_id', $people['cancelled']->id)->cancelled_at;

    ($this->off)('2027-01-12 12:00');
    expect(Subscription::query()->whereNotNull('paused_at')->count())->toBe(4);
    ($this->on)('2027-04-22 12:00', '--apply-limits'); // a hundred days
    $this->artisan('saas:tick')->assertSuccessful();

    $now = fn (): array => array_map(fn (User $person): array => ($this->now)($person), $people);
    expect(Subscription::query()->pluck('trialed_at', 'user_id')->all())->toEqual($was)
        ->and(Subscription::query()->firstWhere('user_id', $people['cancelled']->id)->cancelled_at)->toEqual($cancelled)
        ->and(array_slice($now(), 0, 4))->toBe([
            'trial' => ['trialing', '2027-05-04', null, 3], 'grace' => ['grace', '2027-04-19', '2027-04-26', 3],
            'cancelled' => ['active', '2027-04-30', null, 3], 'next' => ['active', '2027-04-30', null, 3],
        ])->and($now()['forever'])->toBe(['active', null, null, 3])->and($now()['ended'][1])->toBe('2027-01-02');

    // From here on it goes as it would have.
    foreach (['2027-04-27', '2027-05-01', '2027-05-05'] as $day) {
        ($this->at)("{$day} 00:00");
        $this->artisan('saas:tick')->assertSuccessful();
    }
    expect(array_map(fn (array $of): string => $of[0], $now()))->toBe(['trial' => 'ended', 'grace' => 'ended', 'cancelled' => 'ended', 'next' => 'active', 'forever' => 'active', 'ended' => 'ended'])
        ->and($now()['next'])->toBe(['active', '2027-05-30', null, 2]);
});

it('counts from when it was turned off, also when the commands come hours or days later', function () {
    $olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-02-20')]);
    override($olga, 'sites', 5, ($this->end)('2027-01-21'));
    ($this->at)('2027-01-20 23:50');
    $this->artisan('saas:tick')->assertSuccessful();

    ($this->at)('2027-01-20 23:55');
    ($this->turn)(false);
    ($this->at)('2027-01-22 03:00');
    $this->artisan('saas:tick')->assertSuccessful(); // The scheduler of a server that is slow to follow.
    expect(($this->run)('saas:off'))->toContain('Plans: 1, limits: 1', 'as far as is known 2027-01-20', '--since=');

    // The config first, then ticks, and then the command.
    ($this->at)('2027-06-01 22:00');
    ($this->turn)(true);
    foreach (['22:05', '22:10'] as $time) {
        ($this->at)("2027-06-01 {$time}");
        $this->artisan('saas:tick')->assertSuccessful();
    }
    expect(($this->now)($olga)[0])->toBe('active')->and(Saas::for($olga)->limit('sites'))->toBe(5);
    ($this->at)('2027-06-01 23:00');
    ($this->run)('saas:on');

    expect(($this->now)($olga))->toBe(['active', '2027-07-02', null, 3]) // 31 days, as there were on 20 January
        ->and(Calendar::day(CarbonImmutable::parse(DB::table('saas_overrides')->value('expires_at'))))->toBe('2027-06-02');
});

it('takes the day that somebody says, and never one from before the last change', function () {
    $olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-02-20')]);
    ($this->at)('2027-01-15 12:00');
    $ben = ($this->customer)('Ben', ['ends_at' => ($this->end)('2027-02-20')]);
    ($this->off)('2027-01-20 12:00');
    $paused = fn (): array => Subscription::query()->orderBy('id')->get()->map(fn (Subscription $plan): string => Calendar::day($plan->paused_at))->all();
    expect($paused())->toBe(['2027-01-20', '2027-01-20']);

    foreach (['yesterday', '2027-13-01', '2027-01-21', '20-01-2027', ''] as $wrong) {
        expect(($this->run)("saas:off --since={$wrong}", ok: false))->toContain('is no day in the past', 'Nothing was changed');
    }
    ($this->run)('saas:off --since=2027-01-19 --dry-run');
    expect($paused())->toBe(['2027-01-20', '2027-01-20']);
    expect(($this->run)('saas:off --since=2027-01-12'))->toContain('Plans: 2, limits: 0');
    expect($paused())->toBe(['2027-01-12', '2027-01-15']);

    // Not a later one, and nothing is left to do for the same.
    foreach (['2027-01-18', '2027-01-12'] as $day) {
        expect(($this->run)("saas:off --since={$day}"))->toContain('to pause now Plans: 0, limits: 0');
    }
    expect($paused())->toBe(['2027-01-12', '2027-01-15']);
});

it('counts no day twice when it is turned off a second time', function (string $options) {
    $olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-02-20')]);
    override($olga, 'sites', 5, ($this->end)('2027-01-30'));
    ($this->at)('2027-01-20 11:55');
    $this->artisan('saas:tick');
    ($this->off)('2027-01-20 12:00');
    ($this->on)('2027-02-19 12:00');
    $said = ($this->off)('2027-02-19 12:10', $options); // Before a tick could run.
    expect($said)->toContain($options === '' ? 'as far as is known 2027-02-19' : 'as far as is known 2027-01-20');
    ($this->on)('2027-03-01 12:00');

    expect(($this->now)($olga)[1])->toBe('2027-04-01')
        ->and(Calendar::day(CarbonImmutable::parse(DB::table('saas_overrides')->value('expires_at'))))->toBe('2027-03-11');
})->with(['as it is known' => '', 'as somebody thinks' => '--since=2027-01-20']);

it('goes on with the day that somebody said', function () {
    $olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-02-20')]);
    ($this->at)('2027-01-20 11:55');
    $this->artisan('saas:tick')->assertSuccessful(); // The last one: the scheduler stood still from then on.
    ($this->off)('2027-01-24 12:00', '--since=2027-01-22');
    ($this->run)('saas:off');

    expect(Calendar::day(Subscription::query()->sole()->paused_at))->toBe('2027-01-22');
});

it('brings back no limit that was over by then', function () {
    $olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-02-20')]);
    override($olga, 'sites', 5, ($this->end)('2027-01-19'));
    ($this->off)('2027-01-20 12:00'); // Before a tick could remove it.
    ($this->turn)(true);
    expect(Saas::for($olga)->limit('sites'))->toBe(3)->and(DB::table('saas_overrides')->value('paused_at'))->toBeNull();
});

it('is left alone by the tick until saas:on, also when a limit of theirs is over', function () {
    $olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-01-19')]);
    ($this->off)('2027-01-20 12:00'); // Before a tick could end it.
    ($this->at)('2027-01-30 12:00');
    ($this->turn)(true);
    override($olga, 'custom_domain', 1, now()->subDay());
    $this->artisan('saas:tick')->assertSuccessful();
    expect(DB::table('saas_overrides')->count())->toBe(0)->and(($this->now)($olga))->toBe(['active', '2027-01-19', null, 3]);

    ($this->run)('saas:on');
    $this->artisan('saas:tick')->assertSuccessful();
    expect(($this->now)($olga))->toBe(['grace', '2027-01-29', '2027-02-06', 3]);
});

it('keeps the first day when it was turned on and off without saas:on in between', function () {
    $olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-02-20')]);
    ($this->off)('2027-01-20 12:00');
    ($this->at)('2027-02-01 12:00');
    ($this->turn)(true);
    $this->artisan('saas:tick')->assertSuccessful();
    ($this->off)('2027-02-05 12:00');
    ($this->on)('2027-02-19 12:00');

    expect(($this->now)($olga)[1])->toBe('2027-03-22');
});

it('shows first what it will do, changes nothing twice, and writes down what it moved', function () {
    $olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-02-20')]);
    override($olga, 'sites', 5, ($this->end)('2027-01-30'));
    $rows = ($this->rows)();
    foreach (['saas:off --dry-run', 'saas:off'] as $command) {
        expect(($this->run)($command))->toContain('that wait until it is on again Plans: 1, limits: 1', 'Nothing was changed');
    }
    ($this->at)('2027-01-20 12:00');
    ($this->turn)(false);
    expect(($this->run)('saas:off --dry-run'))->toContain('to pause now Plans: 1, limits: 1', 'nothing was changed');
    expect(($this->run)('saas:on --dry-run'))->toContain('Not paused', 'plans: 1, limits: 1', 'saas:off --since=');
    expect(($this->rows)())->toBe($rows);

    ($this->run)('saas:off');
    $rows = ($this->rows)();
    ($this->at)('2027-01-21 12:00');
    expect(($this->run)('saas:off'))->toContain('to pause now Plans: 0, limits: 0', 'Paused already, since 2027-01-20 Plans: 1, limits: 1');
    expect(($this->run)('saas:on'))->toContain('Paused since 2027-01-20, plans: 1, limits: 1', 'end 1 day later, and more');
    expect(($this->rows)())->toBe($rows);

    ($this->at)('2027-01-30 12:00');
    ($this->turn)(true);
    expect(($this->run)('saas:on --dry-run'))->toContain('end 10 days later')->and(($this->rows)())->toBe($rows);
    ($this->run)('saas:on');
    $rows = ($this->rows)();
    expect(array_map(fn (array $line): array => [$line['subject_id'], json_decode($line['properties'], true)['values']], array_slice($rows[3], -2)))->toEqual([
        [(string) $olga->id, ['sites' => ['from' => '5 until 2027-01-30', 'to' => '5 until 2027-02-09']]],
        [(string) $olga->id, ['end' => ['from' => '2027-02-20', 'to' => '2027-03-02']]],
    ]);
    ($this->at)('2027-02-05 12:00');
    expect(($this->run)('saas:on'))->not->toContain('Paused')->and(($this->rows)())->toBe($rows);
});

it('goes on where it was stopped', function (string $command, bool $on, string $column) {
    $people = array_map(fn (string $name): User => ($this->customer)($name, ['ends_at' => ($this->end)('2027-02-20')]), ['Ana', 'Ben', 'Cleo']);
    array_map(fn (User $person) => override($person, 'sites', 5, ($this->end)('2027-01-30')), $people);
    ($this->at)('2027-01-20 12:00');
    ($this->turn)(false);
    if ($on) {
        ($this->run)('saas:off');
        ($this->at)('2027-01-30 12:00');
        ($this->turn)(true);
    }
    [$writes, $stop] = [0, true];
    DB::listen(function (QueryExecuted $query) use (&$writes, &$stop, $column): void {
        if ($stop && str_starts_with($query->sql, 'update') && str_contains($query->sql, $column) && ++$writes === 2) {
            throw new Error('Killed.');
        }
    });
    try {
        Artisan::call($command);
    } catch (Error) {
    }
    $stop = false;
    $paused = fn (): int => Subscription::query()->whereNotNull('paused_at')->count() + DB::table('saas_overrides')->whereNotNull('paused_at')->count();
    expect($paused())->toBeGreaterThan(0)->toBeLessThan(6);

    ($this->run)($command);
    expect($paused())->toBe($on ? 0 : 6);
    if (! $on) {
        ($this->on)('2027-01-30 12:00');
    }
    foreach ($people as $person) {
        expect(($this->now)($person)[1])->toBe('2027-03-02');
    }
    expect(DB::table('saas_overrides')->pluck('expires_at')->map(fn (string $end): string => Calendar::day(CarbonImmutable::parse($end)))->unique()->all())->toBe(['2027-02-09']);
})->with(['saas:off' => ['saas:off', false, 'paused_at'], 'saas:on' => ['saas:on', true, 'paused_at']]);

it('holds nobody up when it fails for one, says so, and does that one the next time', function () {
    [$ana, $ben] = [($this->customer)('Ana', ['ends_at' => ($this->end)('2027-02-20')]), ($this->customer)('Ben', ['ends_at' => ($this->end)('2027-02-20')])];
    ($this->off)('2027-01-20 12:00');
    ($this->at)('2027-01-30 12:00');
    ($this->turn)(true);
    $fail = true;
    Subscription::saving(function (Subscription $plan) use (&$fail, $ana): void {
        $fail && $plan->user_id === $ana->id && throw new RuntimeException('Not this one.');
    });
    expect(($this->run)('saas:on', ok: false))->toContain('The dates of 1 person could not be moved')
        ->and(($this->now)($ana)[1])->toBe('2027-02-20')->and(($this->now)($ben)[1])->toBe('2027-03-02');
    $fail = false;
    ($this->run)('saas:on');
    expect(($this->now)($ana)[1])->toBe('2027-03-02')->and(($this->now)($ben)[1])->toBe('2027-03-02');
});

it('ends nobody that day when only the config was changed, off and on, also with an empty cache', function (string $on) {
    $people = [
        'period' => ($this->customer)('Ana', ['ends_at' => ($this->end)('2027-02-20')]),
        'trial' => ($this->customer)('Ben', ['status' => 'trialing', 'ends_at' => ($this->end)('2027-01-24')]),
        'cancelled' => ($this->customer)('Cleo', ['cancelled_at' => now(), 'ends_at' => ($this->end)('2027-01-30')]),
        'grace' => ($this->customer)('Dodi', ['status' => 'grace', 'ends_at' => ($this->end)('2027-01-09'), 'grace_ends_at' => ($this->end)('2027-01-16')]),
    ];
    ($this->at)('2027-01-12 12:00');
    ($this->turn)(false);
    ($this->at)($on);
    cache()->flush();
    ($this->turn)(true);
    expect(array_map(fn (User $of): int => ($this->now)($of)[3], $people))->each->toBe(3);
    $this->artisan('saas:tick')->assertSuccessful();
    ($this->at)('2027-06-07 23:59');
    $this->artisan('saas:tick')->assertSuccessful();
    expect(array_map(fn (User $of): array => ($this->now)($of), $people))->each->toMatchArray([0 => 'grace', 2 => '2027-06-08', 3 => 3]);
})->with(['2027-06-01 10:00', '2027-06-01 23:59:59']);

describe('on again, and saas:on still to come', function () {
    beforeEach(function () {
        $this->olga = ($this->customer)('Olga', ['ends_at' => ($this->end)('2027-02-20')]);
        override($this->olga, 'sites', 5, ($this->end)('2027-01-30'));
        ($this->off)('2027-01-20 12:00');
        ($this->at)('2027-04-20 12:00'); // ninety days
        ($this->turn)(true);
        $this->staff = staff('Rina', 'saas.customers.view', 'saas.customers.plan', 'saas.customers.dates', 'saas.customers.overrides');
        $this->url = "/admin/saas/customers/{$this->olga->id}";
        $this->version = fn (): string => Subscription::version(Subscription::query()->firstWhere('user_id', $this->olga->id));
    });

    it('shows everybody the dates as they will be, and staff whom to ask', function () {
        $rows = ($this->rows)();
        expect(notice($this->staff))->toContain('Ask your developer to finish turning it on.');
        $this->actingAs($this->staff)->get($this->url)->assertInertia(fn (Page $page) => $page->where('plan.end', '2027-05-21')
            ->where('limits', fn (Collection $limits): bool => $limits->firstWhere('key', 'sites')['own']['until'] === '2027-04-30')->etc());
        expect(json_encode(app(OwnPlan::class)->page($this->olga)))->toContain('2027-05-21')->and(($this->rows)())->toBe($rows);

        ($this->run)('saas:on');
        expect(notice($this->staff))->toBeNull();
    });

    it('moves the dates first when somebody changes something, and only once', function (string $who, array $then) {
        match ($who) {
            'the customer' => app(OwnPlan::class)->change($this->olga, 'cancel', ['version' => ($this->version)()]),
            'staff, the end' => $this->actingAs($this->staff)->post("{$this->url}/plan/dates", ['until' => '2027-06-30', 'version' => ($this->version)(), 'reason' => 'A favour'])->assertSessionHasNoErrors(),
            'staff, the limit' => $this->actingAs($this->staff)->post("{$this->url}/limits", ['key' => 'sites', 'to' => 'number', 'value' => 7, 'until' => '2027-05-15', 'reason' => 'A favour'])->assertSessionHasNoErrors(),
        };
        ($this->at)('2027-04-25 12:00');
        ($this->run)('saas:on');
        expect([($this->now)($this->olga)[1], Calendar::day(CarbonImmutable::parse(DB::table('saas_overrides')->value('expires_at')))])->toBe($then)
            ->and(Subscription::query()->sole()->paused_at)->toBeNull()->and(DB::table('saas_overrides')->value('paused_at'))->toBeNull();
    })->with([
        'the customer' => ['the customer', ['2027-05-21', '2027-05-05']],
        'staff, the end' => ['staff, the end', ['2027-06-30', '2027-05-05']],
        'staff, the limit' => ['staff, the limit', ['2027-05-26', '2027-05-15']],
    ]);

    it('keeps the limit in saas:on --keep, which has no end then', function (bool $on) {
        Site::query()->insert(array_map(fn (int $i): array => ['name' => "More {$i}", 'workspace_id' => Workspace::query()->sole()->id], range(1, 4)));
        ($this->turn)($on);
        ($this->run)('saas:on --keep');
        expect((array) DB::table('saas_overrides')->first())->toMatchArray(['value' => 7, 'expires_at' => null, 'paused_at' => null]);
    })->with(['on' => true, 'still off' => false]);
});

it('has nothing to say or do without plans, and asks nothing of an app that has none paused', function () {
    ($this->customer)('Olga', ['ends_at' => null]);
    $rows = ($this->rows)();
    expect(($this->off)('2027-01-20 12:00'))->toContain('Plans: 0, limits: 0')->not->toContain('--since');
    expect(($this->on)('2027-01-30 12:00'))->not->toContain('aused')->and(($this->rows)())->toBe($rows);
});
