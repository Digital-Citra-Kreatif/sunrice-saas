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
        return self::said(self::count($workspace));
    }

    /** @return array<string, int> by the label, not translated yet: a mail is for somebody with another language */
    public static function count(Workspace $workspace): array
    {
        $counts = [];
        foreach (Saas::entities() as $entity) {
            $counts[$entity->label] = $entity->existing([$workspace->id])->count();
        }

        return $counts;
    }

    /** @param  mixed  $counts  of count(), or what was said already */
    public static function said(mixed $counts): string
    {
        $said = [];
        foreach (is_array($counts) ? $counts : [] as $label => $count) {
            $said[] = __((string) $label).': '.(is_int($count) ? $count : 0);
        }

        return is_string($counts) ? $counts : implode(', ', $said);
    }
}
