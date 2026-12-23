<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http;

use Closure;
use Illuminate\Http\Request;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Readiness;
use Symfony\Component\HttpFoundation\Response;

/**
 * For every page and endpoint of customers, before anything else: 503 while
 * multi-tenant is on and saas:on has yet to run, and in single tenant, where
 * there are no customers, 404.
 *
 * @api
 */
final class EnsureReady
{
    /** @param  Closure(Request): Response  $next */
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(Saas::multiTenant(), 404);
        if (Readiness::isReady()) {
            return $next($request);
        }

        $message = __('We are still setting this up. Please come back later.');

        return $request->expectsJson()
            ? response()->json(['message' => $message], 503, ['Retry-After' => '300'])
            : response()->view('saas::not-ready', ['message' => $message], 503, ['Retry-After' => '300']);
    }
}
