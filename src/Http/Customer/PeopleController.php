<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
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
    /** Invitations one person can send in an hour, and to one address in a day. */
    private const PER_HOUR = 20;

    private const TO_ONE_ADDRESS = 3;

    public function __construct(private readonly Workspaces $workspaces) {}

    public function invite(Request $request, int $workspace): RedirectResponse
    {
        $found = $this->find($request, $workspace);
        $input = $request->validate(['email' => ['required', 'string', 'email', 'max:255'], 'role' => ['required', Rule::enum(Role::class)->except(Role::Owner)]]);
        $email = is_string($input['email']) ? $input['email'] : '';
        $this->slowDown(Access::id($request->user()), $email);

        // The same words whether or not the address has an account.
        $this->workspaces->invite($request->user(), $found, $email, $request->enum('role', Role::class) ?? Role::Member);

        return back()->with('success', __('The invitation is sent.'));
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

        return back()->with('success', __('Removed.'));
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
        $this->workspaces->offer($request->user(), $found, $request->integer('member'));

        return back()->with('success', __('The offer is sent. Nothing changes until it is accepted.'));
    }

    public function withdraw(Request $request, int $workspace): RedirectResponse
    {
        $this->workspaces->withdrawOffer($request->user(), $this->find($request, $workspace));

        return back()->with('success', __('The offer is withdrawn.'));
    }

    public function takeOver(Request $request, int $workspace): RedirectResponse
    {
        $this->workspaces->takeOver($request->user(), $this->find($request, $workspace));

        return back()->with('success', __('The workspace is yours now.'));
    }

    private function find(Request $request, int $workspace): Workspace
    {
        return Workspace::query()->accessibleTo($request->user())->findOrFail($workspace);
    }

    /** Our mail is not for bothering people with. */
    private function slowDown(mixed $person, string $email): void
    {
        $person = is_scalar($person) ? (string) $person : '';
        $limits = ["saas-invite:{$person}" => [self::PER_HOUR, 3600], "saas-invite:{$person}:".hash('sha256', Str::lower(trim($email))) => [self::TO_ONE_ADDRESS, 86400]];
        foreach ($limits as $key => [$most, $seconds]) {
            if (RateLimiter::hit($key, $seconds) > $most) { // Counted first, so requests at once don't all pass.
                throw ValidationException::withMessages(['email' => __('You sent many invitations. Please try again later.')]);
            }
        }
    }
}
