<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

/**
 * Why a workspace or an entity is not in use: the value of its
 * `inactive_reason`, which is null while it is.
 *
 * @api
 */
enum InactiveReason: string
{
    /** Over the limit. Comes back by itself when there is room. */
    case Limit = 'limit';
    /** Its workspace is inactive. Comes back with it. */
    case Workspace = 'workspace';
    /** A customer switched it off, and has to switch it on. */
    case Choice = 'choice';
    /** Staff switched it off, and only they can switch it on. */
    case Staff = 'staff';

    /** @return list<string> what the system sets, and takes away again */
    public static function automatic(): array
    {
        return [self::Limit->value, self::Workspace->value];
    }
}
