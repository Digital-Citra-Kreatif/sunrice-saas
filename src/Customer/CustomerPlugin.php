<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Illuminate\Support\Facades\Route;
use LogicException;
use ReflectionMethod;
use Sunrice\Admin\BasePlugin;
use Sunrice\Admin\Navigation\NavigationItem;
use Sunrice\Admin\Panel;
use Sunrice\Saas\BelongsToWorkspace;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Customer\InvitationController;
use Sunrice\Saas\Http\Customer\PeopleController;
use Sunrice\Saas\Http\Customer\UsageController;
use Sunrice\Saas\Http\Customer\WorkspacesController;
use Sunrice\Saas\SaasPlugin;

/**
 * The pages every customer has: their workspaces, and what they use.
 * CustomerPanelProvider adds it.
 *
 * @internal
 */
final class CustomerPlugin extends BasePlugin
{
    public function id(): string
    {
        return 'saas-customer';
    }

    public function register(Panel $panel): void
    {
        $panel->navigation(
            NavigationItem::make('saas-customer.workspaces')->label('Workspaces')->url('workspaces')->icon('briefcase')->sort(200),
            NavigationItem::make('saas-customer.usage')->label('Usage')->url('usage')->icon('chart-column')->sort(210),
        );
        $panel->routes(self::routes(...));
        $panel->bundle(SaasPlugin::bundle());
    }

    /** Whatever is in the panel by now, once the app has declared its entities. */
    public function boot(Panel $panel): void
    {
        app()->booted(function () use ($panel): void {
            foreach ($panel->getResources() as $resource) {
                self::check($resource->class);
            }
        });
    }

    private static function routes(): void
    {
        Route::controller(WorkspacesController::class)->prefix('workspaces')->name('workspaces.')->where(['workspace' => SaasPlugin::ID])->group(function (): void {
            Route::get('/', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::get('{workspace}', 'show')->name('show');
            Route::put('{workspace}', 'update')->name('update');
            Route::delete('{workspace}', 'destroy')->name('destroy');
            Route::post('{workspace}/switch', 'switch')->name('switch');
        });
        Route::controller(PeopleController::class)->prefix('workspaces/{workspace}')->name('workspaces.')->where(['workspace' => SaasPlugin::ID, 'member' => SaasPlugin::ID])->group(function (): void {
            Route::post('invitations', 'invite')->name('invite');
            Route::put('people/{member}', 'update')->name('people.update');
            Route::delete('people/{member}', 'destroy')->name('people.destroy');
            Route::post('leave', 'leave')->name('leave');
            Route::post('offer', 'offer')->name('offer');
            Route::delete('offer', 'withdraw')->name('withdraw');
            Route::post('take-over', 'takeOver')->name('take-over');
        });
        Route::controller(InvitationController::class)->prefix('invitations/{token}')->name('invitations.')->where(['token' => '[A-Za-z0-9]+'])->middleware('throttle:30,1')->group(function (): void {
            Route::get('/', 'show')->name('show');
            Route::post('/', 'accept')->name('accept');
        });
        Route::get('usage', UsageController::class)->name('usage');
    }

    /** @param  class-string  $class */
    private static function check(string $class): void
    {
        $refuse = fn (string $why) => throw new LogicException("The resource {$class} can't be in the customer panel: {$why}.");

        if (! is_subclass_of($class, CustomerResource::class)) {
            $refuse('it has to extend '.CustomerResource::class);
        }
        $model = $class::model();
        if (in_array(BelongsToWorkspace::class, class_uses_recursive($model), true)) {
            Saas::entityOf(new $model);
        } else {
            foreach (['scope' => 'a', 'allowed' => 'an'] as $method => $a) {
                if ((new ReflectionMethod($class, $method))->class === CustomerResource::class) {
                    $refuse("{$model} isn't an entity, so it needs {$a} {$method}() of its own");
                }
            }
        }
    }
}
