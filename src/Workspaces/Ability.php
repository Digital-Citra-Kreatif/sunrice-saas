<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

/**
 * What can be done with a workspace and its people, and by whom. This is the
 * only place that says so (SPEC 8.2). Laravel's Gate isn't used: there a
 * super admin may do everything, and among customers they may not.
 *
 * @api
 */
enum Ability
{
    /** The workspace, and the names and roles of the people in it. */
    case View;
    /** Their email addresses, and the open invitations. */
    case SeeContacts;
    case Rename;
    case Invite;
    /** Remove a member, or revoke their invitation. */
    case RemoveMember;
    /** Make someone a workspace admin, also by invitation. */
    case GiveAdmin;
    /** Make a workspace admin a member, remove them, or revoke their invitation. */
    case RemoveAdmin;
    case Leave;
    case Transfer;
    case Delete;
    /** Switch the workspace on or off. */
    case Activate;

    /** @return list<Role> */
    public function roles(): array
    {
        return match ($this) {
            self::View => [Role::Member, Role::Admin, Role::Owner],
            self::Leave => [Role::Member, Role::Admin],
            self::SeeContacts, self::Rename, self::Invite, self::RemoveMember => [Role::Admin, Role::Owner],
            self::GiveAdmin, self::RemoveAdmin, self::Transfer, self::Delete, self::Activate => [Role::Owner],
        };
    }

    /** In an inactive workspace nothing is edited and nobody is invited or given more. */
    public function needsActive(): bool
    {
        return in_array($this, [self::Rename, self::Invite, self::GiveAdmin], true);
    }

    public function isFor(Role $role, bool $active): bool
    {
        return in_array($role, $this->roles(), true) && ($active || ! $this->needsActive()) && ($this === self::View || Scope::isWhole());
    }
}
