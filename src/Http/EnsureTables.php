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
    /** @param  string|null  $and  "invoices", for the pages that are about them */
    public function handle(Request $request, Closure $next, ?string $and = null): mixed
    {
        abort_if(Readiness::missing() !== [] || ($and === 'invoices' && ! Readiness::hasInvoices()), 404);

        return $next($request);
    }
}
