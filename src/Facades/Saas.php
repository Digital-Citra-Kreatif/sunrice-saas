<?php

declare(strict_types=1);

namespace Sunrice\Saas\Facades;

use Illuminate\Support\Facades\Facade;

/**
 * @method static bool multiTenant()
 * @method static \Sunrice\Admin\Panel staff(\Sunrice\Admin\Panel $panel)
 * @method static void entity(string $key, string $model)
 * @method static array<string, class-string<\Illuminate\Database\Eloquent\Model>> entities()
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
