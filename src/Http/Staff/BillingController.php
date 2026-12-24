<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\InvoiceNumber;
use Sunrice\Saas\Http\EnsureTables;
use Sunrice\Saas\Staff\BillingForm;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Staff\StaffPermission;

/**
 * Settings → Billing.
 *
 * @internal
 */
final class BillingController implements HasMiddleware
{
    /** As in PlanRulesController. */
    public static function middleware(): array
    {
        return [EnsureTables::class.':invoices'];
    }

    public function edit(Request $request, Panel $panel): Response
    {
        $staff = $request->user();
        StaffPermission::Billing->require($staff);

        return Inertia::render('Saas/Billing', [
            ...BillingForm::props(),
            'settingsNav' => $staff instanceof Authorizable ? $panel->settingsNavigation($staff) : [],
        ]);
    }

    public function update(Request $request, StaffChanges $changes): RedirectResponse
    {
        $changes->billing($request->user(), $request->all());

        return back()->with('success', __('Saved.'));
    }

    /** What the next invoice would be called, or why this format can't be. */
    public function number(Request $request): JsonResponse
    {
        StaffPermission::Billing->require($request->user());
        try {
            return response()->json(['next' => InvoiceNumber::next(BillingForm::number($request->all()))]);
        } catch (ValidationException $e) {
            return response()->json(['problem' => $e->getMessage()]);
        }
    }
}
