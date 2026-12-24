<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Staff\Words;

/**
 * The only place that issues or voids an invoice. Who may ask for one, and
 * for which plan, is for the caller to check. Every amount comes from the
 * product and the settings, as they are at that moment.
 *
 * @internal
 */
final class Invoices
{
    /** How long somebody has to pay, the last day in full. */
    public const DAYS = 7;

    /**
     * For one period of this product. Another one that was open becomes void:
     * nobody has two to pay. Refused while a person looks at a payment of it.
     *
     * @param  mixed  $user  the key of a user
     * @param  array{name?: string, address?: string, tax_number?: string}  $customer  whom it is made out to, instead of the name of the account
     */
    public static function issue(mixed $user, int $product, Interval $interval, array $customer = []): Invoice
    {
        return DB::transaction(function () use ($user, $product, $interval, $customer): Invoice {
            $person = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($user)->lockForUpdate()->firstOrFail();
            $settings = app(BillingSettings::class);
            $sold = Product::taken($product);
            $price = $sold->price($interval);
            if (! BillingSettings::isOn() || $price === null || $price < 1) {
                throw ValidationException::withMessages(['to' => __('This is not possible now. Load the page again.')]);
            }
            $sums = Tax::of($price, $settings->taxRate, $settings->taxIncluded);
            ['name' => $name, 'email' => $email] = Words::person($person);
            $now = now()->toImmutable();
            $number = InvoiceNumber::take($settings);
            // Only now: this can lock the place where the next person's invoice goes, and they wait for the number already.
            foreach (Invoice::query()->where('user_id', $person->getKey())->where('status', InvoiceStatus::Open)->lockForUpdate()->get() as $open) {
                $payments = Payment::query()->where('invoice_id', $open->id)->lockForUpdate()->get();
                if ($payments->contains('status', PaymentStatus::Review)) {
                    throw ValidationException::withMessages(['to' => __('We are still looking at your payment of :number. You can choose another plan after that.', ['number' => $open->number])]);
                }
                $payments->where('status', PaymentStatus::Pending)->each(fn (Payment $payment) => $payment->forceFill(['status' => PaymentStatus::Failed])->save());
                $open->forceFill(['status' => InvoiceStatus::Void, 'voided_at' => $now])->save(); // It keeps its number, and nobody has to pay it any more.
            }

            $invoice = (new Invoice)->forceFill([
                'number' => $number, 'user_id' => $person->getKey(), 'status' => InvoiceStatus::Open, 'product_id' => $sold->id, 'interval' => $interval,
                'product' => ['name' => $sold->name, 'includes' => array_map(Allowance::whole(...), $sold->includes)],
                'customer' => ['name' => $name, 'email' => $email, 'address' => '', 'tax_number' => '', ...array_filter($customer, fn (string $said): bool => $said !== '')],
                'seller' => ['name' => $settings->sellerName, 'email' => $settings->sellerEmail, 'address' => $settings->sellerAddress, 'tax_number' => $settings->sellerTaxNumber],
                'lines' => [['name' => $sold->name, 'interval' => $interval->value, 'amount' => $price]],
                'currency' => $sold->currency, 'subtotal' => $sums->subtotal, 'tax_rate' => $settings->taxRate, 'tax_included' => $settings->taxIncluded, 'tax' => $sums->tax, 'total' => $sums->total,
                'issued_at' => $now, 'due_at' => Calendar::endOf(Calendar::day(Calendar::later($now, self::DAYS))),
            ]);
            $invoice->save();

            return $invoice;
        }, 3);
    }
}
