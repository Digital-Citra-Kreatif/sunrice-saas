<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Settings\Settings;

/**
 * What staff decide about plans for everyone: Settings → Plan rules.
 *
 * @internal
 */
final class PlanSettings extends Settings
{
    /** Off freezes them: nothing ends or renews, nobody starts or changes one, and customers have no page for it. What somebody has, they keep. */
    public bool $plans = false;

    /** Whether customers can start one. Those that run go on. */
    public bool $trials = true;

    /** How long somebody keeps their plan after a period, to pay for the next. For grace that starts from now on. */
    public int $graceDays = 7;

    /** Days before the end of a period that the invoice for the next one is made. */
    public int $renewalDays = 7;

    /** Days before that end that they are reminded of it, when it isn't paid. */
    public int $reminderDays = 1;

    /** When plans were last turned on, in seconds. What was over by then ended while they were off, and is not held against anybody. */
    public ?int $resumedAt = null;

    public static function key(): string
    {
        return 'saas_plans';
    }

    public static function form(Form $form): Form
    {
        return $form;
    }
}
