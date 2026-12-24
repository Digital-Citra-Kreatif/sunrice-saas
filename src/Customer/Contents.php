<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * What is in a workspace, in a few words for who takes it over.
 *
 * @internal
 */
final class Contents
{
    /** "Sites: 3, Shops: 1" */
    public static function of(Workspace $workspace): string
    {
        $counts = [];
        foreach (Saas::entities() as $entity) {
            $counts[] = __($entity->label).': '.$entity->existing([$workspace->id])->count();
        }

        return implode(', ', $counts);
    }
}
