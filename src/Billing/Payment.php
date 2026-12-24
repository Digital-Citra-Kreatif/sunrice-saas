<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use LogicException;
use Sunrice\Saas\Plans\Utc;

/**
 * One attempt to pay an invoice. Only SettlePayment makes it paid.
 *
 * @phpstan-type Account array{bank: string, number: string, holder: string, instructions: string}
 *
 * @property int $id
 * @property int $invoice_id
 * @property string $method
 * @property string $reference ours, and one for each attempt
 * @property PaymentStatus $status
 * @property int $amount
 * @property string $currency
 * @property string|null $proof_path
 * @property array{account?: Account, message?: string} $details the account they were shown, and what staff say to them
 * @property int|null $reviewed_by
 * @property CarbonImmutable|null $reviewed_at
 * @property CarbonImmutable|null $paid_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Invoice $invoice
 *
 * @internal
 */
final class Payment extends Model
{
    protected $table = 'saas_payments';

    protected $casts = [
        'invoice_id' => 'integer', 'status' => PaymentStatus::class, 'amount' => 'integer', 'details' => 'array', 'reviewed_by' => 'integer',
        'reviewed_at' => Utc::class, 'paid_at' => Utc::class,
    ];

    /**
     * All of an invoice, in this way. Not saved.
     *
     * @param  array{account?: Account, message?: string}  $details
     */
    public static function for(Invoice $invoice, string $method, array $details): self
    {
        return (new self)->forceFill([
            'invoice_id' => $invoice->id, 'method' => $method, 'reference' => Str::lower((string) Str::ulid()), 'status' => PaymentStatus::Pending,
            'amount' => $invoice->total, 'currency' => $invoice->currency, 'details' => $details,
        ]);
    }

    /** @return BelongsTo<Invoice, $this> */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    /**
     * Those that a person has to look at.
     *
     * @param  Builder<self>  $query
     * @param  mixed  $user  only of this one, by their key
     * @return Builder<self>
     */
    public function scopeWaiting(Builder $query, mixed $user = null): Builder
    {
        return $query->where('status', PaymentStatus::Review)
            ->when($user !== null, fn (Builder $theirs) => $theirs->whereIn('invoice_id', Invoice::query()->where('user_id', $user)->select('id')));
    }

    protected static function booted(): void
    {
        self::updating(function (self $payment): void {
            $payment->isDirty(['invoice_id', 'method', 'reference', 'amount', 'currency']) && throw new LogicException('What a payment is for never changes.');
            $payment->isDirty('status') && $payment->getOriginal('status') === PaymentStatus::Paid && throw new LogicException('A paid payment stays that.');
        });
    }
}
