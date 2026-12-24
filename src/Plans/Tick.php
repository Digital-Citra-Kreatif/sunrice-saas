<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Carbon\CarbonInterface;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Renewals;
use Sunrice\Saas\Limits\Override;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Staff\ChangeLog;
use Sunrice\Saas\Staff\Words;
use Throwable;

/**
 * Ends what is over: periods, grace, trials, and what staff gave until a
 * day (SPEC 6.4). Until it runs, everybody keeps what they have. It can run
 * at any time, twice at once too: the second time nothing is over any more.
 *
 * @internal
 */
final class Tick
{
    /** People looked up at once. */
    private const CHUNK = 100;

    public function __construct(private ChangeLog $log) {}

    /**
     * One person after the other, each in a transaction of their own. Who
     * fails is reported, holds up nobody, and is tried again the next time.
     *
     * @return array{int, int} for how many people it was done, and for how many it failed
     */
    public function run(): array
    {
        Pause::ticked();
        [$last, $done, $failed] = [0, 0, $this->lapse()];
        app(PlanSettings::class)->plans && HeldSettings::note();
        do {
            $people = self::due(now(), after: $last)->orderBy('user_id')->limit(self::CHUNK)->pluck('user_id')->all();
            foreach ($people as $last) {
                try {
                    $this->person($last);
                    $done++;
                } catch (Throwable $e) {
                    report($e);
                    $failed++;
                }
            }
        } while (count($people) === self::CHUNK);

        // After that: what has just ended needs an invoice, and one mail and not two.
        return [$done, $failed + Renewals::run()];
    }

    /** Before anything is over: what they chose that nobody can pay. @return int for how many people it failed */
    private function lapse(): int
    {
        $failed = 0;
        foreach (app(PlanSettings::class)->plans ? Subscription::query()->lapses()->orderBy('user_id')->pluck('user_id') : [] as $id) {
            try {
                $name = Words::person((new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($id)->firstOrFail())['name'];
                Subscriptions::lapse($id, fn (Subscription $was, Subscription $plan) => $this->log->record(
                    'changed the plan of', 'customer', $id, $name, 'Nobody can pay for what they chose for the next period.', ChangeLog::changes(ChangeLog::plan($was), ChangeLog::plan($plan)),
                ));
            } catch (Throwable $e) {
                report($e);
                $failed++;
            }
        }

        return $failed;
    }

    /**
     * Whether something was over an hour ago and still counts: then this
     * hasn't run for a while, or it fails for somebody.
     */
    public static function isLate(): bool
    {
        return self::due(self::late())->exists();
    }

    /** What was over by this moment should have been seen by now. */
    public static function late(): CarbonInterface
    {
        return now()->subHour();
    }

    /** The people for whom something was over at that moment. No plan is while plans are off. */
    private static function due(CarbonInterface $at, mixed $after = 0): Query
    {
        $limits = Override::query()->over($at)->where('user_id', '>', $after)->select('user_id')->toBase();
        $plans = Subscription::query()->over($at)->where('user_id', '>', $after)->select('user_id')->toBase();

        return DB::query()->fromSub(app(PlanSettings::class)->plans ? $plans->union($limits) : $limits, 'due');
    }

    /** Looks again at what is over, now that nobody else can change it. */
    private function person(mixed $id): void
    {
        DB::transaction(function () use ($id): void {
            // Also somebody the app hides, such as in a trash of its own: or this would be over for ever.
            $person = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($id)->lockForUpdate()->firstOrFail();
            $name = Words::person($person)['name'];

            $over = Override::query()->over(now())->where('user_id', $id)->orderBy('key')->lockForUpdate()->get();
            if ($over->isNotEmpty()) {
                Override::query()->whereKey($over->modelKeys())->delete();
                $changes = [];
                foreach ($over as $own) {
                    $changes[$own->key] = [ChangeLog::override($own), ChangeLog::override(null)];
                }
                $this->log->record('changed the limits of', 'customer', $id, $name, 'The end date has passed.', $changes);
            }

            // Both at once: what goes out of use depends on all of it together.
            (app(PlanSettings::class)->plans && Subscriptions::expire($id, fn (Subscription $was, Subscription $plan) => $this->log->record(
                'changed the plan of', 'customer', $id, $name, 'The end date has passed.', ChangeLog::changes(ChangeLog::plan($was), ChangeLog::plan($plan)),
            ))) || ($over->contains(fn (Override $own): bool => $own->isLimit()) && Reconcile::owner($id));
        }, 3);
    }
}
