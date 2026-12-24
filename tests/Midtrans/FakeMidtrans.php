<?php

declare(strict_types=1);

namespace Sunrice\Saas\Tests\Midtrans;

use Closure;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use PHPUnit\Framework\Assert;

/**
 * Midtrans as its documents say it answers, for as much as we ask of it. It
 * fails a test that asks it inside a transaction, or without the right key.
 */
final class FakeMidtrans
{
    public const KEY = 'SB-Mid-server-not-a-real-key';

    public const SIGNATURE = 'not-a-real-signature-key';

    /** What an app has that uses it. */
    public const CONFIG = [
        'app.name' => 'Kelas Kita', 'app.url' => 'https://kelas.example.com',
        'sunrice-saas.midtrans.server_key' => self::KEY, 'sunrice-saas.midtrans.signature_key' => self::SIGNATURE,
    ];

    /** @var array<string, array<string, string>> how the transaction of each order is, once a way to pay was chosen */
    public array $orders = [];

    /** @var array<string, string> the token of the page of each order, the last one */
    public array $pages = [];

    /** @var list<string> tokens of pages that are closed */
    public array $closed = [];

    /** @var list<Request> */
    public array $asked = [];

    /** @var list<string> what the key may not do: "expire", "cancel" */
    public array $forbidden = [];

    /** The one number about which it says that we may not ask. */
    public ?string $refuses = null;

    /** What it answers with instead: 0 for nothing at all. */
    public ?int $down = null;

    /** @var (Closure(string): mixed)|null what happens on our side while it thinks, by what it was asked */
    public ?Closure $meanwhile = null;

    private readonly int $level;

    public function __construct(public string $host = 'sandbox.midtrans.com', public string $key = self::KEY)
    {
        $this->level = DB::transactionLevel();
        Http::fake(fn (Request $request) => $this->answer($request));
    }

    /** They chose a way to pay, or what became of that. */
    public function is(string $order, string $status, array $more = []): void
    {
        $this->orders[$order] = [
            'transaction_id' => $this->orders[$order]['transaction_id'] ?? sprintf('mt-%06d', count($this->orders)), 'order_id' => $order, 'gross_amount' => '100000.00', 'currency' => 'IDR', 'payment_type' => 'bank_transfer',
            'transaction_status' => $status, 'status_code' => $status === 'pending' ? '201' : '200', ...$more,
        ];
    }

    /** What it sends us, signed. */
    public function message(string $order, array $instead = [], string $key = self::SIGNATURE): array
    {
        $message = [...$this->orders[$order] ?? ['order_id' => $order, 'gross_amount' => '100000.00', 'status_code' => '200', 'transaction_status' => 'settlement'], ...$instead];

        return ['signature_key' => hash('sha512', $message['order_id'].$message['status_code'].$message['gross_amount'].$key), ...$message];
    }

    /** @return list<string> what it was asked, as "POST /v2/…/expire", with "ID" and "TOKEN" */
    public function asked(): array
    {
        return array_map(fn (Request $request): string => $request->method().' '.preg_replace(['#^https://[^/]+#', '#/v2/[^/]+/#', '#/transactions/[^/]+/#'], ['', '/v2/ID/', '/transactions/TOKEN/'], $request->url()), $this->asked);
    }

    private function answer(Request $request): mixed
    {
        Assert::assertSame($this->level, DB::transactionLevel(), 'Midtrans was asked while locks were held.');
        Assert::assertMatchesRegularExpression('#^https://(app|api)\.'.preg_quote($this->host).'/#', $request->url());
        Assert::assertSame(['Basic '.base64_encode($this->key.':')], $request->header('Authorization'));
        $this->asked[] = $request;
        $path = (string) parse_url($request->url(), PHP_URL_PATH);
        $this->meanwhile === null || ($this->meanwhile)($path);
        if ($this->down === 0) {
            throw new ConnectionException('cURL error 28: timed out for https://api.sandbox.midtrans.com');
        }
        if ($this->down !== null) {
            return Http::response(['status_code' => (string) $this->down, 'error_messages' => ['Access denied for '.$this->key]], $this->down);
        }

        if ($this->refuses !== null && str_contains($path, "/{$this->refuses}/")) {
            return Http::response(['status_code' => '401', 'status_message' => 'Unknown Merchant server_key/id'], 401);
        }
        if (in_array(basename($path), $this->forbidden, true)) {
            return Http::response(['status_code' => '403', 'status_message' => 'Access denied'], 403);
        }
        if ($path === '/snap/v1/transactions') {
            $order = $request['transaction_details']['order_id'];
            if (isset($this->orders[$order])) {
                return Http::response(['error_messages' => ['transaction_details.order_id sudah digunakan']], 400);
            }
            $this->pages[$order] = $token = sprintf('token-%04d', count($this->asked));

            return Http::response(['token' => $token, 'redirect_url' => "https://app.{$this->host}/snap/v4/redirection/{$token}"], 201);
        }
        if (preg_match('#^/snap/v1/transactions/([^/]+)/cancel$#', $path, $found) === 1) {
            $order = (string) array_search($found[1], $this->pages, true);
            if (! in_array($this->orders[$order]['transaction_status'] ?? 'deny', ['deny', 'failure', 'expire', 'cancel'], true)) {
                return Http::response(['error_messages' => ['Transaction is on progress']], 400);
            }
            $this->closed[] = $found[1];

            return Http::response(['canceled_at' => '2027-01-10T09:00:00Z']);
        }
        preg_match('#^/v2/([^/]+)/(status|expire)$#', $path, $found) === 1 || Assert::fail("Midtrans has no {$path}.");
        $order = array_find_key($this->orders, fn (array $one, string $id): bool => $id === $found[1] || $one['transaction_id'] === $found[1]);
        if ($order === null) {
            return Http::response(['status_code' => '404', 'status_message' => "Transaction doesn't exist."], 404);
        }
        if ($found[2] === 'expire') {
            if ($this->orders[$order]['transaction_status'] !== 'pending') {
                return Http::response(['status_code' => '412', 'status_message' => 'Transaction status cannot be updated.'], 412);
            }
            $this->is($order, 'expire', ['status_code' => '407']); // What they chose. The page is still there.
        }

        return Http::response($this->orders[$order]);
    }
}
