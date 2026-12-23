<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Http\EnsureTables;
use Sunrice\Saas\Staff\AccessForm;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Staff\StaffPermission;

/**
 * Settings → Access.
 *
 * @internal
 */
final class AccessController implements HasMiddleware
{
    /** Admin makes the routes of a settings page itself, outside the group in SaasPlugin. */
    public static function middleware(): array
    {
        return [new Middleware(EnsureTables::class, only: ['edit', 'update'])];
    }

    public function edit(Request $request, Panel $panel): Response
    {
        $staff = $request->user();
        StaffPermission::Access->require($staff);

        return Inertia::render('Saas/Access', [
            ...AccessForm::props(),
            'settingsNav' => $staff instanceof Authorizable ? $panel->settingsNavigation($staff) : [],
        ]);
    }

    public function update(Request $request, StaffChanges $changes): RedirectResponse
    {
        $changes->access($request->user(), $request->all());

        return back()->with('success', __('Saved. New limits are being applied to everyone, which can take a few minutes.'));
    }

    public function impact(Request $request, StaffChanges $changes): JsonResponse
    {
        return response()->json($changes->accessImpact($request->user(), $request->all()));
    }
}
