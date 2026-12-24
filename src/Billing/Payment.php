<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use LogicException;
use Sunrice\Saas\Plans\Utc;

/**
 * One attempt to pay an invoice. Only SettlePayment makes it paid.
 *
 * @phpstan-type Account array{bank: string, number: string, holder: string, instructions: string}
 * @phpstan-type Gateway array{sandbox: bool, until: string, token?: string, url?: string, status?: string, type?: string, transaction?: string, amount?: string, currency?: string, came?: bool, order?: string, refunded?: string, doubt?: 'card'|'lost'|'unknown', unrecorded?: string, claimed?: 'pending'|'paid', said?: string, heard?: string, took?: int}
 * @phpstan-type Details array{account?: Account, message?: string, midtrans?: Gateway}
 *
 * @property int $id
 * @property int $invoice_id
 * @property string $method
 * @property string $reference ours, and one for each attempt
 * @property PaymentStatus $status
 * @property int $amount
 * @property string $currency
 * @property int $refunded_amount what went back of it, in all
 * @property string|null $proof_path
 * @property Details $details the account they were shown, the page and the status at Midtrans, and what staff say to them
 * @property int|null $reviewed_by
 * @property CarbonImmutable|null $reviewed_at when it was decided: by a person, or by Midtrans about one that waited
 * @property CarbonImmutable|null $paid_at
 * @property CarbonImmutable|null $check_at when to ask Midtrans again. Null when nothing can come of it any more, and for a transfer
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Invoice $invoice
 *
 * @internal
 */
final class Payment extends Model
{
    protected $table = 'saas_payments';

    protected $attributes = ['refunded_amount' => 0];

    protected $casts = [
        'refunded_amount' => 'integer', 'invoice_id' => 'integer', 'status' => PaymentStatus::class, 'amount' => 'integer', 'details' => 'array', 'reviewed_by' => 'integer',
        'reviewed_at' => Utc::class, 'paid_at' => Utc::class, 'check_at' => Utc::class,
    ];

    /**
     * All of an invoice, in this way. Not saved.
     *
     * @param  Details  $details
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
     * Those that a person has to look at, and money that came and isn't
     * settled yet: nobody should pay a second time meanwhile.
     *
     * @param  Builder<self>  $query
     * @param  mixed  $user  only of this one, by their key
     * @return Builder<self>
     */
    public function scopeWaiting(Builder $query, mixed $user = null): Builder
    {
        return $query->where(fn (Builder $any) => $any->where('status', PaymentStatus::Review)->orWhere(fn (Builder $came) => $came->where('status', PaymentStatus::Pending)->where('details->midtrans->came', true)))
            ->when($user !== null, fn (Builder $theirs) => $theirs->of($user));
    }

    /** The same of one. */
    public function waits(): bool
    {
        return $this->status === PaymentStatus::Review || ($this->status === PaymentStatus::Pending && Midtrans::came($this));
    }

    /**
     * Those of them that hold what somebody has: they have done their part.
     * Money that came a second time is no part of that.
     *
     * @param  Builder<self>  $query
     * @param  mixed  $user  only of this one, by their key
     * @return Builder<self>
     */
    public function scopeHolding(Builder $query, mixed $user = null): Builder
    {
        return $query->waiting($user)->whereNull('details->midtrans->order');
    }

    /**
     * Those that somebody looked at, here or at Midtrans, and that were not
     * what they said. One of which the money went back isn't.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeRejected(Builder $query): Builder
    {
        return $query->where('status', PaymentStatus::Failed)->whereNotNull('reviewed_at');
    }

    /**
     * Those that something came of: a proof, money, or a decision. Also
     * money that could not be settled yet. The ways to pay that they didn't
     * take say nothing.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeHappened(Builder $query): Builder
    {
        return $query->where(fn (Builder $any) => $any->whereIn('status', [PaymentStatus::Review, PaymentStatus::Paid, PaymentStatus::Refunded])->orWhereNotNull('reviewed_at')->orWhere('details->midtrans->came', true));
    }

    /**
     * Those of which money went back at Midtrans, and staff have yet to
     * record it.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeUnrecorded(Builder $query): Builder
    {
        return $query->where('status', PaymentStatus::Paid)->where('method', Midtrans::METHOD)->whereNotNull('details->midtrans->unrecorded');
    }

    /**
     * @param  Builder<self>  $query
     * @param  mixed  $user  their key
     * @return Builder<self>
     */
    public function scopeOf(Builder $query, mixed $user): Builder
    {
        return $query->whereIn('invoice_id', Invoice::query()->where('user_id', $user)->select('id'));
    }

    /** What there is to give back, in all: Midtrans can have got more or less than was asked. */
    public function received(): int
    {
        return ($this->method === Midtrans::METHOD ? Midtrans::received($this) : null) ?: $this->amount;
    }

    protected static function booted(): void
    {
        self::updating(function (self $payment): void {
            $payment->isDirty(['invoice_id', 'method', 'reference', 'amount', 'currency']) && throw new LogicException('What a payment is for never changes.');
            $was = $payment->getOriginal('status');
            $payment->isDirty('status') && ($was === PaymentStatus::Refunded || ($was === PaymentStatus::Paid && $payment->status !== PaymentStatus::Refunded)) && throw new LogicException('A paid payment stays that, or goes back.');
            $was = $payment->getOriginal('refunded_amount');
            ($payment->refunded_amount < $was || $payment->refunded_amount > $payment->received()) && throw new LogicException('What went back is no more than what was paid, and never less than before.');
            // Whoever ends an attempt ends its page at Midtrans too, once that is saved. Without `check_at` there is none.
            if ($payment->method === Midtrans::METHOD && $payment->isDirty('status') && $payment->status === PaymentStatus::Failed && $payment->check_at !== null) {
                $payment->check_at = now()->toImmutable();
                DB::afterCommit(fn () => rescue(fn () => Bus::dispatch(new CloseMidtransPage($payment->id))));
            }
        });
    }
}
