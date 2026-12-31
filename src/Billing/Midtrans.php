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
use Sunrice\Saas\Mail\Emails;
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

    /** A part of it is. */
    private const PARTIAL = ['partial_refund', 'partial_chargeback'];

    /** The money came, and all or a part of it is gone again. */
    private const BACK = ['refund', 'chargeback', ...self::PARTIAL];

    /** The other words for one that has no money, or none yet. */
    private const KNOWN = ['pending', 'deny', 'failure', 'expire'];

    /** The route that Midtrans sends its messages to. */
    public const ROUTE = 'sunrice-saas.midtrans';

    /** How long somebody can pay on a page, also with what they chose there. */
    private const HOURS = 24;

    /** The longest that we wait before asking again, in minutes. */
    private const DAY = 1440;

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
            MidtransApi::isRefused() => (string) __('Midtrans doesn\'t know this server key. It can be of the other mode, or no longer in use.'),
            ! Readiness::hasMidtrans() => (string) __('Midtrans isn\'t fully installed yet.'),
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
        // Each press is work for Midtrans, whatever comes of it.
        RateLimiter::hit($key = "saas-midtrans:{$seen->user_id}", 3600);
        RateLimiter::attempts($key) <= self::PER_HOUR || throw ValidationException::withMessages(['midtrans' => __('You opened many payments just now. Try again in an hour.')]);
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
        if ($payment === null) {
            return;
        }
        $transaction = MidtransApi::id($message['transaction_id'] ?? null);
        $second = $transaction === null ? null : self::second($payment, $transaction);
        self::check($second ?? $payment, transaction: $transaction);
    }

    /**
     * They come back from its page, with what Midtrans put in the address.
     * Anybody can write that, so it proves nothing. But some ways to pay are
     * only found by their own number: when Midtrans knows nothing later of
     * what they say they paid, a person looks at it, as with a proof. So it
     * is written down first, whether Midtrans can be asked now or not, and
     * also when nobody waits for this one any more.
     *
     * @param  array<mixed>  $said
     * @return Payment|null what to ask Midtrans about now
     */
    public static function returned(Invoice $invoice, array $said): ?Payment
    {
        $theirs = self::of($invoice)->whereNull('details->midtrans->order')->latest('id')->get();
        $payment = $theirs->firstWhere('reference', $said['order_id'] ?? null) ?? $theirs->first();
        $status = is_string($said['transaction_status'] ?? null) ? strtolower($said['transaction_status']) : null;
        $id = MidtransApi::id($said['transaction_id'] ?? null);

        return $payment === null ? null : DB::transaction(function () use ($payment, $status, $id): ?Payment {
            $now = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();
            $gateway = self::gateway($now);
            $isPending = $now->status === PaymentStatus::Pending;
            $isPaid = in_array($status, ['settlement', 'capture'], true);
            // One that is over and that nobody decided about: then somebody has to look, for as long as they can come back from its page.
            $isFailed = $isPaid && $now->status === PaymentStatus::Failed && $now->reviewed_at === null && isset($gateway['token']) && CarbonImmutable::parse($gateway['until'])->addMinutes(self::DAY)->isFuture();
            if (self::came($now) || (! $isPending && ! $isFailed)) {
                return null;
            }
            $claims = match (true) {
                $isPaid => ['claimed' => 'paid'],
                $status === 'pending' && ! isset($gateway['transaction']) => ['claimed' => $gateway['claimed'] ?? 'pending'],
                default => [],
            };
            self::write($now, [...$gateway, ...$claims, ...($id === null ? [] : ['said' => $id])], $isFailed ? ['check_at' => now()] : []);

            return $now;
        }, 3);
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
            self::later($payment, self::wait($payment, 60, self::DAY));

            return;
        }
        $gateway = self::gateway($payment);
        [$order, $known, $said] = [self::order($payment), $gateway['transaction'] ?? null, $gateway['said'] ?? null];
        if (isset($gateway['order'], $known)) {
            self::take($payment, MidtransApi::transaction($order, $known), $isClosed); // The second for an order is only found by its own number.

            return;
        }
        [$answer, $others] = [MidtransApi::status($order), []];
        $ours = $transaction ?? ($answer === null ? $known : null);
        foreach (array_unique(array_filter([$ours, $said])) as $id) {
            if (($answer['transaction_id'] ?? null) === $id) {
                continue;
            }
            $other = $id === $ours ? MidtransApi::transaction($order, $id) : self::claimed($order, $id);
            if ($answer === null) {
                $answer = $other;
            } elseif ($id === $known || self::isMoney($other)) {
                $others[] = $other; // Another one of the same order counts when it is the one we know, or when there is money.
            }
        }
        foreach ([$answer, ...$others] as $one) {
            self::take($payment, $one, $isClosed);
        }
    }

    /**
     * What Midtrans says about the number in the address. Whatever that
     * number is, it holds up nothing: then it is one that nobody knows.
     *
     * @return array<mixed>|null
     */
    private static function claimed(string $order, string $id): ?array
    {
        try {
            return MidtransApi::transaction($order, $id);
        } catch (MidtransException $e) {
            return $e->isOutage() ? throw $e : null;
        }
    }

    /**
     * Writes down one answer, and does what follows from it.
     *
     * @param  array<mixed>|null  $answer
     */
    private static function take(Payment $payment, ?array $answer, bool $isClosed): void
    {
        $was = [$payment->status, self::came($payment)];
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
     * off, since money that comes has to be known. A key that Midtrans
     * refused is tried first: nobody can pay until it is known again.
     *
     * @return array{int, int} how many it asked about, and for how many that failed
     */
    public static function follow(): array
    {
        [$asked, $failed] = [0, 0];
        try {
            MidtransApi::isRefused() && MidtransApi::try();
        } catch (MidtransException $e) {
            report($e);

            return [0, 1];
        }
        foreach (Payment::query()->where('method', self::METHOD)->where('check_at', '<=', now('UTC'))->orderBy('check_at')->orderBy('id')->limit(self::PER_RUN)->get() as $payment) {
            $asked++;
            try {
                $payment->status === PaymentStatus::Failed ? self::close($payment) : self::check($payment);
            } catch (Throwable $e) {
                $failed++;
                report($e);
                $isOutage = $e instanceof MidtransException && $e->isOutage();
                // Behind the others, and later each time, so that one that always fails holds up none of them.
                self::later($payment, $isOutage ? 5 : self::wait($payment, 60, self::DAY));
                $isOutage || self::stays($payment);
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
            self::later($payment, self::wait($payment, 60, self::DAY));

            return true; // Nobody has the page, or this key can't ask.
        }
        [$isClosed, $problem] = [false, null];
        try {
            $isClosed = MidtransApi::close($payment->reference, $token);
        } catch (MidtransException $problem) {
            $problem->isOutage() && throw $problem;
        }
        self::check($payment, $isClosed); // Also when it can't be closed: money can be there.
        $isOver = $payment->refresh()->status !== PaymentStatus::Pending && ($payment->check_at === null || $payment->status === PaymentStatus::Review);
        $isOver || $problem === null || throw $problem;

        return $isOver;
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

    /** How much of it Midtrans says is gone again. Null for a part of which it doesn't say how much. */
    public static function back(Payment $payment): ?int
    {
        $status = self::gateway($payment)['status'] ?? null;

        return match (true) {
            ! self::came($payment) => 0,
            in_array($status, self::FINAL, true) => $payment->received(),
            in_array($status, self::PARTIAL, true) => ($back = self::whole(self::gateway($payment)['refunded'] ?? '')) ? min($back, $payment->received()) : null,
            default => 0,
        };
    }

    /** What it is called at Midtrans. A second payment has the order of the first. */
    public static function order(Payment $payment): string
    {
        return self::gateway($payment)['order'] ?? $payment->reference;
    }

    /** Whether staff have yet to record that. */
    public static function isUnrecorded(Payment $payment): bool
    {
        return $payment->status === PaymentStatus::Paid && isset(self::gateway($payment)['unrecorded']);
    }

    /** Staff recorded that money went back. Not saved. It stays open while Midtrans says that it was more. */
    public static function recorded(Payment $payment): void
    {
        if (isset(self::gateway($payment)['unrecorded']) && (self::back($payment) ?? 0) <= $payment->refunded_amount) {
            $gateway = self::gateway($payment);
            unset($gateway['unrecorded']);
            $payment->details = [...$payment->details, 'midtrans' => $gateway];
        }
    }

    /** What a refund took off what the period is worth, for if other money takes its place. Not saved. */
    public static function took(Payment $payment, int $worth): void
    {
        if ($payment->method === self::METHOD) {
            $payment->details = [...$payment->details, 'midtrans' => [...self::gateway($payment), 'took' => (self::gateway($payment)['took'] ?? 0) + $worth]];
        }
    }

    /** That, now that other money takes its place: it counts once. Not saved. */
    public static function restored(Payment $payment): int
    {
        $gateway = self::gateway($payment);
        $took = $gateway['took'] ?? 0;
        if ($took > 0) {
            unset($gateway['took']);
            $payment->details = [...$payment->details, 'midtrans' => $gateway];
        }

        return $took;
    }

    /**
     * The first payment of an invoice, when all of its money is gone and
     * this second one can take its place: it is as much, and all there. Once
     * staff recorded what went back, only while the customer still has what
     * the invoice was for: else there is nothing to pay.
     */
    public static function replaced(Payment $second): ?Payment
    {
        $order = self::gateway($second)['order'] ?? null;
        if ($order === null || $second->status !== PaymentStatus::Review || $second->invoice->status !== InvoiceStatus::Paid || ! self::isOwnMode($second) || self::back($second) !== 0 || self::received($second) !== $second->invoice->total || $second->currency !== $second->invoice->currency) {
            return null;
        }
        $first = self::of($second->invoice)->where('reference', $order)->whereNotNull('paid_at')->first();
        $isGone = $first?->status === PaymentStatus::Refunded || ($first !== null && self::isUnrecorded($first) && self::back($first) === $first->received());

        return $isGone && ($first->refunded_amount === 0 || Refund::hasOf($second->invoice) !== null)
            && self::of($second->invoice)->where('status', PaymentStatus::Paid)->whereKeyNot($first->id)->doesntExist() ? $first : null;
    }

    /** Whether Midtrans can't say what becomes of one that waits, so that staff may end it: it doesn't know it any more, or says something new, or can't be asked. */
    public static function isStuck(Payment $payment): bool
    {
        return $payment->status === PaymentStatus::Review && ! self::came($payment) && (self::doubt($payment) !== 'card' || ! self::isOwnMode($payment) || MidtransApi::problem() !== null || MidtransApi::isRefused());
    }

    /** @return 'card'|'lost'|'unknown' why one waits of which the money isn't there: a doubted card, one that Midtrans no longer knows, or an answer that we don't know */
    public static function doubt(Payment $payment): string
    {
        return self::gateway($payment)['doubt'] ?? 'card';
    }

    /** How much came, or null when that can't be said in whole amounts of the payment's own currency. */
    public static function received(Payment $payment): ?int
    {
        $gateway = self::gateway($payment);

        return self::came($payment) && ($gateway['currency'] ?? null) === $payment->currency ? self::whole($gateway['amount'] ?? '') : null;
    }

    /**
     * It waits for a person. In single tenant nobody sees it here, so the seller always hears of it.
     *
     * @param  'waits'|'back'|'new'  $about  the last two are once for each change
     */
    private static function tell(Payment $payment, string $about = 'waits'): void
    {
        $settings = app(BillingSettings::class);
        $to = Saas::multiTenant() ? $settings->proofEmail : $settings->sellerEmail;
        // Two answers at once are one mail.
        if ($to !== '' && ($about !== 'waits' || Cache::add("saas-midtrans-told:{$payment->id}:".(int) self::came($payment), true, 3600))) {
            rescue(fn () => Emails::queue(Notification::route('mail', $to), new MidtransMail($payment, $about)));
        }
    }

    /** Asks again in so many minutes, when there was anything to ask. */
    private static function later(Payment $payment, int $minutes): void
    {
        Payment::query()->whereKey($payment->id)->whereNotNull('check_at')->update(['check_at' => now('UTC')->addMinutes($minutes)]);
    }

    /** Money that came, and that can't be settled time after time: staff hear of it. It is still tried. */
    private static function stays(Payment $payment): void
    {
        if (self::came($payment->refresh()) && Payment::query()->whereKey($payment->id)->where('status', PaymentStatus::Pending)->update(['status' => PaymentStatus::Review]) === 1) {
            self::tell($payment->refresh());
        }
    }

    /** The attempt that runs, or a new one that has no page yet. */
    private static function attempt(Invoice $seen): Payment
    {
        return self::locked($seen, function (Invoice $invoice) use ($seen): Payment {
            $refuse = fn (string $why) => throw ValidationException::withMessages(['midtrans' => $why]);
            $payments = Payment::query()->where('invoice_id', $invoice->id)->orderBy('id')->lockForUpdate()->get();
            if ($invoice->status !== InvoiceStatus::Open || $invoice->currency !== self::CURRENCY || $payments->contains(fn (Payment $payment): bool => $payment->waits())) {
                $refuse(__('This is not possible now. Load the page again.'));
            }
            $last = $payments->where('method', self::METHOD)->where('status', PaymentStatus::Pending)->last();
            if ($last !== null && self::isOwnMode($last)) {
                return $last;
            }
            self::isOn() || $refuse(__('This is not possible now. Load the page again.'));
            $last?->forceFill(['status' => PaymentStatus::Failed])->save(); // Of the other mode. It is asked about again when that is back.
            $payment = Payment::for($seen, self::METHOD, ['midtrans' => ['sandbox' => MidtransApi::isSandbox(), 'until' => self::until()->toIso8601String()]]);
            $payment->forceFill(['reference' => self::prefix().'-'.$payment->reference])->save();

            return $payment;
        });
    }

    /** Without a lock: this waits for Midtrans. */
    private static function make(Payment $payment, string $back): string
    {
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
            $code = fn (string $key): ?string => $said($key) === null ? null : strtolower($said($key)); // Some ways to pay have them in capitals.
            [$status, $fraud, $was] = [$code('transaction_status'), $code('fraud_status'), self::gateway($payment)];
            $until = CarbonImmutable::parse($was['until']);
            $back = is_numeric($answer['refund_amount'] ?? null) ? (string) $answer['refund_amount'] : null;
            $isMore = self::whole($back ?? '') > self::whole($was['refunded'] ?? '');
            $now = [...$was, ...array_filter(['status' => $status, 'type' => $said('payment_type'), 'transaction' => $said('transaction_id'), 'amount' => $said('gross_amount'), 'currency' => $said('currency'), 'refunded' => $isMore ? $back : null], fn (?string $value): bool => $value !== null)];
            $isMoney = in_array($status, ['settlement', 'capture'], true);
            $came = $isMoney && in_array($fraud, [null, 'accept'], true);
            $isDoubted = $isMoney && $fraud === 'challenge';
            $isRefused = in_array($status, ['deny', 'failure'], true);
            $wentBack = in_array($status, self::BACK, true);
            if ($isMoney || $wentBack) {
                unset($now['claimed'], $now['said']); // Then Midtrans knows what they paid.
            }
            // They say that they paid, and this is no answer to that: it is about nothing, or about another try.
            $isClaimed = ($now['claimed'] ?? null) === 'paid' && $payment->reviewed_at === null && ($status === null || $said('transaction_id') !== ($was['said'] ?? null));
            // What was doubted before and is refused now ends it too: they pay in another way.
            $isGone = in_array($status, ['expire', 'cancel'], true) || ($isMoney && $fraud === 'deny') || ($isRefused && $payment->status === PaymentStatus::Review);

            // Once it came, only this takes it away again, for the same transaction. Another answer was slow, and is from before.
            $isTaken = $wentBack || $status === 'cancel';
            $isOther = isset($was['transaction']) && ! in_array($said('transaction_id'), [null, $was['transaction']], true);
            if (self::came($payment) && ($came || $wentBack) && $isOther) {
                // Also when we hear of it only after a part went back: the rest is still there.
                unset($now['refunded'], $now['unrecorded']); // Those are of the first.
                $back === null || $now['refunded'] = $back;
                $wentBack && $now['unrecorded'] = now()->toIso8601String();
                self::another($payment, $now, $answer);

                return false;
            }
            if (self::came($payment) && ! $came && (! $isTaken || $isOther)) {
                // A word that is new to us can be about money that is gone. Staff look at it once.
                if ($status !== null && ! $isOther && ! $isMoney && ! in_array($status, self::KNOWN, true) && ($was['heard'] ?? null) !== $status) {
                    self::write($payment, [...$was, 'heard' => $status], []);
                    DB::afterCommit(fn () => self::tell($payment, 'new'));
                }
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
                $isTaken ? self::gone($payment, $now, $isMore) : self::write($payment, $was, ['check_at' => null]);

                return false;
            }
            if ($came || $wentBack) {
                $now['came'] = true;
                $fits = $came && self::whole($said('gross_amount') ?? '') === $payment->amount && $said('currency') === $payment->currency;
                $wentBack && $now['unrecorded'] = now()->toIso8601String(); // For if they approve it: only the rest was paid.
                // Asked again if settling it goes wrong. What doesn't fit is for staff.
                self::write($payment, $now, $fits ? ['check_at' => now()->addMinutes(5)] : ['status' => PaymentStatus::Review, 'check_at' => null]);

                return $fits;
            }
            $isOver = $isClosed || $until->isPast();
            // Never in silence: a way to pay that we know, and Midtrans doesn't any more, or an answer that is new to us. Unless staff ended it.
            $doubt = match (true) {
                $payment->reviewed_at !== null || $status === 'pending' || ($isRefused && ! $isClaimed) => null,
                $isClaimed => 'lost',
                $status !== null => 'unknown',
                (isset($was['transaction']) || isset($was['claimed'])) && ! in_array($was['status'] ?? null, ['deny', 'failure', 'expire', 'cancel'], true) => 'lost',
                default => null,
            };
            if ($isDoubted) {
                self::write($payment, [...$now, 'doubt' => 'card'], ['status' => PaymentStatus::Review, 'check_at' => now()->addHour()]);
            } elseif ($isGone && ! ($isClaimed && ($isOver || $payment->status === PaymentStatus::Review))) {
                // What they chose there is over, and the page can still be open for something else.
                $wasDoubted = $payment->status === PaymentStatus::Review;
                self::write($payment, [...$now, 'came' => false], ['status' => PaymentStatus::Failed, ...($wasDoubted ? ['reviewed_at' => now()] : []), 'check_at' => match (true) {
                    $isOver => null,
                    $payment->status === PaymentStatus::Failed => self::next($payment, $until),
                    default => now(),
                }]);
            } elseif ($payment->status === PaymentStatus::Review) {
                $doubt ??= self::doubt($payment);
                self::write($payment, [...$now, 'doubt' => $doubt], ['check_at' => now()->addMinutes($doubt === 'card' ? 60 : self::wait($payment, 60, self::DAY))]);
            } elseif ($isOver && $doubt !== null) {
                self::write($payment, [...$now, 'doubt' => $doubt], ['status' => PaymentStatus::Review, 'check_at' => now()->addHour()]);
            } else {
                // Refused, or nothing chosen: they can still pay on the page, for as long as it is there.
                self::write($payment, $now, $isOver && $status !== 'pending' ? ['status' => PaymentStatus::Failed, 'check_at' => null] : ['check_at' => self::next($payment, $until)]);
            }

            return false;
        }, 3);
    }

    /**
     * Money that came is gone again, or a part of it. Staff hear of each
     * change. Of a payment that was settled they have to record it: until
     * then nobody gets something for that money.
     *
     * @param  Gateway  $now
     * @param  bool  $isMore  whether more went back than Midtrans said before
     */
    private static function gone(Payment $payment, array $now, bool $isMore): void
    {
        $before = self::gateway($payment)['status'] ?? null;
        $isNews = $isMore || $before !== ($now['status'] ?? null);
        $isPaid = $payment->status === PaymentStatus::Paid;
        // Cancelled before anybody decided: then there is no money, and nothing to decide.
        $isOver = $payment->status === PaymentStatus::Review && ($now['status'] ?? null) === 'cancel';
        self::write($payment, [...$now, 'came' => ! $isOver], ['check_at' => null, ...($isOver ? ['status' => PaymentStatus::Failed, 'reviewed_at' => now()] : [])]);
        $back = self::back($payment);
        // Who recorded it first knows it already. Two kinds of parts can each be another part.
        $isOpen = $back === null || $back > $payment->refunded_amount || (in_array($before, self::PARTIAL, true) && $before !== ($now['status'] ?? null));
        if ($isNews && $isOpen && ! $isOver) {
            self::write($payment, [...self::gateway($payment), 'unrecorded' => now()->toIso8601String()], []);
        }
        if ($isNews && ($isPaid ? $isOpen : $payment->status !== PaymentStatus::Refunded)) {
            DB::afterCommit(fn () => self::tell($payment, 'back'));
        }
    }

    /**
     * Money came a second time for the same order. That is a payment of its
     * own, for staff to give back. With the first one locked.
     *
     * @param  Gateway  $now
     * @param  array<mixed>|null  $answer
     */
    private static function another(Payment $first, array $now, ?array $answer): void
    {
        $second = self::second($first, $now['transaction'] ?? '');
        if ($second !== null) {
            self::note($second->id, $answer, false); // Another message made it meanwhile. This one can say more.

            return;
        }
        unset($now['token'], $now['url'], $now['doubt'], $now['took'], $now['heard']); // Those are of the first.
        $payment = Payment::for($first->invoice, self::METHOD, ['midtrans' => [...$now, 'order' => self::order($first), 'came' => true]]);
        $payment->forceFill(['amount' => $first->amount, 'currency' => $first->currency, 'status' => PaymentStatus::Review])->save();
        DB::afterCommit(fn () => self::tell($payment));
    }

    /** The other payment for the same order with this number at Midtrans, if there is one. */
    private static function second(Payment $first, string $transaction): ?Payment
    {
        return self::of($first->invoice)->whereKeyNot($first->id)->get()
            ->first(fn (Payment $other): bool => (self::gateway($other)['order'] ?? null) === $first->reference && (self::gateway($other)['transaction'] ?? null) === $transaction);
    }

    /**
     * @param  array<mixed>|null  $answer
     * @return bool whether its money came, also when it went back since
     */
    private static function isMoney(?array $answer): bool
    {
        $said = fn (string $key): ?string => is_string($answer[$key] ?? null) ? strtolower($answer[$key]) : null;

        return in_array($said('transaction_status'), self::BACK, true) || (in_array($said('transaction_status'), ['settlement', 'capture'], true) && in_array($said('fraud_status'), [null, 'accept'], true));
    }

    /**
     * @param  Gateway  $gateway
     * @param  array<string, mixed>  $values
     */
    private static function write(Payment $payment, array $gateway, array $values): void
    {
        $payment->forceFill(['details' => [...$payment->details, 'midtrans' => $gateway], ...$values])->save();
    }

    /** So many minutes: longer for what is older. */
    private static function wait(Payment $payment, int $least, int $most): int
    {
        return (int) max($least, min($most, ($payment->created_at ?? now())->diffInMinutes(now()) / 4));
    }

    /** Often while they are likely to pay, then each hour, and once the page is over. After that less and less. */
    private static function next(Payment $payment, CarbonImmutable $until): CarbonImmutable
    {
        $next = now()->toImmutable()->addMinutes(self::wait($payment, 5, $until->isPast() ? self::DAY : 60));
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

    /** Whether it was made in the mode that we are in. What was a test is no money in production. */
    public static function isOwnMode(Payment $payment): bool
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
