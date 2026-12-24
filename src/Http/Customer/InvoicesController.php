<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as Page;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Users\Impersonation;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransException;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\ProofFiles;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Plans\Subscription;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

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

    /** What there is to pay and how, or what came of it. */
    public function show(Request $request, Impersonation $impersonation, int $invoice): Response
    {
        $invoice = $this->own($request, $invoice);
        Transfers::offer($invoice);
        $last = Transfers::last($invoice);

        return Inertia::render('Saas/MyInvoices/Show', [
            'invoice' => [...Paper::row($invoice), 'start' => $invoice->period_start === null ? null : Calendar::day($invoice->period_start), 'end' => $invoice->period_end === null ? null : Calendar::day($invoice->period_end), 'renews' => $invoice->renews, 'credit' => $invoice->credit],
            'shorter' => $invoice->status === InvoiceStatus::Open ? Subscription::of($invoice->user_id)?->owes($invoice->interval) ?? 0 : 0,
            'list' => dirname($request->url()),
            'payment' => $last === null ? null : [
                'status' => $last->status->value, 'account' => $last->details['account'] ?? null, 'message' => $last->details['message'] ?? '',
                'day' => Calendar::day($last->updated_at ?? now()), 'hasProof' => $last->proof_path !== null,
            ],
            // What came of each: only the last one can wait for something.
            'history' => array_values(Payment::query()->where('invoice_id', $invoice->id)->where('status', '!=', PaymentStatus::Pending)
                // Nor the ways that they didn't take.
                ->where(fn (Builder $came) => $came->where('status', '!=', PaymentStatus::Failed)->orWhereNotNull('reviewed_at'))->latest('id')->get()->map(Paper::payment(...))->all()),
            'takesProof' => Transfers::takesProof($invoice, $last),
            'midtrans' => Midtrans::state($invoice),
            'maxKilobytes' => ProofFiles::kilobytes(),
            'ask' => $invoice->seller['email'],
            'impersonating' => $impersonation->active(),
        ]);
    }

    /** Their proof that they paid it. Nothing in the request says how much, or of which plan. */
    public function send(Request $request, Impersonation $impersonation, int $invoice): RedirectResponse
    {
        $invoice = $this->own($request, $invoice);
        $impersonation->active() && throw ValidationException::withMessages(['proof' => __('You are using the panel as someone else, so you can only look.')]);
        Transfers::submit($invoice, $request->file('proof'));

        return back()->with('success', __('We have your proof. You get a mail when we have looked at it.'));
    }

    /** On to the page of Midtrans. */
    public function pay(Request $request, Impersonation $impersonation, int $invoice): SymfonyResponse
    {
        $invoice = $this->own($request, $invoice);
        $refuse = fn (string $why) => throw ValidationException::withMessages(['midtrans' => $why]);
        $impersonation->active() && $refuse(__('You are using the panel as someone else, so you can only look.'));
        try {
            return Inertia::location(Midtrans::open($invoice, $request->url()));
        } catch (MidtransException $e) {
            report($e);
            $refuse(Transfers::takesProof($invoice, Transfers::last($invoice)) ? __('We can\'t reach Midtrans now, and you have paid nothing. Try again in a few minutes, or pay by bank transfer.') : __('We can\'t reach Midtrans now, and you have paid nothing. Try again in a few minutes.'));
        }
    }

    /** They come back from there. What the address says about it counts for nothing: Midtrans is asked. */
    public function back(Request $request, Impersonation $impersonation, int $invoice): RedirectResponse
    {
        $invoice = $this->own($request, $invoice);
        $last = Payment::query()->where('invoice_id', $invoice->id)->where('method', Midtrans::METHOD)->latest('id')->first();
        if ($last?->status === PaymentStatus::Pending && ! $impersonation->active()) {
            RateLimiter::attempt("saas-midtrans-back:{$invoice->user_id}", 30, fn () => rescue(fn () => Midtrans::check($last)), 3600);
        }
        $to = redirect()->to(dirname($request->url()));

        return $last?->refresh()->status === PaymentStatus::Paid ? $to->with('success', __('We have your payment. Thank you.')) : $to;
    }

    public function proof(Request $request, int $invoice): StreamedResponse
    {
        $last = Transfers::last($this->own($request, $invoice));
        abort_if($last === null, 404);

        return ProofFiles::send($last);
    }

    public function print(Request $request, int $invoice): Page
    {
        return Paper::of($this->own($request, $invoice));
    }

    private function own(Request $request, int $invoice): Invoice
    {
        abort_unless(OwnInvoices::isOpen($request->user()), 404);

        return OwnInvoices::of($request->user())->findOrFail($invoice);
    }
}
