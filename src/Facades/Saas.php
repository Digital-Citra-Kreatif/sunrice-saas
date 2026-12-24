<?php

declare(strict_types=1);

namespace Sunrice\Saas\Facades;

use Illuminate\Support\Facades\Facade;

/**
 * @method static bool multiTenant()
 * @method static \Sunrice\Admin\Panel staff(\Sunrice\Admin\Panel $panel)
 * @method static void entity(string $key, string $model, ?string $label = null, list<string> $member = ['view', 'update'])
 * @method static void feature(string $key, ?string $label = null)
 * @method static void amount(string $key, ?string $label, \Closure(int, \Carbon\CarbonImmutable): int $used)
 * @method static array<string, \Sunrice\Saas\Entity> entities()
 * @method static array<string, string> features()
 * @method static array<string, \Sunrice\Saas\Limits\Amount> amounts()
 * @method static \Sunrice\Saas\Entity entityOf(\Illuminate\Database\Eloquent\Model $model)
 * @method static bool isCustomer(?\Illuminate\Contracts\Auth\Authenticatable $user)
 * @method static mixed only(\Sunrice\Saas\Workspaces\Workspace|int $workspace, array<string, list<int|string>>|null $things, \Closure $do)
 * @method static \Sunrice\Saas\Limits\Allowance for(?\Illuminate\Database\Eloquent\Model $owner)
 *
 * @see \Sunrice\Saas\Saas
 *
 * @api
 */
final class Saas extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return \Sunrice\Saas\Saas::class;
    }
}
