<?php

declare(strict_types=1);

use Sunrice\Saas\Billing\Tax;

it('counts tax in whole units, half a unit up', function (int $amount, int $rate, array $added, array $included) {
    $said = fn (Tax $sums): array => [$sums->subtotal, $sums->tax, $sums->total];

    expect($said(Tax::of($amount, $rate, false)))->toBe($added)->and($said(Tax::of($amount, $rate, true)))->toBe($included);
})->with([
    'no tax' => [100_000, 0, [100_000, 0, 100_000], [100_000, 0, 100_000]],
    'a round amount' => [100_000, 1100, [100_000, 11_000, 111_000], [90_090, 9_910, 100_000]],
    'an awkward one' => [99_999, 1100, [99_999, 11_000, 110_999], [90_089, 9_910, 99_999]],
    'exactly half' => [50, 1100, [50, 6, 56], [45, 5, 50]],
    'just under half' => [40, 1100, [40, 4, 44], [36, 4, 40]],
    'half in the price' => [3, 2000, [3, 1, 4], [2, 1, 3]],
    'a rate with decimals' => [12_345, 1175, [12_345, 1_451, 13_796], [11_047, 1_298, 12_345]],
    'the smallest amount' => [1, 1100, [1, 0, 1], [1, 0, 1]],
    'the smallest rate' => [5_000, 1, [5_000, 1, 5_001], [5_000, 0, 5_000]],
    'all of it' => [101, 10_000, [101, 101, 202], [50, 51, 101]],
    'the highest price' => [999_999_999_999, 1100, [999_999_999_999, 110_000_000_000, 1_109_999_999_999], [900_900_900_900, 99_099_099_099, 999_999_999_999]],
]);

it('always adds up', function () {
    foreach ([0, 1, 250, 1100, 1175, 3333, 10_000] as $rate) {
        foreach ([...range(1, 300), 99_999, 1_234_567] as $amount) {
            [$added, $included] = [Tax::of($amount, $rate, false), Tax::of($amount, $rate, true)];
            expect([$added->subtotal, $added->subtotal + $added->tax])->toBe([$amount, $added->total])
                ->and([$included->total, $included->subtotal + $included->tax])->toBe([$amount, $amount])
                ->and(abs($included->subtotal * $rate / 10_000 - $included->tax))->toBeLessThanOrEqual(1);
        }
    }
});

it('says a rate as people do', function (int $rate, string $said) {
    expect(Tax::percent($rate))->toBe($said);
})->with([[0, '0'], [1100, '11'], [1150, '11.5'], [25, '0.25'], [5, '0.05'], [10_000, '100']]);
