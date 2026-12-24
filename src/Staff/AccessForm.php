<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Sunrice\Admin\Settings\Settings;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;

/**
 * The Access page: every declared limit, type and feature has to be answered,
 * so a field that is missing is never taken for unlimited or open. What the
 * app doesn't declare now keeps its value.
 *
 * @internal
 */
final class AccessForm
{
    /** What customers can do themselves: the settings by the names of the page. */
    private const CUSTOMERS = ['create' => 'createWorkspaces', 'invite' => 'invite', 'transfer' => 'transfer'];

    /** @return array<string, mixed> */
    public static function props(): array
    {
        $settings = new AccessSettings;
        $features = array_keys(Saas::features());

        return [
            'version' => self::version($settings),
            'limits' => array_map(fn (string $key): array => [
                'key' => $key, 'label' => Words::key($key), 'value' => Allowance::free($key),
                'open' => $key === 'workspaces' ? null : ! in_array($key, $settings->closedEntities, true),
            ], ['workspaces', ...array_keys(Saas::entities())]),
            'features' => array_map(fn (string $key): array => ['key' => $key, 'label' => Words::key($key), 'state' => self::feature($settings, $key)], $features),
            'customers' => array_map(fn (string $property): mixed => $settings->{$property}, self::CUSTOMERS),
        ];
    }

    /** What the settings are now, so that nobody saves over what they have not seen. */
    public static function version(Settings $settings): string
    {
        return hash('xxh128', (string) json_encode($settings->toArray()));
    }

    /**
     * The settings as they would be: nothing is saved.
     *
     * @param  array<mixed>  $input
     */
    public static function fill(array $input): AccessSettings
    {
        $rules = ['limits' => ['required', 'array'], 'open' => ['present', 'array'], 'features' => ['present', 'array']];
        foreach (array_keys(self::CUSTOMERS) as $key) {
            $rules["customers.{$key}"] = ['required', 'boolean:strict'];
        }
        $names = [];
        foreach (['workspaces', ...array_keys(Saas::entities())] as $key) {
            $rules["limits.{$key}.to"] = ['required', 'string', Rule::in(['number', 'unlimited'])];
            $rules["limits.{$key}.value"] = ["exclude_unless:limits.{$key}.to,number", 'required', 'integer:strict', 'min:0', 'max:1000000'];
            $names["limits.{$key}.to"] = $names["limits.{$key}.value"] = Words::key($key);
        }
        foreach (array_keys(Saas::entities()) as $key) {
            $rules["open.{$key}"] = ['required', 'boolean:strict'];
        }
        foreach (array_keys(Saas::features()) as $key) {
            $rules["features.{$key}"] = ['required', 'string', Rule::in(['everyone', 'own', 'off'])];
            $names["features.{$key}"] = Words::key($key);
        }
        /** @var array{limits: array<string, array{to: string, value?: int}>, open?: array<string, bool>, features?: array<string, string>, customers: array<string, bool>} $valid */
        $valid = Validator::validate($input, $rules, [], $names);

        $settings = new AccessSettings;
        $features = $valid['features'] ?? [];
        $others = fn (array $keys, array $declared): array => array_values(array_filter($keys, fn (mixed $key): bool => is_string($key) && ! isset($declared[$key])));

        return $settings->fill([
            'freeLimits' => array_replace($settings->freeLimits, array_map(fn (array $limit): ?int => $limit['to'] === 'unlimited' ? null : ($limit['value'] ?? 0), $valid['limits'])),
            'closedEntities' => [...$others($settings->closedEntities, Saas::entities()), ...array_keys($valid['open'] ?? [], false, true)],
            'freeFeatures' => [...$others($settings->freeFeatures, Saas::features()), ...array_keys($features, 'everyone', true)],
            'disabledFeatures' => [...$others($settings->disabledFeatures, Saas::features()), ...array_keys($features, 'off', true)],
            ...array_combine(self::CUSTOMERS, array_map(fn (string $key): bool => $valid['customers'][$key], array_keys(self::CUSTOMERS))),
        ]);
    }

    /**
     * What is different, for the log.
     *
     * @return array<string, array{string, string}> from and to, by name
     */
    public static function changes(AccessSettings $now, AccessSettings $new): array
    {
        $changes = [];
        foreach (['workspaces', ...array_keys(Saas::entities())] as $key) {
            $changes['free '.$key] = array_map(fn (AccessSettings $settings): string => (string) (array_key_exists($key, $settings->freeLimits) ? $settings->freeLimits[$key] ?? 'unlimited' : 1), [$now, $new]);
        }
        foreach (array_keys(Saas::entities()) as $key) {
            $changes['new '.$key] = array_map(fn (AccessSettings $settings): string => in_array($key, $settings->closedEntities, true) ? 'closed' : 'open', [$now, $new]);
        }
        foreach (array_keys(Saas::features()) as $key) {
            $changes[$key] = array_map(fn (AccessSettings $settings): string => match (self::feature($settings, $key)) {
                'everyone' => 'everyone has it',
                'own' => 'only who was given it',
                default => 'off for everyone',
            }, [$now, $new]);
        }

        foreach (self::CUSTOMERS as $key => $property) {
            $changes["customers {$key}"] = array_map(fn (AccessSettings $settings): string => $settings->{$property} === true ? 'on' : 'off', [$now, $new]);
        }

        /** @var array<string, array{string, string}> */
        return array_filter($changes, fn (array $change): bool => $change[0] !== $change[1]);
    }

    /** @return 'everyone'|'own'|'off' */
    public static function feature(AccessSettings $settings, string $key): string
    {
        return match (true) {
            in_array($key, $settings->disabledFeatures, true) => 'off',
            in_array($key, $settings->freeFeatures, true) => 'everyone',
            default => 'own',
        };
    }
}
