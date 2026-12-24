<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Facades\Saas;

/**
 * A payment through Midtrans that didn't settle by itself waits for a person.
 * As in ProofMail it has the number and nothing else. In single tenant there
 * is no page to look at, so there it says how much, and how to find it.
 *
 * @internal
 */
final class MidtransMail extends CustomerMail
{
    private readonly int $payment;

    public function __construct(Payment $payment)
    {
        parent::__construct();
        $this->payment = $payment->id;
    }

    protected function isForSeller(): bool
    {
        return true;
    }

    /** Not when somebody was faster. */
    protected function isTrue(object $person): bool
    {
        return Payment::query()->whereKey($this->payment)->where('status', PaymentStatus::Review)->exists();
    }

    public function toMail(): MailMessage
    {
        $payment = Payment::query()->findOrFail($this->payment);
        $words = ['number' => $payment->invoice->number, 'order' => $payment->reference, 'amount' => Paper::money($payment->received(), $payment->currency)];
        $say = fn (string $text): HtmlString => new HtmlString(__($text, self::coded($words)));
        $came = Midtrans::came($payment);
        $mail = $this->message(__('A payment waits for you: :number', $words))->line($came
            ? $say('Money came through Midtrans for this invoice, and it could not be settled by itself.')
            : $say('Midtrans has doubts about the card that paid this invoice. Accept or refuse it in Midtrans, and the rest follows by itself.'));

        if (Saas::multiTenant()) {
            return $mail->lineIf($came, __('Open it to see why, and decide what happens with the money.'))
                ->action(__('Open the payment'), $this->url('saas.payments.show', ['payment' => $payment->id], panel: Panel::DEFAULT));
        }

        return $mail->line($say('Invoice :number, :amount. In Midtrans it is order :order.'))
            ->line(__('Your app has no customer area now, so nobody got a plan for it. Give the money back in Midtrans, or keep it until the customer area is on again and decide then, under Payments.'));
    }
}
