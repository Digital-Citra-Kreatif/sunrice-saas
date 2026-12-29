<?php

declare(strict_types=1);

namespace Sunrice\Saas\Tests\Concurrency;

use Closure;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Tests\MultiTenantTestCase;
use Throwable;
use Workbench\App\Models\User;

/**
 * Real requests at the same time, each in a process with its own connection
 * to MySQL. They see only what is committed, so there is no transaction to
 * roll back: a test removes the rows it made.
 */
abstract class ConcurrencyTestCase extends MultiTenantTestCase
{
    protected function setUp(): void
    {
        if (! in_array(getenv('DB_CONNECTION'), ['mysql', 'mariadb'], true) || ! function_exists('pcntl_fork')) {
            $this->markTestSkipped('Needs MySQL and pcntl.');
        }
        parent::setUp();
    }

    protected function connectionsToTransact(): array
    {
        return [];
    }

    protected function tearDown(): void
    {
        if ($this->app !== null) {
            $people = User::query()->where('email', 'like', '%@race.example.com')->pluck('id');
            $workspaces = DB::table('saas_workspaces')->whereIn('owner_id', $people);
            DB::table('sites')->whereIn('workspace_id', $workspaces->clone()->select('id'))->delete();
            $workspaces->delete();
            DB::table('saas_subscriptions')->whereIn('user_id', $people)->delete();
            $invoices = DB::table('saas_invoices')->whereIn('user_id', $people);
            DB::table('saas_payments')->whereIn('invoice_id', $invoices->clone()->select('id'))->delete();
            $invoices->delete();
            DB::table('sn_deliveries')->delete();
            DB::table('saas_sequences')->delete();
            DB::table('saas_products')->delete();
            User::query()->whereKey($people)->delete();
        }
        parent::tearDown();
    }

    /**
     * Runs them all at once: each has begun and waits for the locked row when
     * it is let go.
     *
     * @param  list<Closure(): mixed>  $requests
     * @return list<string> 'ok', or the class of the exception
     */
    protected function race(string $table, int $id, array $requests): array
    {
        return $this->raceAfter($table, $id, fn () => null, $requests);
    }

    /**
     * The same, and just before they are let go the one who holds the lock
     * changes something: what they read before is out of date.
     *
     * @param  Closure(): mixed  $change
     * @param  list<Closure(): mixed>  $requests
     * @return list<string>
     */
    protected function raceAfter(string $table, int $id, Closure $change, array $requests): array
    {
        DB::disconnect(); // A connection can't be shared with a child.
        $base = tempnam(sys_get_temp_dir(), 'saas-race-');
        $children = [];
        foreach ($requests as $i => $request) {
            $child = pcntl_fork();
            if ($child === 0) {
                while (! file_exists("{$base}.go")) {
                    usleep(500);
                }
                try {
                    $request();
                    $result = 'ok';
                } catch (Throwable $e) {
                    $result = $e::class;
                }
                file_put_contents("{$base}.{$i}", $result);
                posix_kill(posix_getpid(), SIGKILL); // Not the test runner's own shutdown.
            }
            $children[] = $child;
        }

        DB::transaction(function () use ($table, $id, $base, $change): void {
            DB::table($table)->where('id', $id)->lockForUpdate()->first();
            touch("{$base}.go");
            usleep(400_000);
            $change();
        });
        foreach ($children as $child) {
            pcntl_waitpid($child, $status);
        }

        $results = array_map(fn (int $i): string => (string) @file_get_contents("{$base}.{$i}"), array_keys($requests));
        array_map(unlink(...), glob("{$base}*"));

        return $results;
    }
}
