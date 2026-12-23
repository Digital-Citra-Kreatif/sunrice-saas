<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Sunrice\Saas\Workspaces\Workspace;
use Throwable;

/**
 * Applies the limits to everyone who owns a workspace, a few at a time: each
 * job does some and sends the next. It goes by the settings of the moment it
 * runs and changes nothing the second time, so it can stop anywhere, start
 * again, and run twice at once. An owner it fails for gets a job of their
 * own, and holds up nobody.
 *
 * @internal
 */
final class ReconcileOwners implements ShouldQueue
{
    use Queueable;

    public int $tries = 5;

    private const CHUNK = 50;

    /**
     * @param  int  $after  the key of the last owner that was done
     * @param  int|null  $only  one owner, instead of all after that
     */
    public function __construct(private readonly int $after = 0, private readonly ?int $only = null) {}

    public function handle(): void
    {
        if ($this->only !== null) {
            Reconcile::owner($this->only);

            return;
        }

        $owners = Workspace::query()->where('owner_id', '>', $this->after)->distinct()->orderBy('owner_id')->limit(self::CHUNK)->get(['owner_id'])->map(fn (Workspace $workspace): int => $workspace->owner_id)->all();
        foreach ($owners as $owner) {
            try {
                Reconcile::owner($owner);
            } catch (Throwable $e) {
                report($e);
                self::dispatch(only: $owner)->delay(60);
            }
        }
        if (count($owners) === self::CHUNK) {
            self::dispatch($owners[self::CHUNK - 1]);
        }
    }

    /** @return list<int> seconds before it is tried again */
    public function backoff(): array
    {
        return [10, 60, 300];
    }
}
