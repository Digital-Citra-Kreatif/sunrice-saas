<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

/**
 * What someone is in a workspace. "Owner" is saas_workspaces.owner_id and
 * never the role of a member row.
 *
 * @api
 */
enum Role: string
{
    case Member = 'member';
    case Admin = 'admin';
    case Owner = 'owner';
}
