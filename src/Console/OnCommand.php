<?php

declare(strict_types=1);

namespace Sunrice\Saas\Console;

use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use RuntimeException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Excess;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Plans\Pause;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Adoption;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * Run before multi-tenant is on, to prepare, and after, to finish (SPEC 2.3).
 * It looks first, and does nothing at all when an answer is missing: who gets
 * what has no owner, and what happens to who has more than the limits allow.
 *
 * @internal
 */
final class OnCommand extends Command
{
    /** People listed by name; the rest is a number, unless with -v. */
    private const LISTED = 20;

    protected $signature = 'saas:on
        {--owner= : The address of the account that gets everything without a workspace}
        {--workspace= : The slug of the workspace it goes to, when they have more than one}
        {--keep : Let everyone keep what they have in use, also over the limits}
        {--apply-limits : Let what is over the limits become inactive}
        {--dry-run : Only show what would happen}';

    protected $description = 'Prepare this app for multi-tenant, and finish after it is turned on';

    public function handle(Pause $pause): int
    {
        $missing = Readiness::toMigrate();
        if ($missing !== []) {
            return $this->refuse('Missing in the database: '.implode(', ', $missing).'. Run "php artisan migrate" first. For a column of an entity, the app needs a migration of its own.');
        }

        if (Readiness::hasOldAccount()) {
            $why = 'Customers need Sunrice Account '.Readiness::NEEDS_ACCOUNT.' or newer. Run "composer update sunrice/saas sunrice/account" first.';
            if (! Saas::multiTenant() || ! Readiness::isReady()) {
                return $this->refuse($why);
            }
            $this->components->warn($why); // Customers are in already, and stay in.
        }
        if (Saas::multiTenant() && ! Readiness::hasRoutes()) {
            return $this->refuse('The customer panel has no routes: they were cached before multi-tenant was on. On every server: run "php artisan optimize", and restart the queue workers. Then run this again.');
        }

        try {
            $orphans = Readiness::orphans();
            $adoption = $orphans === [] ? null : $this->adoption($orphans);
        } catch (RuntimeException $e) {
            return $this->refuse($e->getMessage());
        }
        if (! Saas::multiTenant()) {
            $again = array_filter(array_map(fn (Entity $entity): int => (new $entity->model)->newQueryWithoutScopes()->whereIn('inactive_reason', InactiveReason::automatic())->count(), Saas::entities()));
            $again === [] || $this->components->twoColumnDetail('Over the limits before it was turned off, inactive again', $this->counts($again));
        }
        $this->dates();
        if (! $this->mayApplyLimits($adoption, array_keys($orphans))) {
            return self::FAILURE;
        }
        if ($this->option('dry-run')) {
            $this->components->info('A dry run: nothing was changed.');

            return self::SUCCESS;
        }

        try {
            foreach ($adoption?->run() ?? [] as $key => $count) {
                $this->components->twoColumnDetail(Saas::entities()[$key]->label.' given a workspace', (string) $count);
            }
        } catch (RuntimeException $e) {
            return $this->stop($e->getMessage());
        }
        if ($this->option('keep')) {
            foreach ($this->owners() as $owner) {
                Excess::of($owner) === [] || Excess::keep($owner);
            }
        }

        return Saas::multiTenant() ? $this->finish($pause) : $this->next();
    }

    /** @param  array<string, int>  $orphans */
    private function adoption(array $orphans): Adoption
    {
        $counts = $this->counts($orphans);
        [$owner, $workspace] = [$this->option('owner'), $this->option('workspace')];
        if (! is_string($owner) && ! is_string($workspace)) {
            throw new RuntimeException("Without a workspace, trash included: {$counts}. Say who gets them: --owner=you@example.com, or --workspace=slug.");
        }

        $adoption = Adoption::into(is_string($owner) ? $owner : null, is_string($workspace) ? $workspace : null);
        $this->components->twoColumnDetail('Without a workspace, trash included', $counts);
        $this->components->twoColumnDetail('Go to', $this->person($adoption->owner));
        $this->components->twoColumnDetail('In the workspace', $adoption->workspace === null ? "\"{$adoption->name}\", a new one" : "\"{$adoption->name}\" ({$adoption->workspace->slug})");
        $members = $adoption->members();
        $this->components->twoColumnDetail('Who sees them there', $members === 0 ? 'only the owner' : "the owner and {$members} ".($members === 1 ? 'member' : 'members'));
        $limits = $adoption->limits();
        foreach ($limits as $key => $limit) {
            $this->components->twoColumnDetail('Their limit for '.$this->label($key), $this->limit($limit));
        }
        if (array_any($limits, fn (array $limit): bool => $limit[0] !== $limit[1])) {
            $this->components->warn('This raises what they may have, without an end, also when they pay for less.');
        }

        return $adoption;
    }

