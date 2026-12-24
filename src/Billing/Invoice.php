<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use LogicException;
use Sunrice\Saas\Calendar;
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
 * @property list<array{name: string, interval: string, amount: int}> $lines first the plan, by the month or year. Then what comes off, with "credit" for the interval and the number of the other invoice
 * @property bool $renews whether it is for the period that follows on the one they have
 * @property int $credit
 * @property int $worth what its period was given for, as its price counts: with what was credited on it. Zero until it is paid
 * @property int $credited how much of the total went to a later invoice
 * @property array<int, int>|null $credits what its credit took of the total of others, by their id. Null when that is undone, and until it is paid
 * @property int $reminded the last of the mails about it, as Renewals numbers them
 * @property string $currency
 * @property int $subtotal
 * @property int $tax_rate in hundredths of a percent
 * @property bool $tax_included
 * @property int $tax
 * @property int $total
 * @property CarbonImmutable $issued_at
 * @property CarbonImmutable $due_at
 * @property CarbonImmutable|null $paused_at
 * @property CarbonImmutable|null $paid_at
 * @property CarbonImmutable|null $voided_at
 *
 * @internal
 */
final class Invoice extends Model
{
    /** What moves on. All the rest is as it was issued. */
    private const MOVES = ['status', 'period_start', 'period_end', 'paid_at', 'voided_at', 'worth', 'credits', 'reminded', 'paused_at', 'updated_at'];

    /** And of one that is paid: its period can start later, and what is left of that can be credited, until that is undone. */
    private const MOVES_PAID = ['period_start', 'period_end', 'worth', 'credited', 'credits', 'updated_at'];

    protected $table = 'saas_invoices';

    protected $attributes = ['renews' => false, 'credit' => 0, 'worth' => 0, 'credited' => 0, 'reminded' => 0];

    protected $casts = [
        'user_id' => 'integer', 'product_id' => 'integer', 'status' => InvoiceStatus::class, 'interval' => Interval::class,
        'product' => 'array', 'customer' => 'array', 'seller' => 'array', 'lines' => 'array', 'credits' => 'array',
        'subtotal' => 'integer', 'tax_rate' => 'integer', 'tax_included' => 'boolean', 'tax' => 'integer', 'total' => 'integer',
        'renews' => 'boolean', 'credit' => 'integer', 'worth' => 'integer', 'credited' => 'integer', 'reminded' => 'integer',
        'period_start' => Utc::class, 'period_end' => Utc::class, 'issued_at' => Utc::class, 'due_at' => Utc::class, 'paused_at' => Utc::class, 'paid_at' => Utc::class, 'voided_at' => Utc::class,
    ];

    /** The last day to pay it: with the days added that it was paused until now, while it can still be paid. */
    public function due(): CarbonImmutable
    {
        return $this->paused_at === null || $this->status !== InvoiceStatus::Open ? $this->due_at : Calendar::later($this->due_at, Calendar::daysSince($this->paused_at));
    }

    protected static function booted(): void
    {
        self::updating(function (self $invoice): void {
            $status = $invoice->getOriginal('status');
            $invoice->isDirty('status') && $status !== InvoiceStatus::Open && throw new LogicException('A paid or void invoice stays that.');
            $edited = array_diff(array_keys($invoice->getDirty()), $status === InvoiceStatus::Paid ? self::MOVES_PAID : [...self::MOVES, ...($invoice->getOriginal('paused_at') === null ? [] : ['due_at'])]);
            $edited === [] || throw new LogicException('An issued invoice is never edited: '.implode(', ', $edited).'.');
        });
        self::deleting(fn () => throw new LogicException('An issued invoice is never deleted. Void it.'));
    }
}
