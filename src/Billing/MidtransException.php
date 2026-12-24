<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use RuntimeException;

/**
 * Midtrans refused something, or didn't answer. The code is what it answered
 * with, 0 for nothing. The message never has a key in it.
 *
 * @internal
 */
final class MidtransException extends RuntimeException
{
    /** Whether the same request can work later: it isn't about what was asked. */
    public function isOutage(): bool
    {
        return $this->code === 0 || $this->code >= 500 || in_array($this->code, [401, 403, 408, 429], true);
    }
}
