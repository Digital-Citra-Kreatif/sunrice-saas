<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\ChangeLog;
use Sunrice\Saas\Staff\Words;

/**
 * The only place that makes an invoice paid (SPEC 6.3), however the money
 * came: the payment and the invoice are paid, and the plan starts with what
 * the invoice says. A second time it changes nothing.
 *
 * Who says that the money is there is for the caller to check. Whether
 * billing or plans are still on makes no difference: it was paid.
 *
 * @internal
 */
final class SettlePayment
{
    /**
     * One that doesn't fit its invoice goes to a person instead: it is for
     * another amount, the invoice was paid or made void meanwhile, or it is
     * for a next period and there will be none, or it is paid already. So does
     * all that comes while the app is single tenant: nobody has a plan then.
     *
     * @param  (Closure(Payment): mixed)|null  $with  to write more on it, once it is locked and known to be settled
     * @param  (Closure(Payment): bool)|null  $if  whether the money is still there, asked once it is locked
     * @return bool whether this settled it
     */
    public static function run(int $payment, ?Closure $with = null, ?Closure $if = null): bool
    {
        // Of which invoice it is, and whose, never changes, and is needed for the locks.
        $of = Payment::query()->findOrFail($payment)->invoice_id;
        $user = Invoice::query()->findOrFail($of)->user_id;
        $settled = false;

        Subscriptions::pay($user, function (Subscription $plan) use ($payment, $of, $if, &$settled): ?Invoice {
            $settled = false; // Also when a deadlock undid it, and this is the second try.
            $invoice = Invoice::query()->whereKey($of)->lockForUpdate()->firstOrFail();
            $paid = Payment::query()->whereKey($payment)->lockForUpdate()->firstOrFail();
            if (in_array($paid->status, [PaymentStatus::Paid, PaymentStatus::Refunded], true) || ($if !== null && ! $if($paid))) {
                return null;
            }
            if (! Saas::multiTenant() || $invoice->status !== InvoiceStatus::Open || $paid->amount !== $invoice->total || $paid->currency !== $invoice->currency
                || ($invoice->renews && ($plan->next_invoice_id !== null || ($plan->status !== SubscriptionStatus::Ended && $plan->ends_at === null)))) {
                $paid->forceFill(['status' => PaymentStatus::Review])->save();

                return null;
            }

            return $invoice;
        }, function (Subscription $was, Subscription $plan, Invoice $invoice) use ($payment, $user, $with, &$settled): void {
            $now = now();
            $paid = Payment::query()->lockForUpdate()->findOrFail($payment); // It is locked already, so this is how it is.
            $with === null || $with($paid);
            $paid->forceFill(['status' => PaymentStatus::Paid, 'paid_at' => $now])->save();
            $invoice->forceFill(['status' => InvoiceStatus::Paid, 'paid_at' => $now])->save();
            $person = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->findOrFail($user);
            app(ChangeLog::class)->record('changed the plan of', 'customer', $user, Words::person($person)['name'], "Invoice {$invoice->number} was paid.", ChangeLog::changes(ChangeLog::plan($was), ChangeLog::plan($plan)));
            $settled = true;
            // Nothing else can pay it now. The page of Midtrans, if there is one, is closed with it.
            Payment::query()->where('invoice_id', $invoice->id)->where('status', PaymentStatus::Pending)->orderBy('id')->lockForUpdate()->get()
                ->each(fn (Payment $other) => $other->forceFill(['status' => PaymentStatus::Failed])->save());

            // Neither can undo what was paid.
            DB::afterCommit(function () use ($person, $invoice, $paid): void {
                rescue(fn () => event(new InvoicePaid($invoice->user_id, $invoice->number, $invoice->product['name'], $invoice->total, $invoice->currency)));
                rescue(fn () => Notification::send($person, new PaymentMail($paid)));
            });
        });

        return $settled;
    }
}
