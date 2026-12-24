<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Settings\Settings;
use Sunrice\Saas\Facades\Saas;

/**
 * What staff decide for everyone, on Settings → Access.
 *
 * @internal
 */
final class AccessSettings extends Settings
{
    /** @var array<string, int|null> by capacity key, null is unlimited. See limit(). */
    public array $freeLimits = [];

    /** @var list<string> the features everyone has */
    public array $freeFeatures = [];

    /** @var list<string> the entity types nobody can add to */
    public array $closedEntities = [];

    /** @var list<string> the features that are off for everyone, whatever they paid for */
    public array $disabledFeatures = [];

    /** Whether customers can make workspaces themselves. Those that are there stay. */
    public bool $createWorkspaces = true;

    /** Whether customers can invite people. Off also stops the invitations that are open. */
    public bool $invite = true;

    /** Whether owners can offer a workspace to a member. Off also stops the offers that are open. */
    public bool $transfer = true;

    /** What everyone may have. Until staff say so it is one of each thing, and nothing of an amount: that can cost money. */
    public function limit(string $key): ?int
    {
        return array_key_exists($key, $this->freeLimits) ? Allowance::whole($this->freeLimits[$key]) : (int) ! isset(Saas::amounts()[$key]);
    }

    public static function key(): string
    {
        return 'saas';
    }

    public static function form(Form $form): Form
    {
        return $form;
    }
}
