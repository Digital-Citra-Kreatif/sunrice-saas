<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Mail\MidtransMail;
use Sunrice\Saas\Readiness;
use Throwable;

/**
 * Paying through Midtrans (SPEC 11.3): a page of Midtrans for each attempt,
 * and what came of it. Only what Midtrans says when it is asked counts: a
 * message, or a customer who comes back, is a reason to ask. SettlePayment
 * does the rest.
 *
 * Locks are never held while Midtrans is asked. So whoever writes down an
 * answer looks at the payment again.
 *
 * @phpstan-import-type Gateway from Payment
 *
 * @internal
 */
final class Midtrans
{
    public const METHOD = 'midtrans';

    /** It takes no other. */
    public const CURRENCY = 'IDR';

    /** What Midtrans says last about a transaction: all of the money is gone. */
    private const FINAL = ['cancel', 'refund', 'chargeback'];

    /** The route that Midtrans sends its messages to. */
    public const ROUTE = 'sunrice-saas.midtrans';

    /** How long somebody can pay on a page, also with what they chose there. */
    private const HOURS = 24;

    /** A page isn't opened again in its last minutes. */
    private const MARGIN = 10;

    private const PER_HOUR = 20;

    /** Payments that are asked about in one run. */
    private const PER_RUN = 200;

    /** Whether it is offered for something new. */
    public static function isOn(): bool
    {
        return BillingSettings::isOn() && app(BillingSettings::class)->midtrans && self::why() === null;
    }

    /** Why nobody can pay with it, for staff. */
    public static function why(): ?string
    {
        return MidtransApi::problem() ?? match (true) {
            ! Readiness::hasMidtrans() => (string) __('Run "php artisan migrate" first.'),
            config('sunrice-saas.currency') !== self::CURRENCY => (string) __('Midtrans is only for prices in rupiah.'),
            default => null,
        };
    }

    /** Whether there can be payments of it. */
    public static function isThere(): bool
    {
        return MidtransApi::hasKey() && Readiness::hasMidtrans();
    }

    /**
     * For the page of an invoice: whether they can pay with it now, and what
     * they did there. A page they have stays theirs when staff turn it off.
     *
     * @return array{offered: bool, state: 'open'|'chosen'|'review'|null}
     */
    public static function state(Invoice $invoice): array
    {
        if ($invoice->status !== InvoiceStatus::Open || ! self::isThere()) {
            return ['offered' => false, 'state' => null];
        }
        $waiting = Payment::query()->where('invoice_id', $invoice->id)->waiting()->get();
        if ($waiting->isNotEmpty()) {
            return ['offered' => false, 'state' => $waiting->contains('method', self::METHOD) ? 'review' : null];
        }
        $last = self::of($invoice)->where('status', PaymentStatus::Pending)->latest('id')->first();
        $isOpen = $last !== null && isset(self::gateway($last)['url']) && self::isOwnMode($last) && self::isOpen($last);

        return [
            'offered' => $invoice->currency === self::CURRENCY && MidtransApi::problem() === null && ($isOpen || self::isOn()),
            'state' => match (true) {
                ! $isOpen => null,
                (self::gateway($last)['status'] ?? null) === 'pending' => 'chosen',
                default => 'open',
            },
        ];
    }

    /**
     * The page to pay this invoice on. There is one at a time: whoever opens
     * it again, or in two tabs, gets the same.
     *
     * @param  Invoice  $seen  one that they may pay: the caller has checked whose it is
     * @param  string  $back  where Midtrans sends them afterwards
     */
    public static function open(Invoice $seen, string $back): string
    {
        try {
            $url = '';
            Cache::lock("saas-midtrans:{$seen->id}", 60)->block(15, function () use ($seen, $back, &$url): void {
                $payment = self::attempt($seen);
                if (isset(self::gateway($payment)['url']) && ! self::isOpen($payment)) {
                    // It is over, or nearly: first what came of it, then another.
                    self::close($payment) || throw new MidtransException('A page to pay on is still open at Midtrans.', 409);
                    $payment = self::attempt($seen);
                }

                $url = self::gateway($payment)['url'] ?? self::make($payment, $back);
            });

            return $url;
        } catch (LockTimeoutException) {
            throw new MidtransException('Another request waits for Midtrans.', 0);
        }
    }

