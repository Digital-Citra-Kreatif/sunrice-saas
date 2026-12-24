<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as Page;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Staff\StaffPermission;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Access;

/**
 * Every invoice, for staff who may see them.
 *
 * @internal
 */
final class InvoicesController
{
    public function index(Request $request): Response
    {
        $staff = $request->user();
        StaffPermission::ViewInvoices->require($staff);
        /** @var array{search?: string|null, status?: string|null} $query */
        $query = $request->validate(['search' => ['nullable', 'string', 'max:200'], 'status' => ['nullable', 'in:open,paid,void']]);
        $search = trim($query['search'] ?? '');
        $status = $query['status'] ?? null;

        $invoices = Invoice::query()
            ->when($search !== '', fn (Builder $found) => Customers::searchInvoices($found, $search))
            ->when($status !== null, fn (Builder $found) => $found->where('status', $status))
            ->orderByDesc('id');

        return Inertia::render('Saas/Invoices/Index', [
            'query' => ['search' => $search, 'status' => $status],
            'invoices' => Listing::of($invoices, function (Collection $page): array {
                $customers = Words::customers($page);

                return $page->map(fn (Invoice $invoice): array => [...Paper::row($invoice), 'customer' => $customers[$invoice->id]])->values()->all();
            }),
            'may' => ['customers' => StaffPermission::ViewCustomers->isFor($staff)],
        ]);
    }

    /** One of them: what came of it, and what staff can do. */
    public function show(Request $request, int $invoice): Response
    {
        $staff = $request->user();
        StaffPermission::ViewInvoices->require($staff);
        $invoice = Invoice::query()->findOrFail($invoice);
        // Of a way that they didn't take only what Midtrans knows of it: it can be found there.
        $payments = Payment::query()->where('invoice_id', $invoice->id)->where(fn (Builder $says) => $says->happened()->orWhereNotNull('details->midtrans->transaction'))->latest('id')->get();
        $day = fn (?CarbonImmutable $moment): ?string => $moment === null ? null : Calendar::day($moment);

        return Inertia::render('Saas/Invoices/Show', [
            'invoice' => [
                ...Paper::row($invoice), 'start' => $day($invoice->period_start), 'end' => $day($invoice->period_end), 'renews' => $invoice->renews, 'credit' => $invoice->credit, 'credited' => $invoice->credited,
                'paid' => $day($invoice->paid_at), 'voided' => $day($invoice->voided_at),
            ],
            'customer' => Words::customers(collect([$invoice]))[$invoice->id],
            'payments' => array_values($payments->map(Paper::payment(...))->all()),
            'may' => [
                'customers' => StaffPermission::ViewCustomers->isFor($staff), 'payments' => StaffPermission::ViewPayments->isFor($staff),
                'void' => StaffPermission::VoidInvoices->isFor($staff) && $invoice->status === InvoiceStatus::Open && $payments->doesntContain('status', PaymentStatus::Review) && Access::id($staff) !== $invoice->user_id,
            ],
        ]);
    }

    public function store(Request $request, StaffChanges $changes, int $customer): RedirectResponse
    {
        StaffPermission::CreateInvoices->require($request->user());
        $invoice = $changes->invoice($request->user(), Customers::query()->findOrFail($customer), $request->all());

        return back()->with('success', __('Invoice :number is made. The customer gets a mail.', ['number' => $invoice->number]));
    }

    public function void(Request $request, StaffChanges $changes, int $invoice): RedirectResponse
    {
        StaffPermission::VoidInvoices->require($request->user());
        $changes->voidInvoice($request->user(), Invoice::query()->findOrFail($invoice), $request->all());

        return back()->with('success', __('This invoice is no longer valid.'));
    }

    public function print(Request $request, int $invoice): Page
    {
        StaffPermission::ViewInvoices->require($request->user());

        return Paper::of(Invoice::query()->findOrFail($invoice));
    }
}
