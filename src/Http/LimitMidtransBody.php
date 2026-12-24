<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http;

use Closure;
use Illuminate\Http\Request;

/**
 * A message of Midtrans is small, and anybody can send something to its
 * address. Before all other middleware, since those walk through the whole
 * body. A limit for each sender could shut out Midtrans itself.
 *
 * @internal
 */
final class LimitMidtransBody
{
    /** In bytes. */
    public const MOST = 65_536;

    public function handle(Request $request, Closure $next): mixed
    {
        $isTooLarge = $request->is('saas/midtrans') && ((int) $request->server('CONTENT_LENGTH') > self::MOST || strlen($request->getContent()) > self::MOST);

        return $isTooLarge ? response()->noContent(413) : $next($request);
    }
}
