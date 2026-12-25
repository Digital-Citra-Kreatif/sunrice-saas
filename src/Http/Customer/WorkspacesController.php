<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\Contents;
use Sunrice\Saas\Customer\Reach;
use Sunrice\Saas\Customer\State;
use Sunrice\Saas\Customer\Things;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Support\Form;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;

/**
 * Finds every workspace among those the person belongs to, so one of someone
 * else is as absent as one that never was. Who may do what, Workspaces and
 * Activation decide.
 *
 * @internal
 */
final class WorkspacesController
{
    public function __construct(private readonly Workspaces $workspaces) {}

    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Saas/MyWorkspaces/Index', [
            'workspaces' => Listing::of(Workspace::query()->accessibleTo($user)->orderBy('name')->orderBy('id'), fn (Collection $page): array => self::rows($user, $page)),
            'creating' => self::creating($user),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $workspace = $this->workspaces->create($request->user(), self::typed($request));

        return to_route('sunrice.customer.workspaces.show', $workspace->id)->with('success', __('Your workspace is ready.'));
    }

    public function show(Request $request, int $workspace): Response
    {
        $user = $request->user();
        $found = $this->find($request, $workspace);
        $role = $this->role($user, $found);
        $may = fn (Ability $ability): bool => $ability->isFor($role, $found->isActive());
        $contacts = $may(Ability::SeeContacts);
        $person = fn (?Model $who, Role $role): array => [
            'name' => self::name($who, $contacts), 'email' => $contacts ? Words::person($who)['email'] : null, 'role' => $role->value, 'you' => $who?->getKey() === Access::id($user),
        ];
        $members = $found->members()->whereNotNull('user_id')->with(['user', 'inviter'])->getQuery()->orderBy('id');
        $settings = app(AccessSettings::class);
        $invited = $contacts ? $found->members()->open()->get() : new Collection;
        $offer = $found->members()->offered()->first();
        $mine = $offer !== null && $offer->user_id === Access::id($user);

        return Inertia::render('Saas/MyWorkspaces/Show', [
            'workspace' => ['id' => $found->id, 'name' => $found->name, ...State::of($found->inactive_reason, $role)],
            'role' => $role->value,
            'owner' => $person($found->owner, Role::Owner),
            'people' => Listing::of($members, fn (Collection $page): array => $page->map(fn (Member $member): array => [
                'id' => $member->id, ...$person($member->user, $member->role),
                'promote' => $member->role === Role::Member && $may(Ability::GiveAdmin),
                'demote' => $member->role === Role::Admin && $may(Ability::RemoveAdmin),
                'remove' => $may($member->role === Role::Member ? Ability::RemoveMember : Ability::RemoveAdmin),
                'by' => $contacts && $member->inviter !== null ? Words::person($member->inviter)['name'] : null,
                'offered' => $may(Ability::Transfer) && $offer?->id === $member->id,
                'invited' => $invited->where('invited_by', $member->user_id)->pluck('email')->all(),
            ])->all(), 'people'),
            'invitations' => ! $contacts ? null : Listing::of($found->members()->whereNull('user_id')->with('inviter')->getQuery()->orderByDesc('id'), fn (Collection $page): array => $page->map(fn (Member $member): array => [
                'id' => $member->id, 'email' => $member->email, 'role' => $member->role->value, 'by' => Words::person($member->inviter)['name'],
                'until' => Calendar::day($until = $member->created_at?->addDays(Workspaces::INVITATION_DAYS) ?? now()), 'expired' => $until->isPast() || $member->inviter === null,
                'remove' => $may($member->role === Role::Member ? Ability::RemoveMember : Ability::RemoveAdmin),
            ])->all(), 'invitations'),
            'invited' => $invited->where('invited_by', Access::id($user))->pluck('email')->all(),
            'offer' => ! $mine ? null : ['by' => self::name($found->owner, $contacts), 'contents' => Contents::of($found), 'until' => Calendar::day($offer->offered_at?->addDays(Workspaces::OFFER_DAYS) ?? now())],
            'things' => Things::of($user, $found->id),
            'may' => [
                'rename' => $may(Ability::Rename),
                'switchOff' => $may(Ability::Activate) && $found->isActive(),
                'switchOn' => $may(Ability::Activate) && in_array($found->inactive_reason, [InactiveReason::Choice->value, InactiveReason::Limit->value], true),
                'delete' => $may(Ability::Delete),
                'invite' => $settings->invite && $may(Ability::Invite),
                'inviteAdmin' => $may(Ability::GiveAdmin),
                'offer' => $settings->transfer && $may(Ability::Transfer),
                'leave' => $may(Ability::Leave),
            ],
        ]);
    }

    public function update(Request $request, int $workspace): RedirectResponse
    {
        $this->workspaces->rename($request->user(), $this->find($request, $workspace), self::typed($request));

        return back()->with('success', __('Saved.'));
    }

    public function switch(Request $request, int $workspace, Activation $activation): RedirectResponse
    {
        $found = $this->find($request, $workspace);
        $on = $request->validate(['on' => ['required', 'boolean:strict']])['on'] === true;
        $on ? $activation->switchOn($request->user(), $found) : $activation->switchOff($request->user(), $found);

        return back()->with('success', $on ? __('Switched on.') : __('Switched off.'));
    }

    public function destroy(Request $request, int $workspace): RedirectResponse
    {
        $this->workspaces->delete($request->user(), $this->find($request, $workspace));

        return to_route('sunrice.customer.workspaces.index')->with('success', __('The workspace is deleted.'));
    }

    /**
     * @param  Collection<int, covariant Workspace>  $workspaces  they belong to
     * @return list<array<string, mixed>>
     */
    public static function rows(?Authenticatable $user, Collection $workspaces): array
    {
        $reached = Reach::of($user);

        return array_values($workspaces->filter(fn (Workspace $workspace): bool => isset($reached[$workspace->id]))->map(fn (Workspace $workspace): array => [
            'id' => $workspace->id, 'name' => $workspace->name, 'role' => $reached[$workspace->id]->role->value,
            ...State::of($workspace->inactive_reason, $reached[$workspace->id]->role),
        ])->all());
    }

    /**
     * Whether they can make a workspace of their own now, and if not, why.
     *
     * @return array{may: bool, why: string|null}
     */
    public static function creating(?Authenticatable $user): array
    {
        $allowance = new Allowance(Access::id($user));
        /** @var string|null $why */
        $why = match (true) {
            ! app(AccessSettings::class)->createWorkspaces || Scope::isOn() => __('New workspaces cannot be made at the moment.'),
            $allowance->remaining('workspaces') === 0 => $allowance->limit('workspaces') === 0
                ? __('Your account has no room for a workspace of your own.')
                : __('You have :used of :limit workspaces, so there is no room for another one.', ['used' => $allowance->used('workspaces'), 'limit' => (int) $allowance->limit('workspaces')]),
            default => null,
        };

        return ['may' => $why === null, 'why' => $why];
    }

    /** What a name may be, Workspaces says. */
    private static function typed(Request $request): string
    {
        Form::validate($request->all(), ['name' => ['required', 'string']], [], ['name' => __('name')]);

        return $request->string('name')->toString();
    }

    private function find(Request $request, int $workspace): Workspace
    {
        return Workspace::query()->accessibleTo($request->user())->findOrFail($workspace);
    }

    /** Who left in the moment since it was found, is a stranger too. And its page has the people on it, whom nobody chose. */
    private function role(?Authenticatable $user, Workspace $workspace): Role
    {
        return (Scope::isWhole() ? Access::role($user, $workspace) : null) ?? abort(404);
    }

    /** Someone without a name is known by their address, which isn't for everybody. */
    private static function name(?Model $who, bool $contacts): string
    {
        return $contacts ? Words::person($who)['name'] : Words::called($who);
    }
}
