<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Closure;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\BillingSettings;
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
final class MidtransMail extends EventMail
{
    private readonly int $payment;

    /** @param  'waits'|'back'|'new'  $about  that it waits, that money which came is gone again or a part of it, or that Midtrans says something about it that we don't know */
    public function __construct(Payment $payment, private readonly string $about = 'waits')
    {
        $gateway = $payment->details['midtrans'] ?? [];
        $change = $about === 'waits' ? (int) Midtrans::came($payment) : hash('sha256', serialize([$gateway['status'] ?? null, $gateway['refunded'] ?? null, $gateway['heard'] ?? null]));
        parent::__construct("midtrans.{$about}", "{$payment->id}:{$change}");
        $this->payment = $payment->id;
    }

    protected function isForSeller(): bool
    {
        return true;
    }

    /** Not when somebody was faster. */
    protected function isTrue(object $person): bool
    {
        $payment = Payment::query()->find($this->payment);

        return $payment !== null && match ($this->about) {
            'waits' => $payment->status === PaymentStatus::Review,
            'back' => $payment->status !== PaymentStatus::Refunded && ($payment->status !== PaymentStatus::Paid || Midtrans::isUnrecorded($payment)),
            'new' => true,
        };
    }

    public function allows(object $person): bool
    {
        $settings = app(BillingSettings::class);

        return strtolower(Saas::multiTenant() ? $settings->proofEmail : $settings->sellerEmail) === $this->address;
    }

    public function toMail(): MailMessage
    {
        $payment = Payment::query()->findOrFail($this->payment);
        $words = ['number' => $payment->invoice->number, 'order' => Midtrans::order($payment), 'amount' => Paper::money($payment->received(), $payment->currency)];
        $say = fn (string $text): HtmlString => new HtmlString(__($text, self::coded($words)));
        if ($this->about !== 'waits') {
            return $this->changed($payment, $words, $say);
        }
        $came = Midtrans::came($payment);
        $isStuck = Midtrans::isStuck($payment);
        $mail = $this->message(__('A payment waits for you: :number', $words))->line(match (true) {
            $came => $say('Money came through Midtrans for this invoice, and it could not be settled by itself.'),
            $isStuck => $say('Midtrans can\'t say what became of a payment of this invoice. Look for order :order in Midtrans. If nothing was paid, reject it here.'),
            default => $say('Midtrans has doubts about the card that paid this invoice. Accept or refuse it in Midtrans, and the rest follows by itself.'),
        });

        if (Saas::multiTenant()) {
            return $mail->lineIf($came, __('Open it to see why, and decide what happens with the money.'))
                ->action(__('Open the payment'), $this->url('saas.payments.show', ['payment' => $payment->id], panel: Panel::DEFAULT));
        }

        return $mail->line($say('Invoice :number, :amount. In Midtrans it is order :order.'))
            ->line(__('Your app has no customer area now, so nobody got a plan for it. Give the money back in Midtrans, or keep it until the customer area is on again and decide then, under Payments.'));
    }

    /**
     * @param  array<string, string>  $words
     * @param  Closure(string): HtmlString  $say
     */
    private function changed(Payment $payment, array $words, Closure $say): MailMessage
    {
        $mail = $this->about === 'new' ? $this->message(__('Look at Midtrans for :number', $words))
            ->line($say('Midtrans says something about the payment of this invoice that we don\'t know. Look for order :order in Midtrans. If money went back, record it on the page of the payment.'))
        : $this->message(__('Money of :number went back at Midtrans', $words))
            ->line($say('Midtrans says that the money of this invoice, or a part of it, was cancelled, given back or charged back.'))
            ->lineIf($payment->status === PaymentStatus::Paid, __('The customer keeps the plan until you decide. Record how much went back on the page of the payment: until then they get no credit for it.'));

        return Saas::multiTenant()
            ? $mail->action(__('Open the payment'), $this->url('saas.payments.show', ['payment' => $payment->id], panel: Panel::DEFAULT))
            : $mail->line($say('Invoice :number, :amount. In Midtrans it is order :order.'))->line(__('Your app has no customer area now. Record it when that is on again, under Payments.'));
    }
}
