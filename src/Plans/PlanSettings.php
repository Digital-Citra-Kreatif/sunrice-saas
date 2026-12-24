<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Settings\Settings;

/**
 * What staff decide about plans for everyone. Its page comes with PLAN 2.4.
 *
 * @internal
 */
final class PlanSettings extends Settings
{
    /** How long somebody keeps their plan after a period, to pay for the next. For grace that starts from now on. */
    public int $graceDays = 7;

    public static function key(): string
    {
        return 'saas_plans';
    }

    public static function form(Form $form): Form
    {
        return $form;
    }
}
