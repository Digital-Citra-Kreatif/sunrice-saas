<?php

declare(strict_types=1);

namespace Sunrice\Saas\Console;

use Illuminate\Console\Command;
use Illuminate\Support\Str;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Billing\MidtransException;
use Sunrice\Saas\Readiness;

/**
 * Scheduled every five minutes when there is a key, in single tenant too: it
 * asks Midtrans about payments that it told us nothing about.
 *
 * @internal
 */
final class MidtransCommand extends Command
{
    protected $signature = 'saas:midtrans
        {--keys : Only say whether the keys work, without showing them}';

    protected $description = 'Ask Midtrans about payments under way, or whether the keys work';

    public function handle(): int
    {
        if (! MidtransApi::hasKey()) {
            $this->components->info('There is no server key of Midtrans, so there is nothing to do.');

            return $this->option('keys') ? self::FAILURE : self::SUCCESS;
        }
        $problem = MidtransApi::problem() ?? (Readiness::hasMidtrans() ? null : 'Run "php artisan migrate" first.');
        if ($problem !== null) {
            $this->components->error($problem);

            return self::FAILURE;
        }

        return $this->option('keys') ? $this->keys() : $this->follow();
    }

    private function follow(): int
    {
        [$asked, $failed] = Midtrans::follow();
        $this->components->info("Asked Midtrans about {$asked} ".($asked === 1 ? 'payment.' : 'payments.'));
        $failed === 0 || $this->components->error("It failed for {$failed}. That is tried again, and the error log says why.");

        return $failed === 0 ? self::SUCCESS : self::FAILURE;
    }

    /** Asks about a payment that nobody made: who may ask hears that it isn't there. */
    private function keys(): int
    {
        $this->components->twoColumnDetail('Mode', MidtransApi::isSandbox() ? 'Sandbox: nobody pays real money' : 'Production');
        $this->components->twoColumnDetail('Key for the signature of messages', MidtransApi::hasSignatureKey() ? 'Its own' : 'None, so the server key is used');
        $this->components->twoColumnDetail('Our payments begin with', Midtrans::prefix().'-');
        $this->components->twoColumnDetail('Messages come to', Midtrans::address());
        try {
            MidtransApi::status(Midtrans::prefix().'-test-'.Str::lower((string) Str::ulid()));
        } catch (MidtransException $e) {
            $this->components->error($e->getMessage().match ($e->getCode()) {
                401 => ' It does not know the server key. Is it of this mode, and still in use?',
                403 => ' The server key may not ask for the status of a payment. Give it that permission in Midtrans.',
                default => '',
            });

            return self::FAILURE;
        }
        $this->components->info('The server key works: Midtrans answers it. Whether it may make a payment, and the key for the signature, show with the first payment.');

        return self::SUCCESS;
    }
}
