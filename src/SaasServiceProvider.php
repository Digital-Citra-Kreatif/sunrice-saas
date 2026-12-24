<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Sunrice\Account\Events\Anonymized;
use Sunrice\Saas\Console\OffCommand;
use Sunrice\Saas\Console\OnCommand;
use Sunrice\Saas\Facades\Saas as Mode;
use Sunrice\Saas\Workspaces\OwnerStays;
use Sunrice\Saas\Workspaces\ProvenAddress;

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
        $this->app->booting($this->guardAccounts(...));
    }

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/../database/migrations');
        if ($this->app->runningInConsole()) {
            $this->commands([OnCommand::class, OffCommand::class]);
            $this->publishes([dirname(__DIR__).'/dist' => public_path('vendor/sunrice-saas')], ['saas-assets', 'laravel-assets']);
        }
        if (Mode::multiTenant()) {
            $this->loadViewsFrom(__DIR__.'/../resources/views', 'saas');
            $this->loadJsonTranslationsFrom(__DIR__.'/../lang');
            Event::listen(Anonymized::class, OwnerStays::anonymized(...));
        }
    }

    /**
     * Before any provider boots: Laravel stops at the first listener that
     * returns something, so one of the app can't come before these. They look
     * at the user model of the panel. The names are from the config, since
     * asking the panel now would build it too early.
     */
    private function guardAccounts(): void
    {
        if (! Mode::multiTenant()) {
            return;
        }
        foreach (['deleting' => OwnerStays::deleting(...), 'updating' => ProvenAddress::updating(...)] as $event => $guard) {
            foreach (array_unique(array_filter(array_column((array) config('auth.providers'), 'model'), is_string(...))) as $model) {
                Event::listen("eloquent.{$event}: ".ltrim($model, '\\'), $guard);
            }
            // And a model that extends it.
            Event::listen("eloquent.{$event}: *", fn (string $name, array $payload) => $guard($payload[0]));
        }
    }
}
