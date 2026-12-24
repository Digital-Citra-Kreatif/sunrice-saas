<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Http\Request;
use Illuminate\Http\Response as Page;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Http\Listing;

/**
 * The invoices of who is signed in. One of somebody else isn't there, whoever asks.
 *
 * @internal
 */
final class InvoicesController
{
    public function index(Request $request): Response
    {
        abort_unless(OwnInvoices::isOpen($request->user()), 404);

        return Inertia::render('Saas/MyInvoices/Index', [
            'url' => $request->url(),
            'invoices' => Listing::of(OwnInvoices::of($request->user())->orderByDesc('id'), fn (Collection $page): array => $page->map(fn (Invoice $invoice): array => Paper::row($invoice))->values()->all()),
        ]);
    }

    public function print(Request $request, int $invoice): Page
    {
        abort_unless(OwnInvoices::isOpen($request->user()), 404);

        return Paper::of(OwnInvoices::of($request->user())->findOrFail($invoice));
    }
}
