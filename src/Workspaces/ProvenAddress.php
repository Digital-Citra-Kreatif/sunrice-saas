<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Sunrice\Admin\Panel;

/**
 * An address counts as verified only for who proved it is theirs: an
 * invitation is for an address. So one that changes isn't verified any more,
 * whoever changes it and on whatever page, unless the same save says when the
 * new one was.
 *
 * @internal
 */
final class ProvenAddress
{
    /**
     * For every model that is about to be updated, in the app too.
     *
     * @param  array<mixed>  $payload
     */
    public static function updating(string $event, array $payload): void
    {
        $user = $payload[0] ?? null;
        $class = app(Panel::class)->getUserModel();
        if ($user instanceof $class && $user->isDirty('email') && ! $user->isDirty('email_verified_at')) {
            $user->setAttribute('email_verified_at', null);
        }
    }
}