    /**
     * Midtrans says something about one of our payments, or of another app on
     * the same account.
     *
     * @param  array<mixed>  $message  signed
     */
    public static function heard(array $message): void
    {
        $payment = Payment::query()->where('method', self::METHOD)->where('reference', $message['order_id'])->first();
        $transaction = $message['transaction_id'] ?? null;
        $payment === null || self::check($payment, transaction: is_string($transaction) ? $transaction : null);
    }

    /**
     * Asks Midtrans how it is, and writes that down.
     *
     * @param  bool  $isClosed  whether nobody can pay on its page any more
     * @param  string|null  $transaction  Midtrans's own id, when it said one
     */
    public static function check(Payment $payment, bool $isClosed = false, ?string $transaction = null): void
    {
        // What was a test is no money in production, and this key can't ask about the other.
        if (! self::isOwnMode($payment)) {
            self::later($payment, 60);

            return;
        }
        $was = [$payment->status, self::came($payment)];
        $answer = MidtransApi::status($payment->reference, $transaction ?? self::gateway($payment)['transaction'] ?? null);
        $settles = self::note($payment->id, $answer, $isClosed);
        if ($settles) {
            // Another answer can be written down before this has the locks: that it was cancelled, or went back.
            SettlePayment::run($payment->id, if: fn (Payment $now): bool => self::came($now) && $now->check_at !== null);
            Payment::query()->whereKey($payment->id)->whereIn('status', [PaymentStatus::Paid, PaymentStatus::Review])->update(['check_at' => null]);
        }
        $payment->refresh();
        $payment->status === PaymentStatus::Review && ($settles || $was !== [$payment->status, self::came($payment)]) && self::tell($payment);
    }

    /**
     * Asks about each payment for which it is time: a message can get lost,
     * and a page can be open that nobody should pay on. Whatever is turned
     * off, since money that comes has to be known.
     *
     * @return array{int, int} how many it asked about, and for how many that failed
     */
    public static function follow(): array
    {
        [$asked, $failed] = [0, 0];
        foreach (Payment::query()->where('method', self::METHOD)->where('check_at', '<=', now())->orderBy('check_at')->orderBy('id')->limit(self::PER_RUN)->get() as $payment) {
            $asked++;
            try {
                $payment->status === PaymentStatus::Failed ? self::close($payment) : self::check($payment);
            } catch (Throwable $e) {
                $failed++;
                report($e);
                $isOutage = $e instanceof MidtransException && $e->isOutage();
                // Behind the others, so that one that always fails holds up none of them.
                self::later($payment, $isOutage ? 5 : 60);
                if ($isOutage) {
                    break;
                }
            }
        }

        return [$asked, $failed];
    }

    /** Ends its page at Midtrans. Whatever was paid there until then counts. @return bool whether nothing can come of it any more */
    public static function close(Payment $payment): bool
    {
        $token = self::gateway($payment)['token'] ?? null;
        if ($token === null || ! self::isOwnMode($payment)) {
            self::later($payment, 60);

            return true; // Nobody has the page, or this key can't ask.
        }
        self::check($payment, MidtransApi::close($payment->reference, $token));

        return $payment->refresh()->status !== PaymentStatus::Pending && $payment->check_at === null;
    }

    /** Nobody should pay on the page of this invoice any more: they pay in another way. With the person and the invoice locked. */
    public static function leave(Invoice $invoice): void
    {
        self::of($invoice)->where('status', PaymentStatus::Pending)->lockForUpdate()->get()->each(fn (Payment $payment) => $payment->forceFill(['status' => PaymentStatus::Failed])->save());
    }

