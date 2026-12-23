<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use SensitiveParameter;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Workspaces;
use Symfony\Component\HttpFoundation\Response;

/**
 * Where the link in the mail leads. It names the workspace only to the
 * account with that address, which is verified by then (EnsureVerified).
 *
 * @internal
 */
final class InvitationController
{
    public function show(Request $request, #[SensitiveParameter] string $token): Response
    {
        $invitation = Workspaces::invitation($token)->with(['workspace', 'inviter'])->first();
        [$status, $props] = match (true) {
            $invitation === null => [404, ['title' => __('This invitation does not work any more'), 'text' => __('It was used, withdrawn or replaced, or it is too old. Ask for a new one.')]],
            $invitation->email !== Str::lower(Words::person($request->user())['email']) => [403, ['title' => __('This invitation is for another address.'), 'text' => __('Sign out, and sign in with the email address that got the invitation.')]],
            default => [200, ['title' => __('You are invited to :workspace', ['workspace' => $invitation->workspace->name ?? '']), 'text' => null, 'invitation' => [
                'by' => Words::person($invitation->inviter)['name'], 'role' => $invitation->role->value, 'accept' => $request->url(),
            ]]],
        };

        return tap(Inertia::render('Saas/Invitation', $props)->toResponse($request), fn (Response $response) => $response->setStatusCode($status));
    }

    public function accept(Request $request, Workspaces $workspaces, #[SensitiveParameter] string $token): RedirectResponse
    {
        $workspace = $workspaces->accept($request->user(), $token);

        return to_route('sunrice.customer.workspaces.show', $workspace->id)->with('success', __('Welcome! You are in.'));
    }
}
