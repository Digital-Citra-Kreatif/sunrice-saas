<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Composer\InstalledVersions;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Foundation\Http\Kernel;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;
use Sunrice\Account\Events\Anonymized;
use Sunrice\Admin\Support\PackageConfig;
use Sunrice\Notifications\Registry;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Console\MidtransCommand;
use Sunrice\Saas\Console\OffCommand;
use Sunrice\Saas\Console\OnCommand;
use Sunrice\Saas\Console\TickCommand;
use Sunrice\Saas\Facades\Saas as Mode;
use Sunrice\Saas\Http\LimitMidtransBody;
use Sunrice\Saas\Http\MidtransController;
use Sunrice\Saas\Mail\Emails;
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
        PackageConfig::merge($this->app, __DIR__.'/../config/sunrice-saas.php', 'sunrice-saas');
        $this->app->singleton(Saas::class);
        // Made last, so the tables are there too.
        $this->app->scoped(Readiness::MISSING, Readiness::lookUp(...));
        $this->app->scoped(Readiness::PLANS, fn (): bool => Schema::hasColumn('saas_overrides', 'paused_at'));
        $this->app->scoped(Readiness::INVOICES, fn (): bool => Schema::hasColumn('saas_invoices', 'paused_at'));
        $this->app->scoped(Readiness::MIDTRANS, fn (): bool => Schema::hasColumn('saas_payments', 'check_at'));
        $this->app->scoped(Readiness::INVOICE_DETAILS, fn (): bool => Schema::hasTable('saas_invoice_details'));
        $this->app->singleton(Readiness::ACCOUNT, fn (): ?string => InstalledVersions::isInstalled('sunrice/account') ? InstalledVersions::getVersion('sunrice/account') : null);
        $this->app->booting($this->guardAccounts(...));
    }

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/../database/migrations');
        if ($this->app->runningInConsole()) {
            $this->commands([OnCommand::class, OffCommand::class, TickCommand::class, MidtransCommand::class]);
            $this->publishes([dirname(__DIR__).'/dist' => public_path('vendor/sunrice-saas')], ['saas-assets', 'laravel-assets']);
            $this->publishes([dirname(__DIR__).'/config/sunrice-saas.php' => config_path('sunrice-saas.php')], 'saas-config');
        }
        if (MidtransApi::hasKey()) {
            $this->callAfterResolving(HttpKernel::class, fn (HttpKernel $kernel) => $kernel instanceof Kernel && $kernel->prependMiddleware(LimitMidtransBody::class));
            // In both modes: money can still come after an app was turned single tenant (SPEC 2.2).
            Route::post('saas/midtrans', MidtransController::class)->name(Midtrans::ROUTE);
            $this->callAfterResolving(Schedule::class, fn (Schedule $schedule) => $schedule->command('saas:midtrans')->everyFiveMinutes()->withoutOverlapping(60));
        }
        // In both modes: that right doesn't wait for a switch, and what is kept from before is about them too.
        Event::listen(Anonymized::class, OwnerStays::anonymized(...));
        if (Mode::multiTenant() || MidtransApi::hasKey()) {
            $this->loadJsonTranslationsFrom(__DIR__.'/../lang'); // The mail about that money needs them too.
            $this->callAfterResolving(Registry::class, Emails::register(...));
        }
        if (Mode::multiTenant()) {
            $this->loadViewsFrom(__DIR__.'/../resources/views', 'saas');
            // Two at once do no harm, so a run that was killed needn't hold up the next for a day, as Laravel's lock would.
            $this->callAfterResolving(Schedule::class, fn (Schedule $schedule) => $schedule->command('saas:tick')->everyFiveMinutes()->withoutOverlapping(60));
        }
    }

    /**
     * Before any provider boots: Laravel stops at the first listener that
     * returns something, so one of the app can't come before these. They look
     * at the user model of the panel. The names are from the config, since
     * asking the panel now would build it too early.
     *
     * In single tenant only who is about to be deleted is looked at: the
     * database refuses that for who owns something from before, without a word.
     */
    private function guardAccounts(): void
    {
        $isOn = Mode::multiTenant();
        foreach (['deleting' => OwnerStays::deleting(...), ...($isOn ? ['updating' => ProvenAddress::updating(...)] : [])] as $event => $guard) {
            foreach (array_unique(array_filter(array_column((array) config('auth.providers'), 'model'), is_string(...))) as $model) {
                Event::listen("eloquent.{$event}: ".ltrim($model, '\\'), $guard);
            }
            // And a model that extends it.
            $isOn && Event::listen("eloquent.{$event}: *", fn (string $name, array $payload) => $guard($payload[0]));
        }
    }
}
