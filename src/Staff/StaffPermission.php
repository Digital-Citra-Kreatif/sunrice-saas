<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Access\Authorizable;
use Sunrice\Admin\Permissions\Permission;

/**
 * What staff may do for customers. Each opens only its own part, and none
 * is given to a role by itself: only super admins start with them.
 *
 * @internal
 */
enum StaffPermission: string
{
    case ViewCustomers = 'saas.customers.view';
    case Override = 'saas.customers.overrides';
    case ViewWorkspaces = 'saas.workspaces.view';
    case SwitchWorkspaces = 'saas.workspaces.update';
    case Transfer = 'saas.workspaces.transfer';
    case Access = 'saas.settings.access';

    public function isFor(mixed $staff): bool
    {
        return $staff instanceof Authorizable && $staff->can($this->value);
    }

    public function require(mixed $staff): void
    {
        $this->isFor($staff) || throw new AuthorizationException;
    }

    /** @return list<Permission> */
    public static function all(): array
    {
        return [
            Permission::make(self::ViewCustomers->value, 'View customers', 'SaaS'),
            Permission::make(self::Override->value, 'Change the limits and features of one customer', 'SaaS')->short('Limits of a customer'),
            Permission::make(self::ViewWorkspaces->value, 'View workspaces', 'SaaS'),
            Permission::make(self::SwitchWorkspaces->value, 'Switch workspaces, and what is in them, off and on', 'SaaS')->short('Switch off and on'),
            Permission::make(self::Transfer->value, 'Give a workspace to another owner', 'SaaS')->short('Transfer'),
            Permission::make(self::Access->value, 'Change what all customers may have', 'SaaS')->short('Access settings'),
        ];
    }
}
