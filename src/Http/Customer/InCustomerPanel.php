<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Closure;
use Illuminate\Http\Request;
use Sunrice\Admin\Panel;
use Sunrice\Saas\CustomerPanelProvider;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Notes that this is a customer's request, until it is answered. While it is,
 * whatever writes an entity answers to the person who is signed in
 * (Limits\Places), and a page may keep what it knows of them (Customer\Reach).
 *
 * Not so in a job, also one that runs at once: Sunrice Admin gives it the
 * default panel.
 *
 * @internal
 */
final class InCustomerPanel
{
    private const NOW = 'sunrice.saas.customer';

    private const KEPT = 'sunrice.saas.kept';

    /** @param  Closure(Request): Response  $next */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->isMethodSafe()) {
            $request->attributes->set(self::KEPT, []);
        }
        $response = null;
        try {
            $response = self::during(fn (): Response => $next($request));
            // Sunrice Admin keeps a 403 in the log with its address, and this one can have the token of an invitation, also where no route is.
            if ($response->getStatusCode() === 403 && $request->is('*/invitations/*')) {
                $response->setStatusCode(404);
            }

            return $response;
        } finally {
            if (! $response instanceof StreamedResponse) { // An export is still to be written.
                $request->attributes->remove(self::KEPT);
            }
        }
    }

    /**
     * Also for a tool: the MCP endpoint of the panel has a token, and not the
     * middleware of its pages.
     *
     * @template T
     *
     * @param  Closure(): T  $do
     * @return T
     */
    public static function during(Closure $do): mixed
    {
        $attributes = request()->attributes;
        $attributes->set(self::NOW, true);
        try {
            return $do();
        } finally {
            $attributes->remove(self::NOW);
        }
    }

    public static function now(): bool
    {
        return request()->attributes->get(self::NOW) === true && app(Panel::class)->getId() === CustomerPanelProvider::ID;
    }

    /**
     * Asks once for a page that only reads, and every time otherwise.
     *
     * @template T
     *
     * @param  Closure(): T  $ask
     * @return T
     */
    public static function once(string $key, Closure $ask): mixed
    {
        $attributes = request()->attributes;
        $kept = $attributes->get(self::KEPT);
        if (! is_array($kept) || app(Panel::class)->getId() !== CustomerPanelProvider::ID) {
            return $ask();
        }
        if (! array_key_exists($key, $kept)) {
            $attributes->set(self::KEPT, [...$kept, $key => $ask()]);
        }

        /** @var array<string, T> $kept */
        $kept = $attributes->get(self::KEPT);

        return $kept[$key];
    }
}
