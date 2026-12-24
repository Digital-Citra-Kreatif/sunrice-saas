<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Subscription;

/**
 * The page "Plan rules", with only what has an effect now.
 *
 * @internal
 */
final class PlanRules
{
    /** @return array<string, mixed> */
    public static function props(): array
    {
        $settings = new PlanSettings;
        $has = Subscription::query()->running()->toBase()->groupBy('status')->selectRaw('status, count(*) as people')->pluck('people', 'status');

        return [
            'version' => AccessForm::version($settings),
            'plans' => $settings->plans, 'trials' => $settings->trials, 'graceDays' => $settings->graceDays, 'renewalDays' => $settings->renewalDays, 'reminderDays' => $settings->reminderDays,
            'people' => [
                'all' => $has->sum(), 'trialing' => $has['trialing'] ?? 0, 'grace' => $has['grace'] ?? 0,
                'over' => Subscription::query()->over(now())->count(),
            ],
        ];
    }

    /**
     * The settings as they would be: nothing is saved.
     *
     * @param  array<mixed>  $input
     */
    public static function fill(array $input): PlanSettings
    {
        /** @var array{plans: bool, trials: bool, graceDays: int, renewalDays: int, reminderDays: int} $valid */
        $valid = Validator::validate($input, [
            'plans' => ['required', 'boolean:strict'], 'trials' => ['required', 'boolean:strict'], 'graceDays' => ['required', 'integer:strict', 'min:0', 'max:365'],
            'renewalDays' => ['required', 'integer:strict', 'min:1', 'max:60'], 'reminderDays' => ['required', 'integer:strict', 'min:1', 'max:60'],
        ], [], ['graceDays' => __('days of grace'), 'renewalDays' => __('number of days'), 'reminderDays' => __('number of days')]);
        if (! $valid['plans'] && app(BillingSettings::class)->billing) {
            throw ValidationException::withMessages(['plans' => __('Turn off billing first, under Settings → Billing: an invoice is for a plan.')]);
        }
        $settings = new PlanSettings;
        if ($valid['plans'] && ! $settings->plans) {
            $settings->resumedAt = now()->getTimestamp();
        }

        return $settings->fill($valid);
    }

    /**
     * What is different, for the log.
     *
     * @return array<string, array{string, string}> from and to, by name
     */
    public static function changes(PlanSettings $now, PlanSettings $new): array
    {
        $said = fn (PlanSettings $settings): array => ['plans' => $settings->plans ? 'on' : 'off', 'trials' => $settings->trials ? 'on' : 'off', 'days of grace' => (string) $settings->graceDays, 'invoice before the end' => "{$settings->renewalDays} days", 'reminder before the end' => "{$settings->reminderDays} days"];

        return ChangeLog::changes($said($now), $said($new));
    }
}
