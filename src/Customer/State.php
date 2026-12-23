<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Workspaces\Role;

/**
 * Whether something is in use, in the words a customer reads. Why it isn't,
 * and what can be done, is for the owner: it says something of their plan.
 *
 * @internal
 */
final class State
{
    /** @return array{active: bool, state: string, why: string|null} */
    public static function of(mixed $reason, Role $role): array
    {
        return [
            'active' => $reason === null,
            'state' => $reason === null ? __('In use') : __('Not in use'),
            'why' => $reason === null ? null : self::why($reason, $role),
        ];
    }

    /** The same in a few words, for a list. */
    public static function brief(mixed $reason, Role $role): string
    {
        return match (true) {
            $reason === null => __('In use'),
            $role !== Role::Owner => __('Not in use. Ask the owner.'),
            default => match (is_string($reason) ? InactiveReason::tryFrom($reason) : null) {
                InactiveReason::Limit => __('Not in use: over the limit'),
                InactiveReason::Workspace => __('Not in use: its workspace isn\'t'),
                InactiveReason::Choice => __('Not in use: switched off'),
                InactiveReason::Staff, null => __('Not in use: switched off by our staff'),
            },
        };
    }

    private static function why(mixed $reason, Role $role): string
    {
        if ($role !== Role::Owner) {
            return __('Not in use. Ask the owner.');
        }

        return match (is_string($reason) ? InactiveReason::tryFrom($reason) : null) {
            InactiveReason::Limit => __('You have more than your limit, so the newest are waiting. Switch off or delete one you need less, then switch this on.'),
            InactiveReason::Workspace => __('Its workspace is not in use. It comes back together with the workspace.'),
            InactiveReason::Choice => __('It was switched off. Switch it on when you need it again.'),
            InactiveReason::Staff, null => __('Our staff switched this off. Please contact us.'),
        };
    }
}
