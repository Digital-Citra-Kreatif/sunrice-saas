<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Workspaces\Scope;

/**
 * What came of a payment, to whoever has to pay it and nobody else.
 *
 * @internal
 */
final class PaymentMail extends EventMail
{
    private readonly int $payment;

    private readonly PaymentStatus $status;

    /** @param  int  $refunded  when it is about money that went back: how much */
    public function __construct(Payment $payment, private readonly int $refunded = 0)
    {
        $event = match (true) {
            $refunded > 0 => 'payment.refunded',
            $payment->status !== PaymentStatus::Paid => 'payment.rejected',
            $payment->invoice->period_end === null => 'payment.received',
            default => 'plan.activated',
        };
        parent::__construct($event, $refunded > 0 ? "{$payment->id}:{$payment->refunded_amount}" : (string) $payment->id);
        [$this->payment, $this->status] = [$payment->id, $payment->status];
    }

    /** Not when it went on meanwhile. Money that went back stays that, also when more follows. */
    protected function isTrue(object $person): bool
    {
        return $this->refunded > 0 || Payment::query()->whereKey($this->payment)->where('status', $this->status)->exists();
    }

    public function allows(object $person): bool
    {
        return $this->user !== null && ! Scope::isOn() && Payment::query()->find($this->payment)?->invoice->user_id === $this->user;
    }

    public function toMail(): MailMessage
    {
        $payment = Payment::query()->findOrFail($this->payment);
        $invoice = $payment->invoice;
        $words = ['number' => $invoice->number, 'amount' => Paper::money($invoice->total, $invoice->currency), 'plan' => $invoice->product['name'], 'day' => $invoice->period_end === null ? '' : Paper::day($invoice->period_end), 'why' => $payment->details['message'] ?? ''];
        $say = fn (string $text): HtmlString => new HtmlString(__($text, self::coded($words)));

        $why = $words['why'] === '' ? [] : [new HtmlString(self::coded($words)['why'])];

        if ($this->refunded > 0) {
            return $this->message(__('Your money back for :number', $words))
                ->line(new HtmlString(__('We sent you back :amount of what you paid for invoice :number.', self::coded([...$words, 'amount' => Paper::money($this->refunded, $payment->currency)]))))
                ->action(__('Open the invoice'), $this->url('invoices.show', ['invoice' => $invoice->id]));
        }

        $mail = $payment->status === PaymentStatus::Paid
            ? $this->message(__('We received your payment of :number', $words))
                ->line($say('We received :amount for invoice :number. Thank you.'))
                ->line($say($invoice->period_end === null ? 'This is for your next period of :plan. It starts when the one you have ends.' : 'You have :plan until :day.'))
                ->lines($why)
            : $this->message(__('About your payment of :number', $words))
                ->line($say('We could not accept your payment of :amount for invoice :number.'))
                ->lines($why)
                ->line($payment->method === Transfers::METHOD && Transfers::takesProof($invoice, $payment) ? __('Open the invoice to send another proof.') : __('Ask us about it: :email', ['email' => $invoice->seller['email']]));

        return $mail->action(__('Open the invoice'), $this->url('invoices.show', ['invoice' => $invoice->id]));
    }
}
