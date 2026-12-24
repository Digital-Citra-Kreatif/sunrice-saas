<?php

declare(strict_types=1);

namespace Sunrice\Saas\Console;

use Illuminate\Console\Command;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Tick;
use Sunrice\Saas\Readiness;

/**
 * Scheduled every five minutes in multi-tenant. It can be run by hand too.
 *
 * @internal
 */
final class TickCommand extends Command
{
    protected $signature = 'saas:tick';

    protected $description = 'End the periods, grace, trials and limits of customers that are over';

    public function handle(Tick $tick): int
    {
        if (! Saas::multiTenant()) {
            $this->components->info('This app is single tenant: there is nothing to do.');

            return self::SUCCESS;
        }
        if (Readiness::missing() !== []) {
            $this->components->error('Run "php artisan migrate" first.');

            return self::FAILURE;
        }

        [$done, $failed] = $tick->run();
        $this->components->info("Something was over for {$done} ".($done === 1 ? 'person.' : 'people.'));
        if ($failed > 0) {
            $this->components->error("It failed for {$failed}, who keep what they have until it works. The error log says why.");
        }

        return $failed === 0 ? self::SUCCESS : self::FAILURE;
    }
}
