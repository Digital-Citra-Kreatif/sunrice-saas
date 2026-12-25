<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Mail\Postage;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Support\Form;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;

/**
 * Who is in a workspace, and who owns it. Workspaces decides who may do what,
 * and finds a person only among those of this workspace.
 *
 * @internal
 */
final class PeopleController
{
    public function __construct(private readonly Workspaces $workspaces) {}

    public function invite(Request $request, int $workspace): RedirectResponse
    {
        $found = $this->find($request, $workspace);
        $input = Form::validate($request->all(), ['email' => ['required', 'string', 'email', 'max:255'], 'role' => ['required', Rule::enum(Role::class)->except(Role::Owner)]], [], ['email' => __('email address')]);
        $email = is_string($input['email']) ? $input['email'] : '';
        $this->slowDown($request, $email, 'email');

        // The same words whether or not the address has an account.
        $this->workspaces->invite($request->user(), $found, $email, $request->enum('role', Role::class) ?? Role::Member);

        return $this->workspaces->couldNotMail()
            ? $this->done(__('The invitation is made.'), __('The email with the link could not be sent. Invite them again later.'))
            : $this->done(__('The invitation is sent. If it does not arrive, invite them again tomorrow.'));
    }

    public function update(Request $request, int $workspace, int $member): RedirectResponse
    {
        $found = $this->find($request, $workspace);
        $request->validate(['role' => ['required', Rule::enum(Role::class)->except(Role::Owner)]]);
        $this->workspaces->changeRole($request->user(), $found, $member, $request->enum('role', Role::class) ?? Role::Member);

        return back()->with('success', __('Saved.'));
    }

    public function destroy(Request $request, int $workspace, int $member): RedirectResponse
    {
        $this->workspaces->remove($request->user(), $this->find($request, $workspace), $member);

        return $this->done(__('Removed.'));
    }

    public function leave(Request $request, int $workspace): RedirectResponse
    {
        $this->workspaces->leave($request->user(), $this->find($request, $workspace));

        return to_route('sunrice.customer.workspaces.index')->with('success', __('You left the workspace.'));
    }

    public function offer(Request $request, int $workspace): RedirectResponse
    {
        $found = $this->find($request, $workspace);
        $request->validate(['member' => ['required', 'integer']]);
        $member = $request->integer('member');
        $to = $found->members()->find($member)?->user;
        $to === null || $this->slowDown($request, Words::person($to)['email'], 'member');
        $this->workspaces->offer($request->user(), $found, $member);

        return $this->workspaces->couldNotMail()
            ? $this->done(__('The offer is made. Nothing changes until it is accepted.'))
            : $this->done(__('The offer is sent. Nothing changes until it is accepted.'));
    }

    public function withdraw(Request $request, int $workspace): RedirectResponse
    {
        $this->workspaces->withdrawOffer($request->user(), $this->find($request, $workspace));

        return back()->with('success', __('The offer is withdrawn.'));
    }

    public function takeOver(Request $request, int $workspace): RedirectResponse
    {
        $this->workspaces->takeOver($request->user(), $this->find($request, $workspace));

        return $this->done(__('The workspace is yours now.'));
    }

    /** It worked, and that is said also when the mail about it could not be sent: in one message, since a second one hides the first. */
    private function done(string $what, ?string $unsent = null): RedirectResponse
    {
        return $this->workspaces->couldNotMail()
            ? back()->with('error', $what.' '.($unsent ?? __('The email about it could not be sent. Tell them yourself.')))
            : back()->with('success', $what);
    }

    private function find(Request $request, int $workspace): Workspace
    {
        return Workspace::query()->accessibleTo($request->user())->findOrFail($workspace);
    }

    private function slowDown(Request $request, string $email, string $field): void
    {
        Postage::canSend(Access::id($request->user()), $email) || throw ValidationException::withMessages([$field => __('You sent many emails. Please try again later.')]);
    }
}
