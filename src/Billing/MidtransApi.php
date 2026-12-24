<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Carbon\CarbonImmutable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * What goes to Midtrans and comes back, and the only reader of its keys.
 * They are in the config and nowhere else: not in an answer of this class,
 * and not in a message of its exceptions.
 *
 * Nothing is asked twice here: who waits for it can click again, Midtrans
 * sends its messages again, and jobs have tries. Never call it inside a
 * transaction: a slow answer would hold up everybody who waits for the locks.
 *
 * @internal
 */
final class MidtransApi
{
    private const REFUSED = 'saas-midtrans-refused';

    /** Without a key there is no Midtrans in this app at all. */
    public static function hasKey(): bool
    {
        return self::key() !== '';
    }

    /** Whether messages are signed with a key of its own. */
    public static function hasSignatureKey(): bool
    {
        return self::signatureKeys() !== [];
    }

    /** Unless it is a clear no: rather a test that nobody pays than real money by mistake. */
    public static function isSandbox(): bool
    {
        $said = config('sunrice-saas.midtrans.sandbox');

        return blank($said) || filter_var($said, FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE) !== false;
    }

    /** Why the key can't be used, for staff and the command. One that only looks odd is tried: Midtrans says no to a wrong one. */
    public static function problem(): ?string
    {
        $key = self::key();

        $problem = match (true) {
            $key === '' => __('There is no server key.'),
            str_contains($key, '-client-') => __('This is a client key. Midtrans needs the server key here.'),
            ! self::isSandbox() && str_starts_with($key, 'SB-') => __('This is a key of the sandbox, and Midtrans is set to production. Use the production key, or turn the sandbox on.'),
            default => null,
        };

        return is_string($problem) ? $problem : null;
    }

    /**
     * Whether Midtrans sent this. There can be more than one key for it: while
     * one is replaced, Midtrans can still use the other.
     *
     * @param  array<mixed>  $message
     */
    public static function isSigned(array $message): bool
    {
        $signed = '';
        foreach (['order_id', 'status_code', 'gross_amount', 'signature_key'] as $part) {
            if (! is_string($message[$part] ?? null)) {
                return false;
            }
            $signed .= $part === 'signature_key' ? '' : $message[$part];
        }
        $isSigned = false;
        foreach (self::signatureKeys() ?: array_filter([self::key()]) as $key) {
            $isSigned = hash_equals(hash('sha512', $signed.$key), $message['signature_key']) || $isSigned;
        }

        return $isSigned;
    }

    /**
     * Makes the page to pay on.
     *
     * @param  string  $back  where it sends the customer afterwards
     * @param  string  $notify  where Midtrans tells what came of it: for this payment, whatever its dashboard says
     * @return array{token: string, url: string}
     */
    public static function create(Payment $payment, CarbonImmutable $until, string $back, string $notify): array
    {
        $invoice = $payment->invoice;
        $now = now()->toImmutable();
        $made = self::read(self::send(fn (PendingRequest $http): Response => $http->withHeaders(['X-Override-Notification' => $notify])->post(self::snap().'/snap/v1/transactions', [
            'transaction_details' => ['order_id' => $payment->reference, 'gross_amount' => $payment->amount],
            'item_details' => [['id' => (string) $invoice->id, 'name' => mb_substr("{$invoice->number} {$invoice->product['name']}", 0, 50), 'price' => $payment->amount, 'quantity' => 1]],
            'customer_details' => ['first_name' => mb_substr($invoice->customer['name'], 0, 100), 'email' => $invoice->customer['email']],
            'credit_card' => ['secure' => true],
            'callbacks' => ['finish' => $back],
            // For the page and for what they choose on it, such as a virtual account.
            'expiry' => ['start_time' => $now->setTimezone('Asia/Jakarta')->format('Y-m-d H:i:s O'), 'unit' => 'minute', 'duration' => (int) $now->diffInMinutes($until)],
        ])));
        [$token, $url] = [$made['token'] ?? null, $made['redirect_url'] ?? null];
        if (! is_string($token) || $token === '' || ! is_string($url) || ! str_starts_with($url, self::snap().'/')) { // People are sent there.
            throw new MidtransException('Midtrans gave no page to pay on.', 502);
        }

        return ['token' => $token, 'url' => $url];
    }

    /**
     * How a payment is now.
     *
     * @param  string|null  $transaction  Midtrans's own id of it: some ways to pay are only known by that
     * @return array<mixed>|null null as long as the customer chose no way to pay
     */
    public static function status(string $reference, ?string $transaction = null): ?array
    {
        return self::about($reference, $reference) ?? ($transaction === null ? null : self::about($reference, $transaction));
    }

    /**
     * How one transaction of an order is: there can be more.
     *
     * @return array<mixed>|null null when Midtrans doesn't know it
     */
    public static function transaction(string $reference, string $transaction): ?array
    {
        return self::about($reference, $transaction);
    }

