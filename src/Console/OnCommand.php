<?php

declare(strict_types=1);

namespace Sunrice\Saas\Console;

use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use RuntimeException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Excess;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Limits\Reconcile;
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

    public function handle(): int
    {
        $missing = Readiness::missing();
        if ($missing !== []) {
            return $this->refuse('Missing in the database: '.implode(', ', $missing).'. Run "php artisan migrate" first. For a column of an entity, the app needs a migration of its own.');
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

        return Saas::multiTenant() ? $this->finish() : $this->next();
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
        $this->components->twoColumnDetail('Their limit for these', 'none: they had them before there were limits');

        return $adoption;
    }

    /**
     * Shows who would lose what, and whether that has been answered.
     *
     * @param  list<string>  $unlimited  the keys the adoption takes the limit from, for its owner
     */
    private function mayApplyLimits(?Adoption $adoption, array $unlimited): bool
    {
        $keep = (bool) $this->option('keep');
        $people = $rest = 0;
        $lost = [];
        foreach ($this->owners() as $owner) {
            $theirs = $owner === $adoption?->owner->getKey() ? ['workspaces', ...$unlimited] : [];
            $excess = Excess::of($owner, $theirs);
            if ($excess === []) {
                continue;
            }
            // An override doesn't help what is in a workspace that isn't in use.
            $rest += array_sum($keep ? Excess::of($owner, $theirs, kept: true) : $excess);
            foreach ($excess as $key => $count) {
                $lost[$key] = ($lost[$key] ?? 0) + $count;
            }
            if (++$people <= self::LISTED || $this->output->isVerbose()) {
                $this->components->twoColumnDetail($this->person(app(Panel::class)->getUserModel()::query()->whereKey($owner)->first()), ($keep ? 'keeps ' : 'would lose ').$this->counts($excess));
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
            'On every server: set SUNRICE_MULTI_TENANT=true, run "php artisan config:cache", restart the queue workers.',
            'Then run "php artisan saas:on" again, with the same options, for what was added meanwhile.',
        ]);

        return self::SUCCESS;
    }

    private function finish(): int
    {
        Reconcile::announce();
        foreach ($this->owners() as $owner) {
            Reconcile::owner($owner);
        }
        $left = Readiness::orphans();
        if ($left !== []) {
            return $this->stop('Added while this ran, and still without a workspace: '.$this->counts($left).'. Run it again.');
        }
        $this->components->info('Ready: this app is multi-tenant.');

        return self::SUCCESS;
    }

    /** @return iterable<int, mixed> the keys of everyone with a workspace */
    private function owners(): iterable
    {
        return Workspace::query()->select('owner_id')->distinct()->lazyById(500, 'owner_id')->map(fn (Workspace $workspace): int => $workspace->owner_id);
    }

    /** @param  array<string, int>  $counts */
    private function counts(array $counts): string
    {
        return implode(', ', array_map(fn (string $key): string => (Saas::entities()[$key]->label ?? 'Workspaces').': '.$counts[$key], array_keys($counts)));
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
