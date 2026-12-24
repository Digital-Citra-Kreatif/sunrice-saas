<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceNumber;

beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    ($this->at)('2026-07-01 09:00');
    $this->ana = user('Ana');
    $this->numbers = fn (int $count = 1): array => array_map(fn (): string => invoice($this->ana)->number, range(1, $count));
    $this->next = fn (array $settings = []): string => InvoiceNumber::next((new BillingSettings)->fill($settings));
    $this->check = fn (array $settings): bool => InvoiceNumber::check((new BillingSettings)->fill($settings)) === null;
});

it('counts from 1, and says the next one before it is taken', function () {
    expect(($this->next)())->toBe('INV/2026/0001')->and(($this->numbers)(2))->toBe(['INV/2026/0001', 'INV/2026/0002'])
        ->and(($this->next)())->toBe('INV/2026/0003')->and(($this->next)())->toBe('INV/2026/0003');
});

it('gives a number again whose invoice was rolled back', function () {
    ($this->numbers)();
    try {
        DB::transaction(fn () => [($this->numbers)(), throw new RuntimeException]);
    } catch (RuntimeException) {
    }
    expect(($this->numbers)())->toBe(['INV/2026/0002'])->and(Invoice::query()->pluck('number')->all())->toBe(['INV/2026/0001', 'INV/2026/0002']);
});

it('starts again with the new year of the business, or never', function (bool $yearly, string $first) {
    billing(['numberYearly' => $yearly]);
    ($this->at)('2026-12-31 23:59:59');
    expect(($this->numbers)(2))->toBe(['INV/2026/0001', 'INV/2026/0002']);
    ($this->at)('2027-01-01 00:00'); // still 2026 in UTC
    expect(($this->next)())->toBe($first)->and(($this->numbers)())->toBe([$first]);
})->with(['each year' => [true, 'INV/2027/0001'], 'never' => [false, 'INV/2027/0003']]);

it('goes on when the format changes, and keeps the choice to start again for the next new year', function () {
    ($this->numbers)(2);
    billing(['numberFormat' => 'F-{number}-{month}{year}', 'numberDigits' => 2, 'numberYearly' => true]);
    expect(($this->numbers)())->toBe(['F-03-072026']);
    billing(['numberFormat' => 'F{year}.{number}', 'numberDigits' => 1, 'numberYearly' => false]);
    expect(($this->numbers)(8)[7])->toBe('F2026.11');
    billing(['numberFormat' => 'F{year}.{number}', 'numberDigits' => 1, 'numberYearly' => true]);
    expect(($this->next)())->toBe('F2026.12');
    ($this->at)('2027-02-01 09:00');
    expect(($this->next)())->toBe('F2027.1');
});

it('comes back to no number of an earlier year when the clock or the time zone goes back', function () {
    ($this->at)('2027-01-01 00:30');
    ($this->numbers)(2);
    config(['sunrice-admin.timezone' => 'UTC']); // where it is 2026 again
    expect(($this->numbers)())->toBe(['INV/2027/0003']);
});

it('refuses a format that could give a number twice, or is none', function (array $settings, string $why) {
    expect(fn () => ($this->check)($settings))->toThrow(ValidationException::class, $why);
})->with([
    'without the counter' => [['numberFormat' => 'INV/{year}'], 'Use {number} once'],
    'with two counters' => [['numberFormat' => '{number}/{year}/{number}'], 'Use {number} once'],
    'without the year, when it starts again' => [['numberFormat' => 'INV/{month}/{number}'], 'the same number would come back'],
    'with a placeholder that is none' => [['numberFormat' => 'INV/{day}/{year}/{number}'], 'without spaces'],
    'with a space' => [['numberFormat' => 'INV {year} {number}'], 'without spaces'],
    'with something nobody sees' => [['numberFormat' => "INV/{year}/{number}\u{200B}"], 'without spaces'],
    'with a line break' => [['numberFormat' => "INV/{year}/{number}\n"], 'without spaces'],
    'with markup' => [['numberFormat' => '<b>{year}{number}'], 'without spaces'],
]);

it('takes any other', function (array $settings) {
    expect(($this->check)($settings))->toBeTrue();
})->with([
    [['numberFormat' => 'INV/{year}/{number}']], [['numberFormat' => '{number}{year}', 'numberDigits' => 1]], [['numberFormat' => '{year}{month}{number}']],
    [['numberFormat' => 'ACME-{number}', 'numberYearly' => false]], [['numberFormat' => '#{number}', 'numberYearly' => false, 'numberDigits' => 10]],
]);

it('refuses a format that would come to a number that was issued', function (array $before, int $count, array $then, ?string $twice) {
    billing(['numberDigits' => 1, 'numberYearly' => false, ...$before]);
    ($this->numbers)($count);
    $check = fn () => ($this->check)(['numberDigits' => 1, 'numberYearly' => false, ...$then]);

    $twice === null ? expect($check())->toBeTrue() : expect($check)->toThrow(ValidationException::class, "come to {$twice} again");
})->with([
    'the same format goes on' => [['numberFormat' => 'A{number}'], 3, ['numberFormat' => 'A{number}'], null],
    // A12 was issued, and "A1" with a counter gets to it at 2.
    'behind the counter' => [['numberFormat' => 'A{number}'], 12, ['numberFormat' => 'A1{number}'], null],
    'before the counter' => [['numberFormat' => 'A1{number}'], 2, ['numberFormat' => 'A{number}'], 'A11'],
    'in other letters, which the database takes for the same' => [['numberFormat' => 'a1{number}'], 2, ['numberFormat' => 'A{number}'], 'a11'],
    'other digits are another number' => [['numberFormat' => 'A1{number}'], 2, ['numberFormat' => 'A{number}', 'numberDigits' => 4], null],
    // Issued now, with next year in it as a text.
    'a year to come' => [['numberFormat' => 'A2027/{number}'], 2, ['numberFormat' => 'A{year}/{number}', 'numberYearly' => true], 'A2027/1'],
    'a year to come, going on' => [['numberFormat' => 'A2027/{number}'], 2, ['numberFormat' => 'A{year}/{number}'], null],
    'a year that has passed' => [['numberFormat' => 'A2025/{number}'], 2, ['numberFormat' => 'A{year}/{number}', 'numberYearly' => true], null],
]);

it('has the database as the last guard', function () {
    ($this->numbers)();
    DB::table('saas_sequences')->update(['value' => 0]);

    expect(fn () => ($this->numbers)())->toThrow(UniqueConstraintViolationException::class)
        ->and(DB::table('saas_sequences')->value('value'))->toEqual(0);
});
