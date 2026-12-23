<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Settings\Settings;

/**
 * What staff decide for everyone. Its page comes with the staff screens:
 * until then no panel shows it.
 *
 * @internal
 */
final class AccessSettings extends Settings
{
    /** @var array<string, int|null> by capacity key, null is unlimited. A key that isn't here is 1. */
    public array $freeLimits = [];

    /** @var list<string> the features everyone has */
    public array $freeFeatures = [];

    /** @var list<string> the entity types nobody can add to */
    public array $closedEntities = [];

    /** @var list<string> the features that are off for everyone, whatever they paid for */
    public array $disabledFeatures = [];

    public static function key(): string
    {
        return 'saas';
    }

    public static function form(Form $form): Form
    {
        return $form;
    }
}
