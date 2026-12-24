<?php

declare(strict_types=1);

namespace Sunrice\Saas\Console;

use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Plans\Pause;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * Run before multi-tenant is turned off, to see what that means, and after,
 * to pause what has an end date and tell the app what is in use again (SPEC
 * 2.3). It deletes nothing: everything is there when it is turned on again.
 *
 * @internal
 */
final class OffCommand extends Command
{
    protected $signature = 'saas:off
        {--since= : The day it was turned off, such as 2027-01-31, when that was earlier than this says}
        {--dry-run : Only show what would happen}';

    protected $description = 'Show what turning multi-tenant off means, and finish after it is turned off';

    public function handle(): int
    {
        if (Readiness::missing() !== []) {
            $this->components->info('There is nothing of multi-tenant here.');

            return self::SUCCESS;
        }

        $on = Saas::multiTenant();
        $said = $this->option('since');
        $since = is_string($said) ? self::day($said) : Pause::guess();
        if ($since === null || $since->isFuture()) {
            $this->components->error('"'.(is_string($said) ? $said : '').'" is no day in the past, such as 2027-01-31. Nothing was changed.');

            return self::FAILURE;
        }
        $owners = Workspace::query()->distinct()->count('owner_id');
        $members = Member::query()->whereNotNull('user_id')->whereNotIn('user_id', Workspace::query()->select('owner_id'))->distinct()->count('user_id');
        $this->components->twoColumnDetail($on ? 'People who lose the customer area' : 'People without the customer area', "Owners: {$owners}, members: {$members}");
        $this->components->twoColumnDetail('Kept for when it is turned on again', Workspace::query()->count().' workspaces');
        foreach (Saas::entities() as $entity) {
            $inactive = fn (array $reasons): int => (new $entity->model)->newQueryWithoutScopes()->whereIn('inactive_reason', $reasons)->count();
            $this->components->twoColumnDetail("{$entity->label} ".($on ? 'that limits switched off, in use again' : 'in use again'), (string) $inactive(InactiveReason::automatic()));
            $this->components->twoColumnDetail("{$entity->label} switched off by hand, stay off", (string) $inactive([InactiveReason::Choice->value, InactiveReason::Staff->value]));
        }
        $running = Pause::begin($since, earlier: is_string($said), dry: true);
        $this->components->twoColumnDetail('Plans and limits with an end date, '.($on ? 'that wait until it is on again' : 'to pause now'), "Plans: {$running['plans']}, limits: {$running['limits']}");
        foreach (Pause::waiting() as $day => $count) {
            $this->components->twoColumnDetail("Paused already, since {$day}", "Plans: {$count['plans']}, limits: {$count['limits']}");
        }
        if (! $on && array_sum($running) > 0) {
            $this->components->twoColumnDetail('The day it was turned off, as far as is known', Calendar::day($since));
            is_string($said) || $this->components->warn('Was that another day? Say so with --since=2027-01-31. They get back the days from then on.');
        }

        if ($on) {
            $this->components->info('Nothing was changed. This app is still multi-tenant.');
            $this->components->bulletList([
                'On every server: set SUNRICE_MULTI_TENANT=false, run "php artisan config:cache", restart the queue workers.',
                'Then run "php artisan saas:off" again, on the same day: it pauses the plans, and tells the app what is in use again.',
            ]);
        } elseif ($this->option('dry-run')) {
            $this->components->info('A dry run: nothing was changed, and the app was told nothing.');
        } else {
            Pause::begin($since, earlier: is_string($said));
            Reconcile::announce();
            $this->components->info('This app is single tenant. It was told what is in use again.');
        }

        return self::SUCCESS;
    }

    private static function day(string $said): ?CarbonImmutable
    {
        return CarbonImmutable::hasFormat($said, 'Y-m-d') ? CarbonImmutable::parse($said, Calendar::zone())->startOfDay()->setTimezone(now()->getTimezone()) : null;
    }
}
