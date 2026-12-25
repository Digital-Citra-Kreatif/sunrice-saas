<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\Customer\Reach;
use Sunrice\Saas\Customer\Things;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * The first page: what to do next for who is new, and else what there is.
 * An app replaces it with `$panel->dashboard(...)`.
 *
 * @internal
 */
final class HomeController
{
    /** How many workspaces it shows: the others are on their own page. */
    private const SHOWN = 5;

    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $workspaces = WorkspacesController::rows($user, Workspace::query()->accessibleTo($user)->orderBy('name')->orderBy('id')->limit(self::SHOWN)->get());

        return Inertia::render('Saas/Home', [
            'name' => Words::person($user)['name'],
            'workspaces' => $workspaces,
            'more' => max(0, Workspace::query()->accessibleTo($user)->count() - self::SHOWN),
            'things' => Things::of($user),
            // About the person who looks, and no owner of a workspace they are in.
            'ending' => OwnPlan::ending($user),
            'invoice' => OwnInvoices::due($user),
            'waiting' => Scope::isWhole() && self::waiting($user),
            'creating' => WorkspacesController::creating($user),
        ]);
    }

    /** Whether something they own isn't in use. Of what others own, only its owner can do something about it. */
    private static function waiting(?Authenticatable $user): bool
    {
        $owned = array_filter(Reach::of($user), fn (Reach $reach): bool => $reach->role === Role::Owner);

        return array_any($owned, fn (Reach $reach): bool => ! $reach->active)
            || array_any(Saas::entities(), fn (Entity $entity): bool => $entity->existing(array_keys($owned))->whereNotNull('inactive_reason')->exists());
    }
}
