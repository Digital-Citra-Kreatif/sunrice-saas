<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Nobody has to pay on this page any more. If it can't be closed, and
 * somebody pays there after all, their money is still recorded.
 *
 * @internal
 */
final class CloseMidtransPage implements ShouldQueue
{
    use Queueable;

    public int $tries = 5;

    /** @var list<int> */
    public array $backoff = [30, 120, 600, 1800];

    public function __construct(private readonly int $payment) {}

    public function handle(): void
    {
        $payment = Payment::query()->find($this->payment);
        // Else it was settled, or is over, before this ran.
        if ($payment?->status === PaymentStatus::Failed && $payment->check_at !== null) {
            Midtrans::close($payment) || throw new MidtransException('A page to pay on is still open at Midtrans.', 409);
        }
    }
}
