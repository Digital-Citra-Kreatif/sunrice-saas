<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\CustomerPanelProvider;

/**
 * The plan of who is signed in. With plans off it isn't there.
 *
 * @internal
 */
final class PlanController
{
    public function show(Request $request, OwnPlan $own): Response
    {
        abort_unless(OwnPlan::isOpen(), 404);

        return Inertia::render('Saas/Plan', ['url' => $request->url(), ...$own->page($request->user())]);
    }

    /** @param  value-of<OwnPlan::ACTIONS>  $what */
    public function change(Request $request, OwnPlan $own, string $what): RedirectResponse
    {
        abort_unless(OwnPlan::isOpen(), 404);
        $invoice = $own->change($request->user(), $what, $request->all());
        if ($invoice !== null) {
            return redirect()->to(route('sunrice.'.CustomerPanelProvider::ID.'.invoices.show', ['invoice' => $invoice->id], absolute: false));
        }

        return back()->with('success', match ($what) {
            'trial' => __('Your trial has started.'),
            'start' => __('Saved. This is your plan now.'),
            'next' => __('Saved. It starts when this period ends.'),
            'cancel' => __('Your plan is cancelled. You keep it until the end.'),
            default => __('Saved. Your plan stays as it was.'),
        });
    }

    public function details(Request $request, OwnPlan $own): RedirectResponse
    {
        abort_unless(OwnPlan::isOpen(), 404);
        $own->saveDetails($request->user(), $request->all());

        return back()->with('success', __('Saved. Your next invoices are made out to this.'));
    }

    /** @param  value-of<OwnPlan::ACTIONS>  $what */
    public function impact(Request $request, OwnPlan $own, string $what): JsonResponse
    {
        abort_unless(OwnPlan::isOpen(), 404);

        return response()->json($own->impact($request->user(), $what, $request->all()));
    }
}
