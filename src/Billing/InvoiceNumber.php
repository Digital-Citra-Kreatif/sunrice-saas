<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use LogicException;
use Sunrice\Saas\Calendar;

/**
 * The number of an invoice, in the format of staff (SPEC 6.5). The counter is
 * a row that is locked until the transaction of the invoice is over: whoever
 * is next waits, and a number that is rolled back is given to them.
 *
 * @internal
 */
final class InvoiceNumber
{
    private const KEY = 'invoice';

    /**
     * Makes the counter, when staff save the Billing page: before there can be
     * an invoice. If the first invoices ever had to make it, and one of them
     * is rolled back, MySQL lets the others that wait for it deadlock.
     */
    public static function prepare(): void
    {
        if (DB::table('saas_sequences')->where('key', self::KEY)->doesntExist()) {
            // Two can come here at once: the second waits, and changes nothing.
            DB::table('saas_sequences')->upsert(['key' => self::KEY, 'value' => 0, 'year' => 0], ['key'], ['key']);
        }
    }

    /** The next one, for an invoice that is written in the same transaction. */
    public static function take(BillingSettings $settings): string
    {
        DB::transactionLevel() > 0 || throw new LogicException('An invoice number is taken in the transaction that writes the invoice.');
        self::prepare(); // For an app that sets up billing in code.
        $row = DB::table('saas_sequences')->where('key', self::KEY);
        [$value, $year] = self::after($row->clone()->lockForUpdate()->first(), $settings);
        $row->update(['value' => $value, 'year' => $year]);

        return self::said($settings, $value, $year, self::month());
    }

    /** What the next one would be. Nothing is taken. */
    public static function next(BillingSettings $settings): string
    {
        [$value, $year] = self::after(DB::table('saas_sequences')->where('key', self::KEY)->first(), $settings);

        return self::said($settings, $value, $year, self::month());
    }

    /** Refuses a format that could give one number twice. */
    public static function check(BillingSettings $settings): void
    {
        $refuse = fn (string $why) => throw ValidationException::withMessages(['numberFormat' => $why]);
        $format = $settings->numberFormat;
        // The database sees no difference between "INV" and "inv ": so no spaces, and no other alphabets.
        if (preg_match('~\A[A-Za-z0-9/._#-]+\z~', str_replace(['{number}', '{year}', '{month}'], '1', $format)) !== 1) {
            $refuse(__('Use letters, digits, / - . _ # and the placeholders below, without spaces.'));
        }
        if (substr_count($format, '{number}') !== 1 || substr_count($format, '{year}') > 1 || substr_count($format, '{month}') > 1) {
            $refuse(__('Use {number} once, and {year} and {month} no more than once.'));
        }
        if ($settings->numberYearly && ! str_contains($format, '{year}')) {
            $refuse(__('Counting starts again each year, so the same number would come back. Put {year} in the format, or never start again.'));
        }
        $twice = self::twice($settings);
        $twice === null || $refuse(__('This would come to :number again, which was issued before. Change something else in the format too.', ['number' => $twice]));
    }

    /** A number that was issued, and that this format would come to again. */
    private static function twice(BillingSettings $settings): ?string
    {
        [$next, $now] = self::after(DB::table('saas_sequences')->where('key', self::KEY)->first(), $settings);
        $places = ['{number}' => '(?<number>\d{1,18})', '{year}' => '(?<year>\d{4})', '{month}' => '(?<month>0[1-9]|1[0-2])'];
        $pattern = '~\A'.strtr(preg_quote($settings->numberFormat, '~'), array_combine(array_map(fn (string $place): string => preg_quote($place, '~'), array_keys($places)), $places)).'\z~i';

        foreach (DB::table('saas_invoices')->select('number')->orderBy('id')->cursor() as $row) {
            $number = is_string($row->number) ? $row->number : '';
            if (preg_match($pattern, $number, $found) !== 1) {
                continue;
            }
            [$value, $year] = [(int) $found['number'], (int) ($found['year'] ?? $now)];
            $comes = $year === $now ? $value >= $next : $year > $now && ($settings->numberYearly || $value >= $next);
            if ($comes && strcasecmp(self::said($settings, $value, $year, $found['month'] ?? ''), $number) === 0) {
                return $number;
            }
        }

        return null;
    }

    /**
     * The value and the year after this one. Never an earlier year than the
     * last: it would come back to numbers that were given.
     *
     * @return array{int, int}
     */
    private static function after(?object $last, BillingSettings $settings): array
    {
        ['value' => $value, 'year' => $year] = (array) $last + ['value' => 0, 'year' => 0];
        [$value, $year] = [is_numeric($value) ? (int) $value : 0, is_numeric($year) ? (int) $year : 0];
        $now = max($year, now(Calendar::zone())->year);

        return [$settings->numberYearly && $now > $year ? 1 : $value + 1, $now];
    }

    private static function said(BillingSettings $settings, int $value, int $year, string $month): string
    {
        return strtr($settings->numberFormat, [
            '{number}' => str_pad((string) $value, $settings->numberDigits, '0', STR_PAD_LEFT), '{year}' => (string) $year, '{month}' => $month,
        ]);
    }

    private static function month(): string
    {
        return now(Calendar::zone())->format('m');
    }
}
