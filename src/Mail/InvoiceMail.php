<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Carbon\CarbonInterface;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\Renewals;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Workspaces\Scope;

/**
 * That a plan ends and how to keep it, or that staff made an invoice: to
 * whoever has to pay it and nobody else.
 *
 * @internal
 */
final class InvoiceMail extends EventMail
{
    private readonly int $invoice;

    private readonly int $about;

    /** @param  bool  $isMade  staff made it, so it is no answer to what the customer did, or to an end */
    public function __construct(Invoice $invoice, private readonly bool $isMade = false)
    {
        $event = $isMade ? 'invoice.issued' : match ($invoice->reminded) {
            Renewals::ISSUED => 'plan.renewal',
            Renewals::ENDS => 'plan.ending',
            Renewals::GRACE => 'plan.grace',
            default => 'plan.last_day',
        };
        parent::__construct($event, (string) $invoice->id);
        [$this->invoice, $this->about] = [$invoice->id, $invoice->reminded];
    }

    /** Not when they paid, sent a proof or cancelled meanwhile, or when a later one was sent. */
    protected function isTrue(object $person): bool
    {
        $invoice = Invoice::query()->findOrFail($this->invoice);
        $plan = Subscription::of($invoice->user_id);

        return $invoice->status === InvoiceStatus::Open && ($this->isMade || $invoice->reminded === $this->about) && Payment::query()->waiting($invoice->user_id)->doesntExist()
            && ($this->isMade || ($plan !== null && $plan->status !== SubscriptionStatus::Ended && $plan->cancelled_at === null && $plan->next_invoice_id === null));
    }

    public function allows(object $person): bool
    {
        return $this->user !== null && ! Scope::isOn() && Invoice::query()->whereKey($this->invoice)->where('user_id', $this->user)->exists();
    }

    public function toMail(): MailMessage
    {
        $invoice = Invoice::query()->findOrFail($this->invoice);
        $plan = Subscription::of($invoice->user_id);
        $day = fn (mixed $moment): string => $moment instanceof CarbonInterface ? Paper::day($moment) : '';
        $words = [
            'plan' => $this->isMade ? $invoice->product['name'] : Product::query()->find($plan?->product_id)->name ?? '', 'end' => $day($plan?->ends_at), 'until' => $day($plan?->grace_ends_at),
            'number' => $invoice->number, 'amount' => Paper::money($invoice->total, $invoice->currency), 'due' => $day($invoice->due()),
        ];
        $say = fn (string $text): HtmlString => new HtmlString(__($text, self::coded($words)));
        $isTrial = $plan?->status === SubscriptionStatus::Trialing;

        $mail = match ($this->isMade ? null : $this->about) {
            null => $this->message(__('Invoice :number', $words))
                ->line($say('We made an invoice for you: :number of :amount, for :plan. The due date is :due.'))
                ->line(__($invoice->renews ? 'It is for your next period, which follows on the one you have.' : 'The plan starts when we have your payment.')),
            Renewals::ISSUED => $this->message(__('Invoice :number', $words))
                ->line($say($isTrial ? 'Your trial of :plan ends on :end. To keep it after that, pay invoice :number of :amount.' : 'Your period of :plan ends on :end. The next one costs :amount: that is invoice :number.'))
                ->line($say('The due date is :due. Paying early costs you no days: the new period starts when this one ends.')),
            Renewals::ENDS => $this->message(__('Your plan ends on :end', $words))
                ->line($say($isTrial ? 'Your trial of :plan ends on :end.' : 'Your period of :plan ends on :end.'))
                ->line($say('Invoice :number of :amount is not paid yet. Pay it to keep what you have.')),
            Renewals::GRACE => $this->message(__('Your plan has ended, and you still have it until :until', $words))
                ->line($say('Your period of :plan ended on :end. You keep it until :until.'))
                ->line($say('Invoice :number of :amount is not paid yet. Pay it to keep what you have.')),
            default => $this->message(__('You have your plan until :until', $words))
                ->line($say('Your period of :plan ended on :end. You keep it until :until, and after that you have what comes without a plan.'))
                ->line($say('Invoice :number of :amount is not paid yet. Pay it to keep what you have.')),
        };

        return $mail->lineIf(Transfers::last($invoice) !== null, __('Did you transfer the money already? Then send us the proof, on the page of the invoice.'))
            ->action(__('Open the invoice'), $this->url('invoices.show', ['invoice' => $invoice->id]));
    }
}
