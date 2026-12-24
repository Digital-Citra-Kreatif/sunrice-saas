<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use RuntimeException;
use Sunrice\Admin\Activity\ActivityLog;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Override;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;

/**
 * What a customer may have, before and after, in the activity log: changed
 * by staff, or over by itself. Admin swallows a line that can't be written.
 * Here the change is then not made.
 *
 * @internal
 */
final class ChangeLog
{
    public function __construct(private ActivityLog $log) {}

    /**
     * One line, or an exception, which undoes the transaction around it.
     *
     * @param  array<string, array{string, string}>  $changes  from and to, by name
     */
    public function record(string $action, string $type, mixed $id, string $label, string $reason, array $changes): void
    {
        $line = $this->log->record($action, $type, is_int($id) || is_string($id) ? $id : null, $label, [
            'changed' => array_keys($changes),
            'values' => array_map(fn (array $change): array => ['from' => $change[0], 'to' => $change[1]], $changes),
            'note' => $reason,
        ]);
        if ($line === null && $this->log->enabled()) {
            throw new RuntimeException('Nothing was changed: the activity log could not be written.');
        }
    }

    /**
     * What is different.
     *
     * @param  array<string, string>  $from
     * @param  array<string, string>  $to  the same names
     * @return array<string, array{string, string}>
     */
    public static function changes(array $from, array $to): array
    {
        $changes = [];
        foreach ($from as $name => $value) {
            $value === $to[$name] || $changes[$name] = [$value, $to[$name]];
        }

        return $changes;
    }

    /** What staff gave. */
    public static function override(?Override $own): string
    {
        return $own === null ? 'the default' : (match (true) {
            isset(Saas::features()[$own->key]) => $own->value === 1 ? 'on' : 'off',
            default => $own->value ?? 'unlimited',
        }).' '.($own->expires_at === null ? 'without an end' : 'until '.Calendar::day($own->expires_at));
    }

    /** @return array<string, string> what somebody has */
    public static function plan(Subscription $plan): array
    {
        return $plan->exists ? [
            // With its number: two can have the same name.
            'plan' => (Product::query()->find($plan->product_id)->name ?? '?')." (#{$plan->product_id}), by the ".$plan->interval->value,
            'status' => $plan->status->value,
            'end' => $plan->ends_at === null ? 'none' : Calendar::day($plan->ends_at),
            'end of grace' => $plan->grace_ends_at === null ? 'none' : Calendar::day($plan->grace_ends_at),
            'includes' => self::includes($plan->includes),
        ] : array_fill_keys(['plan', 'status', 'end', 'end of grace', 'includes'], 'none');
    }

    /** @param  array<string, int|null>  $includes */
    public static function includes(array $includes): string
    {
        ksort($includes); // MySQL keeps the keys of JSON in an order of its own.

        return $includes === [] ? 'the same as everyone' : implode(', ', array_map(fn (string $key): string => $key.': '.match (true) {
            isset(Saas::features()[$key]) => $includes[$key] === 1 ? 'on' : 'off',
            default => $includes[$key] ?? 'unlimited',
        }, array_keys($includes)));
    }
}
