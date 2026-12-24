<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

/**
 * What an amount is without tax, the tax, and with it (SPEC 6.4). Whole
 * units of the currency throughout, and counted in whole numbers: half a
 * unit of tax goes up. It is counted once, over all lines together, so the
 * three always add up.
 *
 * @internal
 */
final readonly class Tax
{
    private function __construct(public int $subtotal, public int $tax, public int $total) {}

    /** @param  int  $rate  in hundredths of a percent */
    public static function of(int $amount, int $rate, bool $included): self
    {
        if ($included) {
            $tax = self::part($amount, $rate, 10_000 + $rate);

            return new self($amount - $tax, $tax, $amount);
        }
        $tax = self::part($amount, $rate, 10_000);

        return new self($amount, $tax, $amount + $tax);
    }

    /** "11", "11.5" or "0.25" */
    public static function percent(int $rate): string
    {
        return rtrim(rtrim(sprintf('%d.%02d', intdiv($rate, 100), $rate % 100), '0'), '.');
    }

    private static function part(int $amount, int $rate, int $of): int
    {
        return intdiv(2 * $amount * $rate + $of, 2 * $of);
    }
}