    /** Whether the money of a payment that somebody has to look at is there. A card that Midtrans has doubts about has paid nothing yet. */
    public static function came(Payment $payment): bool
    {
        return self::gateway($payment)['came'] ?? false;
    }

    /** Whether all of it went back at Midtrans, so that there is nothing to give a plan for. */
    public static function wentBack(Payment $payment): bool
    {
        return in_array(self::gateway($payment)['status'] ?? null, ['refund', 'chargeback'], true);
    }

    /** How much came, or null when that can't be said in whole amounts of the payment's own currency. */
    public static function received(Payment $payment): ?int
    {
        $gateway = self::gateway($payment);

        return self::came($payment) && ($gateway['currency'] ?? null) === $payment->currency ? self::whole($gateway['amount'] ?? '') : null;
    }

    /** It waits for a person. In single tenant nobody sees it here, so the seller always hears of it. */
    private static function tell(Payment $payment): void
    {
        $settings = app(BillingSettings::class);
        $to = Saas::multiTenant() ? $settings->proofEmail : $settings->sellerEmail;
        // Two answers at once are one mail.
        if ($to !== '' && Cache::add("saas-midtrans-told:{$payment->id}:".(int) self::came($payment), true, 3600)) {
            rescue(fn () => Notification::route('mail', $to)->notify(new MidtransMail($payment)));
        }
    }

    /** Asks again in so many minutes, when there was anything to ask. */
    private static function later(Payment $payment, int $minutes): void
    {
        Payment::query()->whereKey($payment->id)->whereNotNull('check_at')->update(['check_at' => now()->addMinutes($minutes)]);
    }

    /** The attempt that runs, or a new one that has no page yet. */
    private static function attempt(Invoice $seen): Payment
    {
        return self::locked($seen, function (Invoice $invoice) use ($seen): Payment {
            $refuse = fn (string $why) => throw ValidationException::withMessages(['midtrans' => $why]);
            $payments = Payment::query()->where('invoice_id', $invoice->id)->orderBy('id')->lockForUpdate()->get();
            if ($invoice->status !== InvoiceStatus::Open || $invoice->currency !== self::CURRENCY || $payments->contains('status', PaymentStatus::Review)) {
                $refuse(__('This is not possible now. Load the page again.'));
            }
            $last = $payments->where('method', self::METHOD)->where('status', PaymentStatus::Pending)->last();
            if ($last !== null && self::isOwnMode($last)) {
                return $last;
            }
            self::isOn() || $refuse(__('This is not possible now. Load the page again.'));
            $last?->forceFill(['status' => PaymentStatus::Failed, 'check_at' => null])->save();
            $payment = Payment::for($seen, self::METHOD, ['midtrans' => ['sandbox' => MidtransApi::isSandbox(), 'until' => self::until()->toIso8601String()]]);
            $payment->forceFill(['reference' => self::prefix().'-'.$payment->reference])->save();

            return $payment;
        });
    }

    /** Without a lock: this waits for Midtrans. */
    private static function make(Payment $payment, string $back): string
    {
        $user = $payment->invoice->user_id;
        RateLimiter::hit($key = "saas-midtrans:{$user}", 3600);
        RateLimiter::attempts($key) <= self::PER_HOUR || throw ValidationException::withMessages(['midtrans' => __('You opened many payments just now. Try again in an hour.')]);
        $until = self::until();
        try {
            // Asked again after no answer, it is the same payment there: only the last page counts, and nobody saw the one before.
            $page = MidtransApi::create($payment, $until, $back, self::address());
        } catch (MidtransException $e) {
            $e->isOutage() || Payment::query()->whereKey($payment->id)->where('status', PaymentStatus::Pending)->update(['status' => PaymentStatus::Failed]);
            throw $e;
        }

        $isStill = DB::transaction(function () use ($payment, $page, $until): bool {
            $now = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();
            $isStill = $now->status === PaymentStatus::Pending;
            $now->forceFill(['details' => [...$now->details, 'midtrans' => [...self::gateway($now), ...$page, 'until' => $until->toIso8601String()]], 'check_at' => $isStill ? self::next($now, $until) : now()])->save();

            return $isStill;
        }, 3);
        if (! $isStill) {
            // The invoice was paid or replaced while Midtrans made it. Nobody has seen the page.
            rescue(fn () => Bus::dispatch(new CloseMidtransPage($payment->id)));
            throw ValidationException::withMessages(['midtrans' => __('This is not possible now. Load the page again.')]);
        }

        return $page['url'];
    }

