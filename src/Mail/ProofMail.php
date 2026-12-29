<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Notifications\Messages\MailMessage;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;

/**
 * To the address staff gave under Settings → Billing: a payment waits for
 * them. With the number to find it by, and nothing else about it.
 *
 * @internal
 */
final class ProofMail extends EventMail
{
    private readonly int $payment;

    public function __construct(Payment $payment)
    {
        parent::__construct('payment.proof', (string) $payment->id);
        $this->payment = $payment->id;
    }

    protected function isForStaff(): bool
    {
        return true;
    }

    /** Not when somebody was faster. */
    protected function isTrue(object $person): bool
    {
        return Payment::query()->whereKey($this->payment)->where('status', PaymentStatus::Review)->exists();
    }

    public function allows(object $person): bool
    {
        return strtolower(app(BillingSettings::class)->proofEmail) === $this->address;
    }

    public function toMail(): MailMessage
    {
        $number = Payment::query()->findOrFail($this->payment)->invoice->number;

        return $this->message(__('A payment waits for you: :number', ['number' => $number]))
            ->line(__('A customer sent a proof for this invoice. Look whether the money is there, and approve or reject it.'))
            ->action(__('Open the payment'), $this->url('saas.payments.show', ['payment' => $this->payment], panel: Panel::DEFAULT));
    }
}
