<?php

declare(strict_types=1);

namespace Sunrice\Saas\Console;

use Illuminate\Console\Command;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * Run before multi-tenant is turned off, to see what that means, and after,
 * to tell the app what is in use again (SPEC 2.3). It changes and deletes no
 * row: everything is there when it is turned on again.
 *
 * @internal
 */
final class OffCommand extends Command
{
    protected $signature = 'saas:off {--dry-run : Only show what would happen}';

    protected $description = 'Show what turning multi-tenant off means, and finish after it is turned off';

    public function handle(): int
    {
        if (Readiness::missing() !== []) {
            $this->components->info('There is nothing of multi-tenant here.');

            return self::SUCCESS;
        }

        $on = Saas::multiTenant();
        $owners = Workspace::query()->distinct()->count('owner_id');
        $members = Member::query()->whereNotNull('user_id')->whereNotIn('user_id', Workspace::query()->select('owner_id'))->distinct()->count('user_id');
        $this->components->twoColumnDetail($on ? 'People who lose the customer area' : 'People without the customer area', "Owners: {$owners}, members: {$members}");
        $this->components->twoColumnDetail('Kept for when it is turned on again', Workspace::query()->count().' workspaces');
        foreach (Saas::entities() as $entity) {
            $inactive = fn (array $reasons): int => (new $entity->model)->newQueryWithoutScopes()->whereIn('inactive_reason', $reasons)->count();
            $this->components->twoColumnDetail("{$entity->label} ".($on ? 'that limits switched off, in use again' : 'in use again'), (string) $inactive(InactiveReason::automatic()));
            $this->components->twoColumnDetail("{$entity->label} switched off by hand, stay off", (string) $inactive([InactiveReason::Choice->value, InactiveReason::Staff->value]));
        }

        if ($on) {
            $this->components->info('Nothing was changed. This app is still multi-tenant.');
            $this->components->bulletList([
                'On every server: set SUNRICE_MULTI_TENANT=false, run "php artisan config:cache", restart the queue workers.',
                'Then run "php artisan saas:off" again: it tells the app what is in use again.',
            ]);
        } elseif ($this->option('dry-run')) {
            $this->components->info('A dry run: the app was told nothing.');
        } else {
            Reconcile::announce();
            $this->components->info('This app is single tenant. It was told what is in use again.');
        }

        return self::SUCCESS;
    }
}