    /**
     * Shows who would lose what, and whether that has been answered.
     *
     * @param  list<string>  $raised  the keys the adoption raises the limit of, for its owner
     */
    private function mayApplyLimits(?Adoption $adoption, array $raised): bool
    {
        $keep = (bool) $this->option('keep');
        $people = $rest = 0;
        $lost = [];
        foreach ($this->owners() as $owner) {
            $theirs = $owner === $adoption?->owner->getKey() ? ['workspaces', ...$raised] : [];
            $excess = Excess::of($owner, $theirs);
            if ($excess === []) {
                continue;
            }
            // An override doesn't help what is in a workspace that isn't in use.
            $rest += array_sum($keep ? Excess::of($owner, null) : $excess);
            foreach ($excess as $key => $count) {
                $lost[$key] = ($lost[$key] ?? 0) + $count;
            }
            if (++$people <= self::LISTED || $this->output->isVerbose()) {
                $this->components->twoColumnDetail($this->person(app(Panel::class)->getUserModel()::query()->whereKey($owner)->first()), $keep ? $this->raises($owner, $excess) : 'would lose '.$this->counts($excess));
            }
        }
        if ($people === 0) {
            return true;
        }

        $this->components->twoColumnDetail("In use over the limits, of {$people} ".($people === 1 ? 'person' : 'people'), $this->counts($lost));
        if ($rest === 0 || $this->option('apply-limits')) {
            return true;
        }
        $this->refuse($keep
            ? 'With --keep this still becomes inactive, because its workspace is not in use. Switch that on first, or add --apply-limits.'
            : 'This would become inactive, nothing is deleted. Choose: --keep lets everyone keep what they have in use, --apply-limits lets it become inactive.');

        return false;
    }

    /** The app has not turned it on yet: that is a deploy, on every server. */
    private function next(): int
    {
        $this->components->info('Prepared. This app is still single tenant.');
        $this->components->bulletList([
            'On every server: set SUNRICE_MULTI_TENANT=true, run "php artisan optimize" if you cache the config or the routes, restart the queue workers.',
            'Then run "php artisan saas:on" again, with the same options, for what was added meanwhile.',
        ]);

        return self::SUCCESS;
    }

    private function finish(Pause $pause): int
    {
        Reconcile::announce();
        $failed = $pause->end();
        foreach ($this->owners() as $owner) {
            Reconcile::owner($owner);
        }
        if ($failed > 0) {
            return $this->stop("The dates of {$failed} ".($failed === 1 ? 'person' : 'people').' could not be moved. They stay paused, and keep what they have. The error log says why. Run it again.');
        }
        $left = Readiness::orphans();
        if ($left !== []) {
            return $this->stop('Added while this ran, and still without a workspace: '.$this->counts($left).'. Run it again.');
        }
        $this->components->info('Ready: this app is multi-tenant.');

        return self::SUCCESS;
    }

    /** What has an end date that didn't count down, and what did because saas:off was not run. */
    private function dates(): void
    {
        foreach (Pause::waiting() as $day => $count) {
            $days = Calendar::daysSince(CarbonImmutable::parse($day, Calendar::zone()));
            $this->components->twoColumnDetail("Paused since {$day}, plans: {$count['plans']}, limits: {$count['limits']}, invoices: {$count['invoices']}", 'end '.($days === 1 ? '1 day' : "{$days} days").' later'.(Saas::multiTenant() ? '' : ', and more for each day until it is on'));
        }
        $running = Saas::multiTenant() ? ['plans' => 0, 'limits' => 0, 'invoices' => 0] : Pause::begin(now()->toImmutable(), dry: true);
        if (array_sum($running) > 0) {
            $this->components->warn('Not paused, so their days go by, plans: '.$running['plans'].', limits: '.$running['limits'].', invoices: '.$running['invoices'].'. Run "php artisan saas:off --since=" first, with the day it was turned off.');
        }
    }

    /** @return iterable<int, mixed> the keys of everyone with a workspace */
    private function owners(): iterable
    {
        return Workspace::query()->select('owner_id')->distinct()->lazyById(500, 'owner_id')->map(fn (Workspace $workspace): int => $workspace->owner_id);
    }

    /** @param  array<string, int>  $counts */
    private function counts(array $counts): string
    {
        return implode(', ', array_map(fn (string $key): string => $this->label($key).': '.$counts[$key], array_keys($counts)));
    }

    /**
     * What --keep does to the limits of someone.
     *
     * @param  array<string, int>  $excess  what they have over them
     */
    private function raises(mixed $owner, array $excess): string
    {
        $limits = array_filter(Excess::limits($owner), fn (array $limit): bool => $limit[0] !== $limit[1]);

        return 'keeps '.$this->counts($excess).implode('', array_map(fn (string $key): string => '. Limit for '.$this->label($key).': '.$this->limit($limits[$key]), array_keys($limits)));
    }

    /** @param  array{int|null, int|null}  $limit  now, and after this */
    private function limit(array $limit): string
    {
        [$now, $then] = array_map(fn (?int $limit): string => $limit === null ? 'unlimited' : (string) $limit, $limit);

        return $now === $then ? "stays {$now}" : "from {$now} to {$then}";
    }

    private function label(string $key): string
    {
        return Saas::entities()[$key]->label ?? 'Workspaces';
    }

    private function person(?Model $user): string
    {
        $name = $user?->getAttribute('name');

        return $user === null ? '?' : trim((is_string($name) ? $name : '').' <'.Adoption::address($user).'>');
    }

    private function refuse(string $why): int
    {
        return $this->stop($why.' Nothing was changed.');
    }

    private function stop(string $why): int
    {
        $this->components->error($why);

        return self::FAILURE;
    }
}
