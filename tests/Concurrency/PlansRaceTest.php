<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->person = fn (string $name): User => user($name, ['email' => "{$name}@race.example.com"]);
    $this->olga = ($this->person)('olga');
    $this->bakery = workspaces()->create($this->olga, 'Race bakery');
});

it('leaves no more in use than the plan includes, though twenty are made while it becomes less', function () {
    Subscriptions::start($this->olga->id, product(['sites' => 50]), Interval::Month);
    $less = product(['sites' => 3]);

    $results = $this->race('users', $this->olga->id, [
        ...array_fill(0, 10, fn () => DB::transaction(fn () => site('New', $this->bakery))),
        fn () => Subscriptions::start($this->olga->id, $less, Interval::Month),
        ...array_fill(0, 10, fn () => DB::transaction(fn () => site('New', $this->bakery))),
    ]);

    expect(Saas::for($this->olga)->limit('sites'))->toBe(3)
        ->and(Site::query()->where('workspace_id', $this->bakery->id)->whereNull('inactive_reason')->count())->toBeLessThanOrEqual(3)
        ->and(array_diff($results, ['ok', LimitReached::class]))->toBe([]);
});

it('gives one next period when it is asked for twice at once', function () {
    $plan = Subscriptions::start($this->olga->id, product(['sites' => 5]), Interval::Month);
    $plan->forceFill(['ends_at' => $ended = now()->subDay()->startOfSecond()])->save();

    $results = $this->race('users', $this->olga->id, array_fill(0, 5, fn () => Subscriptions::renew($this->olga->id)));

    expect(array_count_values($results))->toEqual(['ok' => 1, LogicException::class => 4])
        ->and($plan->fresh()->ends_at->toDateString())->toBe($ended->addMonthNoOverflow()->toDateString());
});

it('gives twenty people their first plan at the same moment', function () {
    $people = array_map(fn (int $i): int => ($this->person)("p{$i}")->id, range(1, 20));
    $product = product(['sites' => 5]);

    $results = $this->race('saas_products', $product->id, array_map(fn (int $id) => fn () => Subscriptions::start($id, $product, Interval::Month), $people));

    expect(array_count_values($results))->toBe(['ok' => 20])
        ->and(Subscription::query()->whereIn('user_id', $people)->count())->toBe(20);
});

it('goes by the plan as it is now, inside a transaction that read before', function () {
    Subscriptions::start($this->olga->id, product(['sites' => 2]), Interval::Month);

    DB::transaction(function (): void {
        expect(Saas::for($this->olga)->remaining('sites'))->toBe(2);
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        DB::connection('second')->table('saas_subscriptions')->where('user_id', $this->olga->id)->update(['includes' => '{"sites": 0}']);
        expect(Saas::for($this->olga)->remaining('sites'))->toBe(2); // still the old moment

        expect(fn () => site('New', $this->bakery))->toThrow(LimitReached::class);
    });
});

it('sees a first plan that was made since the transaction around it began', function (Closure $change, string $status) {
    $plan = Subscriptions::start($this->olga->id, product(['sites' => 2]), Interval::Month);
    $row = [...$plan->getAttributes(), 'ends_at' => '2026-01-01 00:00:00'];
    DB::table('saas_subscriptions')->delete();

    DB::transaction(function () use ($change, $row): void {
        expect(Subscription::query()->count())->toBe(0);
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        DB::connection('second')->table('saas_subscriptions')->insert($row);
        expect(Subscription::query()->count())->toBe(0); // still the old moment
        $change->call($this);
    });

    expect(Subscription::query()->where('user_id', $this->olga->id)->sole())->id->toBe($plan->id)->status->value->toBe($status);
})->with([
    'start' => [fn () => Subscriptions::start($this->olga->id, product(['sites' => 9]), Interval::Year), 'active'],
    'renew' => [fn () => Subscriptions::renew($this->olga->id), 'active'],
    'end' => [fn () => Subscriptions::end($this->olga->id), 'ended'],
]);
