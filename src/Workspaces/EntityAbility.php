<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

/**
 * What can be done with an entity in a workspace. Entity::roles() says by
 * whom: owners may do everything, workspace admins all but the last two,
 * members what the app declares.
 *
 * @api
 */
enum EntityAbility: string
{
    /** List, search, open and download one. */
    case View = 'view';
    case Update = 'update';
    /** Also copy, restore and switch on: whatever uses the owner's capacity. */
    case Create = 'create';
    /** Also switch off. The owner's alone when the model has no trash: then it is for good. */
    case Delete = 'delete';
    /** The list. */
    case Export = 'export';
    /** Delete for good. */
    case ForceDelete = 'force_delete';
    /** Between two workspaces: ask both. */
    case Move = 'move';

    /** Never a member's or a workspace admin's, whatever the app declares. */
    public function isOwnersOnly(): bool
    {
        return $this === self::ForceDelete || $this === self::Move;
    }

    /** In an inactive workspace things are seen, exported and deleted, and nothing else. */
    public function needsActiveWorkspace(): bool
    {
        return in_array($this, [self::Update, self::Create, self::Move], true);
    }

    /** Create is left out: it switches an inactive entity on. */
    public function needsActiveEntity(): bool
    {
        return in_array($this, [self::Update, self::Move], true);
    }
}
