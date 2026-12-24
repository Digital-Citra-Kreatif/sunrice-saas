<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Http\EnsureTables;
use Sunrice\Saas\Staff\PlanRules;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Staff\StaffPermission;

/**
 * Settings → Plan rules.
 *
 * @internal
 */
final class PlanRulesController implements HasMiddleware
{
    /** Admin makes the routes of a settings page itself, outside the group in SaasPlugin. */
    public static function middleware(): array
    {
        return [EnsureTables::class];
    }

    public function edit(Request $request, Panel $panel): Response
    {
        $staff = $request->user();
        StaffPermission::PlanRules->require($staff);

        return Inertia::render('Saas/PlanRules', [
            ...PlanRules::props(),
            'settingsNav' => $staff instanceof Authorizable ? $panel->settingsNavigation($staff) : [],
        ]);
    }

    public function update(Request $request, StaffChanges $changes): RedirectResponse
    {
        $changes->planRules($request->user(), $request->all());

        return back()->with('success', __('Saved.'));
    }
}
