<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\ProofFiles;
use Sunrice\Saas\Billing\Refund;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Staff\StaffPermission;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Access;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * What customers paid, or say they paid. First what somebody has to look at.
 *
 * @internal
 */
final class PaymentsController
{
    public function index(Request $request): Response
    {
        $staff = $request->user();
        StaffPermission::ViewPayments->require($staff);
        /** @var array{search?: string|null, status?: string|null} $query */
        $query = $request->validate(['search' => ['nullable', 'string', 'max:200'], 'status' => ['nullable', 'in:pending,review,paid,failed,refunded,back']]);
        $search = trim($query['search'] ?? '');
        $status = $query['status'] ?? null;

        $found = Payment::query()->with('invoice')
            ->when($search !== '', fn (Builder $found) => $found->whereIn('invoice_id', Customers::searchInvoices(Invoice::query(), $search)->select('id')));
        // The tabs overlap. A partial refund still belongs under Paid.
        $totals = (clone $found)->toBase()->selectRaw('status, count(*) as payments')->groupBy('status')->pluck('payments', 'status');
        $activity = (clone $found)->happened();
        $refunded = (clone $found)->where('refunded_amount', '>', 0);
        $back = (clone $found)->unrecorded();
        $counts = [
            'all' => $activity->count(), 'refunded' => $refunded->count(), 'back' => $back->count(),
            'review' => $totals['review'] ?? 0, 'pending' => $totals['pending'] ?? 0,
            'paid' => $totals['paid'] ?? 0, 'failed' => $totals['failed'] ?? 0,
        ];

        // Oldest first in the queue, newest first for everything else.
        $waits = (clone $found)->where('status', PaymentStatus::Review)->orderBy('updated_at')->orderBy('id');
        $others = match ($status) {
            null => $activity->where('status', '!=', PaymentStatus::Review),
            'refunded' => $refunded,
            'back' => $back,
            default => $found->where('status', $status),
        };

        return Inertia::render('Saas/Payments/Index', [
            'query' => ['search' => $search, 'status' => $status],
            'counts' => $counts,
            'payments' => Listing::of($status === 'review' ? $waits : $others->orderByDesc('id'), function (Collection $page): array {
                $customers = Words::customers($page->map(fn (Payment $payment): Invoice => $payment->invoice)->toBase());

                return $page->map(fn (Payment $payment): array => [...self::row($payment), 'customer' => $customers[$payment->invoice_id]])->values()->all();
            }, first: $status === null ? $waits : null),
        ]);
    }

    public function show(Request $request, int $payment): Response
    {
        $staff = $request->user();
        StaffPermission::ViewPayments->require($staff);
        $payment = Payment::query()->with('invoice')->findOrFail($payment);
        $invoice = $payment->invoice;
        $person = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->findOrFail($invoice->user_id);
        $plan = Subscription::of($invoice->user_id);
        $has = $plan !== null && $plan->status !== SubscriptionStatus::Ended;

        return Inertia::render('Saas/Payments/Show', [
            'payment' => [
                ...self::row($payment), 'customer' => $invoice->customer['name'], 'left' => Refund::left($payment), 'has' => Refund::has($payment), 'account' => $payment->details['account'] ?? null, 'message' => $payment->details['message'] ?? '',
                // Never where its page is: that is for who pays.
                'midtrans' => $payment->method !== Midtrans::METHOD ? null : [
                    'order' => Midtrans::order($payment), 'came' => Midtrans::came($payment), 'wentBack' => Midtrans::wentBack($payment),
                    'back' => Midtrans::back($payment), 'unrecorded' => Midtrans::isUnrecorded($payment), 'stuck' => Midtrans::isStuck($payment), 'ownMode' => Midtrans::isOwnMode($payment), 'replaces' => Midtrans::replaced($payment) !== null,
                    ...array_intersect_key($payment->details['midtrans'] ?? [], ['sandbox' => 1, 'status' => 1, 'type' => 1, 'transaction' => 1, 'amount' => 1, 'currency' => 1]),
                ],
                'proof' => match (true) {
                    $payment->proof_path === null => null,
                    ProofFiles::isPicture($payment) => 'picture',
                    default => 'pdf',
                },
            ],
            'invoice' => [...Paper::row($invoice), 'end' => $invoice->period_end === null ? null : Calendar::day($invoice->period_end), 'renews' => $invoice->renews],
            'shorter' => $payment->status === PaymentStatus::Review ? $plan?->owes($invoice->interval) ?? 0 : 0,
            'customer' => ['id' => $invoice->user_id, ...Words::person($person)],
            'labels' => array_combine(Allowance::keys(), array_map(Words::key(...), Allowance::keys())),
            'amounts' => array_keys(Saas::amounts()),
            // It is replaced when this is approved, so staff have to know of it.
            'has' => ! $has ? null : ['name' => Product::query()->find($plan->product_id)?->name, 'status' => $plan->status->value, 'held' => $plan->isHeldByProof(), 'end' => $plan->end() === null ? null : Calendar::day($plan->end())],
            'may' => ['review' => StaffPermission::ReviewPayments->isFor($staff), 'refund' => StaffPermission::Refund->isFor($staff) && Access::id($staff) !== $invoice->user_id, 'invoices' => StaffPermission::ViewInvoices->isFor($staff), 'customers' => StaffPermission::ViewCustomers->isFor($staff)],
        ]);
    }

    public function proof(Request $request, int $payment): StreamedResponse
    {
        StaffPermission::ViewPayments->require($request->user());

        return ProofFiles::send(Payment::query()->findOrFail($payment));
    }

    public function approve(Request $request, StaffChanges $changes, int $payment): RedirectResponse
    {
        StaffPermission::ReviewPayments->require($request->user());
        $changes->payment($request->user(), Payment::query()->findOrFail($payment), true, $request->all());

        return back()->with('success', __('Approved. The customer has what they paid for.'));
    }

    public function reject(Request $request, StaffChanges $changes, int $payment): RedirectResponse
    {
        StaffPermission::ReviewPayments->require($request->user());
        $changes->payment($request->user(), Payment::query()->findOrFail($payment), false, $request->all());

        return back()->with('success', __('Rejected. The customer gets a mail with your note.'));
    }

    public function refund(Request $request, StaffChanges $changes, int $payment): RedirectResponse
    {
        StaffPermission::Refund->require($request->user());
        $changes->refund($request->user(), Payment::query()->findOrFail($payment), $request->all());

        return back()->with('success', __('Saved. The customer gets a mail.'));
    }

    public function refundImpact(Request $request, StaffChanges $changes, int $payment): JsonResponse
    {
        StaffPermission::Refund->require($request->user());

        return response()->json($changes->refundImpact($request->user(), Payment::query()->findOrFail($payment), $request->all()));
    }

    /** @return array{id: int, method: string, invoice: string, plan: string, interval: string, amount: int, currency: string, status: string, refunded: int, day: string} */
    private static function row(Payment $payment): array
    {
        return [
            'id' => $payment->id, 'method' => $payment->method, 'invoice' => $payment->invoice->number, 'plan' => $payment->invoice->product['name'], 'interval' => $payment->invoice->interval->value,
            'amount' => $payment->amount, 'currency' => $payment->currency, 'status' => $payment->status->value, 'refunded' => $payment->refunded_amount, 'day' => Calendar::day($payment->updated_at ?? now()),
        ];
    }
}
