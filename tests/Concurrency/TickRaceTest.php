<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\Tick;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/*
 * Each tick has looked up who is due before it waits for the person, who is
 * locked: what it saw is out of date when it gets its turn.
 */
beforeEach(function () {
    $this->person = fn (string $name): User => user($name, ['email' => "{$name}@race.example.com"]);
    $this->olga = ($this->person)('olga');
    $this->bakery = workspaces()->create($this->olga, 'Race bakery');
    $this->tick = fn () => app(Tick::class)->run()[1] === 0 ?: throw new RuntimeException('It failed for somebody.');
    /** A change by somebody else, just before the ticks get their turn. */
    $this->during = fn (Closure $change): array => $this->raceAfter('users', $this->olga->id, $change, array_fill(0, 4, $this->tick));
    $this->lines = fn (): array => DB::table('sunrice_activity')->where('subject_type', 'customer')->orderBy('id')->pluck('properties')->map(fn (string $line): array => json_decode($line, true)['values'])->all();
});

afterEach(function () {
    if ($this->app !== null) {
        DB::table('sunrice_activity')->where('subject_type', 'customer')->delete();
    }
});

it('does it once when four run at the same moment', function () {
    $people = [$this->olga->id, ...array_map(fn (int $i): int => ($this->person)("p{$i}")->id, range(1, 9))];
    $product = product(['sites' => 5]);
    foreach ($people as $id) {
        Subscriptions::start($id, $product, Interval::Month)->forceFill(['ends_at' => now()->subHour()])->save();
        override(User::query()->findOrFail($id), 'sites', 9, now()->subHour());
    }

    $results = ($this->during)(fn () => null);

    expect($results)->each->toBe('ok')
        ->and(Subscription::query()->whereIn('user_id', $people)->pluck('status')->map->value->unique()->all())->toBe(['grace'])
        ->and(DB::table('saas_overrides')->whereIn('user_id', $people)->count())->toBe(0)
        ->and(($this->lines)())->toHaveCount(20);
});

it('undoes no renewal that came in between', function (string $status) {
    $plan = Subscriptions::start($this->olga->id, product(['sites' => 5]), Interval::Month);
    $plan->forceFill(['status' => $status, 'ends_at' => now()->subHour(), 'grace_ends_at' => $status === 'grace' ? now()->subMinute() : null])->save();

    $results = ($this->during)(fn () => Subscriptions::renew($this->olga->id));

    expect($results)->each->toBe('ok')->and(($this->lines)())->toBe([])
        ->and($plan->fresh())->status->value->toBe('active')->grace_ends_at->toBeNull()
        ->and($plan->fresh()->ends_at->isFuture())->toBeTrue();
})->with(['active', 'grace']);

it('leaves alone what was paused in between', function () {
    $plan = Subscriptions::start($this->olga->id, product(['sites' => 5]), Interval::Month);
    $plan->forceFill(['ends_at' => now()->subHour()])->save();

    $results = ($this->during)(fn () => DB::table('saas_subscriptions')->where('user_id', $this->olga->id)->update(['paused_at' => now('UTC')]));

    expect($results)->each->toBe('ok')->and($plan->fresh()->status->value)->toBe('active');
});

it('takes away nothing that staff gave again in between', function () {
    $longer = now()->addMonth()->startOfSecond();
    override($this->olga, 'sites', 9, now()->subHour());
    DB::transaction(fn () => array_map(fn (int $i) => Site::query()->insert(['name' => "S{$i}", 'workspace_id' => $this->bakery->id]), range(1, 9)));

    $results = ($this->during)(fn () => DB::table('saas_overrides')->where('user_id', $this->olga->id)->update(['expires_at' => $longer]));

    expect($results)->each->toBe('ok')->and(($this->lines)())->toBe([])
        ->and(DB::table('saas_overrides')->where('user_id', $this->olga->id)->value('expires_at'))->toBe($longer->toDateTimeString())
        ->and(Site::query()->where('workspace_id', $this->bakery->id)->whereNull('inactive_reason')->count())->toBe(9);
});

it('waits for nobody else than the person it is about', function () {
    $people = array_map(fn (int $i): int => ($this->person)("p{$i}")->id, range(1, 20));
    $product = product(['sites' => 5]);
    foreach (array_chunk($people, 2) as [$due, $other]) {
        Subscriptions::start($due, $product, Interval::Month)->forceFill(['ends_at' => now()->subHour()])->save();
        override(User::query()->findOrFail($due), 'sites', 9, now()->subHour());
        Subscriptions::start($other, $product, Interval::Month);
    }

    // Ticks, while others get their first limit or another plan.
    $results = $this->race('users', $people[0], [
        $this->tick, $this->tick,
        ...array_map(fn (int $id) => fn () => Subscriptions::start($id, $product, Interval::Year), array_filter($people, fn (int $id): bool => ! in_array($id, array_column(array_chunk($people, 2), 0), true))),
    ]);

    expect($results)->each->toBe('ok')
        ->and(Subscription::query()->whereIn('user_id', $people)->where('status', 'grace')->count())->toBe(10)
        ->and(Subscription::query()->whereIn('user_id', $people)->where('interval', 'year')->count())->toBe(10);
});
