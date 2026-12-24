<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Limits\Override;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Staff\ChangeLog;
use Sunrice\Saas\Staff\Words;
use Throwable;

/**
 * The time that an app is single tenant counts for nobody (SPEC 2.3).
 * saas:off notes when it began, with each plan and each limit that has an
 * end, and each invoice that is still to be paid. saas:on moves those ends by the days since: thirty days left are
 * thirty days left again. In between they don't end, whatever their date.
 *
 * @internal
 */
final class Pause
{
    /** When saas:tick last ran, so when the app was multi-tenant for certain. Lost with the cache: only a first guess. */
    private const TICKED = 'saas.ticked';

    private const NONE = ['plans' => 0, 'limits' => 0, 'invoices' => 0];

    public function __construct(private readonly ChangeLog $log) {}

    public static function ticked(): void
    {
        Cache::forever(self::TICKED, now()->getTimestamp());
    }

    /** When it began, for who says nothing: hours can go by between the switch and the command. */
    public static function guess(): CarbonImmutable
    {
        $ticked = Cache::get(self::TICKED);

        return is_int($ticked) && $ticked < now()->getTimestamp() ? CarbonImmutable::createFromTimestamp($ticked, now()->getTimezone()) : now()->toImmutable();
    }

    /**
     * Notes it with whatever has an end and isn't paused yet. Stopped halfway,
     * it can be run again.
     *
     * @param  bool  $earlier  also with what was paused later than this: somebody says so now
     * @param  bool  $dry  only counts them
     * @return array{plans: int, limits: int, invoices: int}
     */
    public static function begin(CarbonImmutable $since, bool $earlier = false, bool $dry = false): array
    {
        $count = self::NONE;
        $running = [
            'plans' => Subscription::query()->running()->whereNotNull('ends_at'),
            // One that had ended by then stays ended.
            'limits' => Override::query()->where('expires_at', '>', $since),
            ...(Readiness::hasInvoices() ? ['invoices' => Invoice::query()->where('status', InvoiceStatus::Open)] : []),
        ];
        foreach ($running as $what => $query) {
            foreach ($query->when(! $earlier, fn (Builder $query) => $query->whereNull('paused_at'))->lazyById(500) as $row) {
                // Whatever was written after that moment, was written in multi-tenant.
                $from = $since->max($row->updated_at ?? $since);
                if ($row->paused_at !== null && $from->greaterThanOrEqualTo($row->paused_at)) {
                    continue;
                }
                $count[$what]++;
                if (! $dry) {
                    $row->timestamps = false;
                    $row->paused_at = $from;
                    $row->save();
                }
            }
        }

        return $count;
    }

    /**
     * What is paused, by the day it began.
     *
     * @return array<string, array{plans: int, limits: int, invoices: int}>
     */
    public static function waiting(): array
    {
        $days = [];
        foreach (self::paused() as $what => $query) {
            foreach ($query->select(['id', 'paused_at'])->lazyById(1000) as $row) {
                $day = Calendar::day($row->paused_at ?? now());
                $days[$day] ??= self::NONE;
                $days[$day][$what]++;
            }
        }
        ksort($days);

        return $days;
    }

    public static function isWaiting(): bool
    {
        return array_any(self::paused(), fn (Builder $query): bool => $query->exists());
    }

    /** @return array{plans: Builder<Subscription>, limits: Builder<Override>, invoices?: Builder<Invoice>} */
    private static function paused(): array
    {
        return [
            'plans' => Subscription::query()->whereNotNull('paused_at'), 'limits' => Override::query()->whereNotNull('paused_at'),
            ...(Readiness::hasInvoices() ? ['invoices' => Invoice::query()->whereNotNull('paused_at')->where('status', InvoiceStatus::Open)] : []),
        ];
    }

    /**
     * Moves the ends, one person after the other, each in a transaction of
     * their own. Who fails is reported, and stays paused until the next run.
     *
     * @return int for how many people it failed
     */
    public function end(): int
    {
        self::ticked();
        [$last, $failed] = [0, 0];
        do {
            $theirs = array_values(array_map(fn (Builder $query): Query => $query->where('user_id', '>', $last)->select('user_id')->toBase(), self::paused()));
            $people = DB::query()->fromSub(array_reduce(array_slice($theirs, 1), fn (Query $all, Query $more): Query => $all->union($more), $theirs[0]), 'paused')->orderBy('user_id')->limit(100)->pluck('user_id')->all();
            foreach ($people as $last) {
                try {
                    $this->person($last);
                } catch (Throwable $e) {
                    report($e);
                    $failed++;
                }
            }
        } while ($people !== []);

        return $failed;
    }

    private function person(mixed $id): void
    {
        DB::transaction(function () use ($id): void {
            $person = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($id)->lockForUpdate()->firstOrFail();
            $name = Words::person($person)['name'];
            /** @param array<string, array{string, string}> $changes */
            $log = function (string $action, array $changes) use ($id, $name): void {
                /** @var array<string, array{string, string}> $changes */
                $changes === [] || $this->log->record($action, 'customer', $id, $name, 'The app was single tenant. Those days are added.', $changes);
            };

            $limits = [];
            foreach (Override::query()->whereNotNull('paused_at')->where('user_id', $id)->orderBy('key')->lockForUpdate()->get() as $own) {
                $was = ChangeLog::override($own);
                $own->resume();
                $own->save();
                $limits[$own->key] = [$was, ChangeLog::override($own)];
            }
            $log('changed the limits of', array_filter($limits, fn (array $change): bool => $change[0] !== $change[1]));
            Subscriptions::resume($id, fn (Subscription $was, Subscription $plan) => $log('changed the plan of', ChangeLog::changes(ChangeLog::plan($was), ChangeLog::plan($plan))));
            Invoices::resume($id); // Also of who has no plan.
        }, 3);
    }
}
