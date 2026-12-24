<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceNumber;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Plans\Interval;

/* Invoices that are made at the same moment. */
beforeEach(function () {
    raceBilling();
    // A plan for each: whoever buys the same one waits for that already, and would not show that the counter holds.
    $this->plans = array_map(fn (int $i): int => product(['sites' => 5], ['name' => "Plan {$i}", 'monthly_price' => 100])->id, range(1, 12));
    $this->people = array_map(fn (int $i): int => user("P{$i}", ['email' => "p{$i}@race.example.com"])->id, range(1, 12));
    $this->issue = fn (int $user, int $plan) => fn () => Invoices::issue($user, $plan, Interval::Month);
    $this->counters = fn (): array => Invoice::query()->pluck('number')->map(fn (string $number): int => (int) substr($number, -4))->sort()->values()->all();
});

it('has no gap and no number twice, also for the first ones ever', function () {
    $results = $this->race('saas_products', $this->plans[0], array_map($this->issue, $this->people, $this->plans));

    expect(array_unique($results))->toBe(['ok'])->and(($this->counters)())->toBe(range(1, 12))
        ->and(DB::table('saas_sequences')->value('value'))->toEqual(12);
});

it('has no gap when some of them are rolled back', function () {
    InvoiceNumber::prepare(); // As saving the Billing page does.
    $results = $this->race('saas_products', $this->plans[0], array_map(fn (int $user, int $i) => fn () => DB::transaction(function () use ($user, $i): void {
        ($this->issue)($user, $this->plans[$i])();
        usleep(5000);
        $i % 3 === 0 && throw new RuntimeException;
    }), $this->people, array_keys($this->people)));

    expect(array_count_values($results))->toEqual(['ok' => 8, RuntimeException::class => 4])->and(($this->counters)())->toBe(range(1, 8));
});

it('leaves one person who asks many times at once with one to pay', function () {
    $results = $this->race('users', $this->people[0], array_map(fn (int $plan) => ($this->issue)($this->people[0], $plan), array_slice($this->plans, 0, 8)));

    expect(array_unique($results))->toBe(['ok'])->and(Invoice::query()->where('status', InvoiceStatus::Open)->count())->toBe(1)
        ->and(($this->counters)())->toBe(range(1, 8));
});