    /**
     * Writes down what Midtrans says. Never that it is paid: SettlePayment does that.
     *
     * @param  array<mixed>|null  $answer
     * @return bool whether the money is there and nobody did anything with it yet
     */
    private static function note(int $id, ?array $answer, bool $isClosed): bool
    {
        return DB::transaction(function () use ($id, $answer, $isClosed): bool {
            $payment = Payment::query()->whereKey($id)->lockForUpdate()->firstOrFail();
            $said = fn (string $key): ?string => is_string($answer[$key] ?? null) ? $answer[$key] : null;
            [$status, $fraud, $was] = [$said('transaction_status'), $said('fraud_status'), self::gateway($payment)];
            $until = CarbonImmutable::parse($was['until']);
            $now = [...$was, ...array_filter(['status' => $status, 'type' => $said('payment_type'), 'transaction' => $said('transaction_id'), 'amount' => $said('gross_amount'), 'currency' => $said('currency')], fn (?string $value): bool => $value !== null)];
            $isMoney = in_array($status, ['settlement', 'capture'], true);
            $came = $isMoney && in_array($fraud, [null, 'accept'], true);
            $isDoubted = $isMoney && $fraud === 'challenge';
            $isGone = in_array($status, ['expire', 'cancel'], true) || ($isMoney && $fraud === 'deny');
            $isRefused = in_array($status, ['deny', 'failure'], true);
            $wentBack = in_array($status, ['refund', 'partial_refund', 'chargeback', 'partial_chargeback'], true);

            // Once it came, only this takes it away again, for the same transaction. Another answer was slow, and is from before.
            $isTaken = $wentBack || $status === 'cancel';
            $isOther = isset($was['transaction']) && ! in_array($said('transaction_id'), [null, $was['transaction']], true);
            if (self::came($payment) && ! $came && (! $isTaken || $isOther)) {
                self::later($payment, 60);

                return false;
            }
            // After these nothing follows at Midtrans, so what says less is from before. Money that came some other way has another number there.
            if (in_array($was['status'] ?? null, self::FINAL, true) && ! in_array($status, self::FINAL, true) && ! $isOther) {
                return false;
            }
            if (self::came($payment) && $isTaken) {
                $now = [...$now, ...array_intersect_key($was, ['amount' => 1, 'currency' => 1])]; // What came stays what came.
            }
            // It was settled, or waits for staff: with `check_at` settling it went wrong, and that is tried again. What went back they should see.
            $isSettled = in_array($payment->status, [PaymentStatus::Paid, PaymentStatus::Refunded], true);
            if ($isSettled || ($payment->status === PaymentStatus::Review && self::came($payment) && $payment->check_at === null)) {
                self::write($payment, $isTaken ? [...$now, 'came' => $isSettled || $wentBack] : $was, $isTaken && ! $isSettled && ! $wentBack ? ['status' => PaymentStatus::Failed] : ['check_at' => null]);

                return false;
            }
            if ($came || $wentBack) {
                $now['came'] = true;
                $fits = $came && self::whole($said('gross_amount') ?? '') === $payment->amount && $said('currency') === $payment->currency;
                // Asked again if settling it goes wrong. What doesn't fit is for staff.
                self::write($payment, $now, $fits ? ['check_at' => now()->addMinutes(5)] : ['status' => PaymentStatus::Review, 'check_at' => null]);

                return $fits;
            }
            if ($isDoubted) {
                self::write($payment, $now, ['status' => PaymentStatus::Review, 'check_at' => now()->addHour()]);
            } elseif ($isGone) {
                self::write($payment, [...$now, 'came' => false], ['status' => PaymentStatus::Failed, 'check_at' => null]);
            } elseif ($payment->status === PaymentStatus::Review) {
                // Refused after the doubt. They could try something else on the page, so that has to be closed.
                self::write($payment, $now, $isRefused ? ['status' => PaymentStatus::Failed, 'check_at' => $isClosed ? null : now()] : ['check_at' => now()->addHour()]);
            } else {
                // Refused, or nothing chosen: they can still pay on the page, for as long as it is there.
                $isOver = $status !== 'pending' && ($isClosed || $until->isPast());
                self::write($payment, $now, $isOver ? ['status' => PaymentStatus::Failed, 'check_at' => null] : ['check_at' => self::next($payment, $until)]);
            }

            return false;
        }, 3);
    }