    /** Asks about a payment that nobody made: who may ask hears that it isn't there. */
    public static function try(): void
    {
        self::status(Midtrans::prefix().'-test-'.Str::lower((string) Str::ulid()));
    }

    /** @return array<mixed>|null */
    private static function about(string $reference, string $id): ?array
    {
        $answer = self::read(self::send(fn (PendingRequest $http): Response => $http->get(self::core().'/v2/'.rawurlencode($id).'/status')), [404, 407]); // 407 is one that is over
        if (! isset($answer['transaction_status'])) {
            return null;
        }
        ($answer['order_id'] ?? null) === $reference || throw new MidtransException('Midtrans answered about another payment.', 409);

        return $answer;
    }

    /**
     * Ends what was chosen on the page, and then the page itself: they could
     * choose something else there. A key that may not do that says nothing
     * about the other payments.
     *
     * @return bool whether nobody can pay there any more
     */
    public static function close(string $reference, string $token): bool
    {
        [$response, $mayNot] = [null, false];
        foreach ([self::core().'/v2/'.rawurlencode($reference).'/expire', self::snap().'/snap/v1/transactions/'.rawurlencode($token).'/cancel'] as $url) {
            try {
                $response = self::send(fn (PendingRequest $http): Response => $http->post($url));
            } catch (MidtransException $e) {
                $e->getCode() === 403 || throw $e;
                [$response, $mayNot] = [null, true];
            }
        }
        $isClosed = $response !== null && (($response->successful() && is_string($response->json('canceled_at'))) || in_array('token already canceled', (array) $response->json('error_messages'), true));
        $isClosed || ! $mayNot || throw new MidtransException('The server key of Midtrans may not expire or cancel a payment. Give it that permission in Midtrans.', 409);

        return $isClosed;
    }

    /** Whether Midtrans said that it doesn't know this key, and nothing else since: then nobody can pay with it. Another key is another chance. */
    public static function isRefused(): bool
    {
        return self::hasKey() && Cache::get(self::REFUSED) === self::print();
    }

    /** To know the key again, and not to know it. */
    private static function print(): string
    {
        return hash_hmac('sha256', self::key(), config()->string('app.key'));
    }

    /** @return array<string> */
    private static function signatureKeys(): array
    {
        $own = config('sunrice-saas.midtrans.signature_key');

        return array_filter(array_map(trim(...), explode(',', is_string($own) ? $own : '')));
    }

    private static function key(): string
    {
        $key = config('sunrice-saas.midtrans.server_key');

        return is_string($key) ? trim($key) : '';
    }

    /** @param  callable(PendingRequest): Response  $ask */
    private static function send(callable $ask): Response
    {
        self::problem() === null || throw new MidtransException('The key of Midtrans does not fit its mode.', 401);
        try {
            $response = $ask(Http::withBasicAuth(self::key(), '')->acceptJson()->asJson()->withoutRedirecting()->connectTimeout(4)->timeout(10));
        } catch (ConnectionException) {
            throw new MidtransException('Midtrans did not answer.', 0); // Without the one before, which names the address.
        }
        $code = self::code($response);
        if ($code === 401) {
            Cache::forever(self::REFUSED, self::print());
            throw new MidtransException('Midtrans answered with 401: it does not know the server key. It can be of the other mode, or no longer in use.', 401);
        }
        if ($code >= 500 || in_array($code, [403, 408, 429], true)) {
            throw new MidtransException("Midtrans answered with {$code}.", $code);
        }
        self::isRefused() && Cache::forget(self::REFUSED); // Only a real answer says that it knows the key again.

        return $response;
    }

    /**
     * @param  list<int>  $fine  codes that are an answer too
     * @return array<mixed>
     */
    private static function read(Response $response, array $fine = []): array
    {
        [$code, $answer] = [self::code($response), $response->json()];
        if (! is_array($answer) || (($code < 200 || $code > 299) && ! in_array($code, $fine, true))) {
            $why = is_array($answer) ? array_filter([...(array) ($answer['error_messages'] ?? []), $answer['status_message'] ?? null], is_string(...)) : [];
            throw new MidtransException(mb_substr(str_replace(self::key(), '…', "Midtrans refused with {$code}. ".implode(' ', $why)), 0, 300), $code >= 400 ? $code : 502);
        }

        return $answer;
    }

    /** Midtrans can put it in what it says, with 200 for the page. */
    private static function code(Response $response): int
    {
        $said = $response->json('status_code');

        return is_numeric($said) ? (int) $said : $response->status();
    }

    private static function snap(): string
    {
        return self::isSandbox() ? 'https://app.sandbox.midtrans.com' : 'https://app.midtrans.com';
    }

    private static function core(): string
    {
        return self::isSandbox() ? 'https://api.sandbox.midtrans.com' : 'https://api.midtrans.com';
    }
}
