<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use LogicException;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Utc;

/**
 * What one person has to pay, or paid, for one period of a plan. Made by
 * Invoices only. It is theirs and never of a workspace.
 *
 * What it says is a copy of that moment, and is never edited: to correct
 * one, void it and issue another.
 *
 * @phpstan-type Party array{name: string, email: string, address: string, tax_number: string}
 *
 * @property int $id
 * @property string $number
 * @property int $user_id
 * @property InvoiceStatus $status
 * @property int $product_id
 * @property Interval $interval
 * @property CarbonImmutable|null $period_start
 * @property CarbonImmutable|null $period_end
 * @property array{name: string, includes: array<string, int|null>} $product
 * @property Party $customer
 * @property Party $seller
 * @property list<array{name: string, interval: string, amount: int}> $lines
 * @property string $currency
 * @property int $subtotal
 * @property int $tax_rate in hundredths of a percent
 * @property bool $tax_included
 * @property int $tax
 * @property int $total
 * @property CarbonImmutable $issued_at
 * @property CarbonImmutable $due_at
 * @property CarbonImmutable|null $paid_at
 * @property CarbonImmutable|null $voided_at
 *
 * @internal
 */
final class Invoice extends Model
{
    /** What moves on. All the rest is as it was issued. */
    private const MOVES = ['status', 'period_start', 'period_end', 'paid_at', 'voided_at', 'updated_at'];

    protected $table = 'saas_invoices';

    protected $casts = [
        'user_id' => 'integer', 'product_id' => 'integer', 'status' => InvoiceStatus::class, 'interval' => Interval::class,
        'product' => 'array', 'customer' => 'array', 'seller' => 'array', 'lines' => 'array',
        'subtotal' => 'integer', 'tax_rate' => 'integer', 'tax_included' => 'boolean', 'tax' => 'integer', 'total' => 'integer',
        'period_start' => Utc::class, 'period_end' => Utc::class, 'issued_at' => Utc::class, 'due_at' => Utc::class, 'paid_at' => Utc::class, 'voided_at' => Utc::class,
    ];

    protected static function booted(): void
    {
        self::updating(function (self $invoice): void {
            $edited = array_diff(array_keys($invoice->getDirty()), self::MOVES);
            $edited === [] || throw new LogicException('An issued invoice is never edited: '.implode(', ', $edited).'.');
            $invoice->getOriginal('status') === InvoiceStatus::Open || throw new LogicException('A paid or void invoice stays that.');
        });
        self::deleting(fn () => throw new LogicException('An issued invoice is never deleted. Void it.'));
    }
}