    /**
     * @param  Gateway  $gateway
     * @param  array<string, mixed>  $values
     */
    private static function write(Payment $payment, array $gateway, array $values): void
    {
        $payment->forceFill(['details' => [...$payment->details, 'midtrans' => $gateway], ...$values])->save();
    }

    /** Often while they are likely to pay, then each hour, and once the page is over. */
    private static function next(Payment $payment, CarbonImmutable $until): CarbonImmutable
    {
        $now = now()->toImmutable();
        $next = $now->addMinutes((int) max(5, min(60, ($payment->created_at ?? $now)->diffInMinutes($now) / 4)));
        $end = $until->addMinutes(5);

        return $end->isFuture() ? $next->min($end) : $next;
    }

    /**
     * @template T
     *
     * @param  Closure(Invoice): T  $do
     * @return T
     */
    private static function locked(Invoice $seen, Closure $do): mixed
    {
        return DB::transaction(function () use ($seen, $do): mixed {
            (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($seen->user_id)->lockForUpdate()->firstOrFail();

            return $do(Invoice::query()->whereKey($seen->id)->lockForUpdate()->firstOrFail());
        }, 3);
    }

    /** @return Builder<Payment> */
    private static function of(Invoice $invoice): Builder
    {
        return Payment::query()->where('invoice_id', $invoice->id)->where('method', self::METHOD);
    }

    /** @return Gateway */
    private static function gateway(Payment $payment): array
    {
        return $payment->details['midtrans'] ?? ['sandbox' => true, 'until' => ''];
    }

    private static function isOwnMode(Payment $payment): bool
    {
        return self::gateway($payment)['sandbox'] === MidtransApi::isSandbox();
    }

    private static function isOpen(Payment $payment): bool
    {
        return CarbonImmutable::parse(self::gateway($payment)['until'])->subMinutes(self::MARGIN)->isFuture();
    }

    private static function until(): CarbonImmutable
    {
        return now()->toImmutable()->addHours(self::HOURS);
    }

    /** "111000.00" as we count, or null for anything that isn't whole. */
    private static function whole(string $amount): ?int
    {
        return preg_match('/\A(\d{1,15})(\.0+)?\z/', $amount, $found) === 1 ? (int) $found[1] : null;
    }

    /** Where Midtrans sends its messages. On the app's own address: a request can claim to be for any other. */
    public static function address(): string
    {
        return rtrim(config()->string('app.url'), '/').route(self::ROUTE, absolute: false);
    }

    /** What our payments begin with at Midtrans. An old one is still found after this changes: it is looked up as a whole. */
    public static function prefix(): string
    {
        $own = config('sunrice-saas.midtrans.prefix');
        $name = trim(substr(Str::slug(is_string($own) && $own !== '' ? $own : config()->string('app.name', '')), 0, 20), '-');

        return $name === '' ? 'saas' : $name;
    }
}
