<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http;

use Closure;
use Illuminate\Http\Request;
use Sunrice\Saas\Readiness;

/**
 * For the pages of staff: they aren't there while their tables are missing.
 * The rest of the panel is.
 *
 * @internal
 */
final class EnsureTables
{
    public function handle(Request $request, Closure $next): mixed
    {
        abort_if(Readiness::missing() !== [], 404);

        return $next($request);
    }
}
