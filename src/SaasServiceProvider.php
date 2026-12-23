<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Support\ServiceProvider;
use Sunrice\Saas\Console\OffCommand;
use Sunrice\Saas\Console\OnCommand;
use Sunrice\Saas\Facades\Saas as Mode;

/**
 * Whatever is registered here is also there in single tenant, where the
 * package may change nothing in the app: ask Saas::multiTenant() first.
 */
final class SaasServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/sunrice-saas.php', 'sunrice-saas');
        $this->app->singleton(Saas::class);
    }

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/../database/migrations');
        if ($this->app->runningInConsole()) {
            $this->commands([OnCommand::class, OffCommand::class]);
        }
        if (Mode::multiTenant()) {
            $this->loadViewsFrom(__DIR__.'/../resources/views', 'saas');
        }
    }
}
