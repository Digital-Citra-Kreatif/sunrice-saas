<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Response as Page;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Staff\StaffPermission;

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
        $people = Customers::search(app(Panel::class)->getUserModel()::query(), $search);

        $invoices = Invoice::query()
            ->when($search !== '', fn (Builder $found) => $found->where(fn (Builder $any) => Customers::search($any, $search, ['number'])->orWhereIn('user_id', $people->select($people->getModel()->getKeyName()))))
            ->when($status !== null, fn (Builder $found) => $found->where('status', $status))
            ->orderByDesc('id');

        return Inertia::render('Saas/Invoices/Index', [
            'query' => ['search' => $search, 'status' => $status],
            'invoices' => Listing::of($invoices, fn (Collection $page): array => $page->map(fn (Invoice $invoice): array => [
                ...Paper::row($invoice), 'customer' => ['id' => $invoice->user_id, 'name' => $invoice->customer['name']],
            ])->values()->all()),
            'may' => ['customers' => StaffPermission::ViewCustomers->isFor($staff)],
        ]);
    }

    public function print(Request $request, int $invoice): Page
    {
        StaffPermission::ViewInvoices->require($request->user());

        return Paper::of(Invoice::query()->findOrFail($invoice));
    }
}
