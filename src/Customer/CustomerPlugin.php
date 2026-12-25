<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\Route;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use LogicException;
use ReflectionClass;
use ReflectionMethod;
use Sunrice\Admin\BasePlugin;
use Sunrice\Admin\Navigation\NavigationItem;
use Sunrice\Admin\Panel;
use Sunrice\Saas\BelongsToWorkspace;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Customer\InvitationController;
use Sunrice\Saas\Http\Customer\InvoicesController;
use Sunrice\Saas\Http\Customer\PeopleController;
use Sunrice\Saas\Http\Customer\PlanController;
use Sunrice\Saas\Http\Customer\UsageController;
use Sunrice\Saas\Http\Customer\WorkspacesController;
use Sunrice\Saas\SaasPlugin;
use Sunrice\Saas\Workspaces\EntityAbility;

/**
 * The pages every customer has: their workspaces, their plan, their invoices, and what they use.
 * CustomerPanelProvider adds it.
 *
 * @internal
 */
final class CustomerPlugin extends BasePlugin
{
    private ?string $planPage = null;

    private ?string $invoicesPage = null;

    /** Where the page about somebody's own plan is, null for nowhere. */
    public function planPage(?string $path): self
    {
        $this->planPage = $path;

        return $this;
    }

    /** Where the page with somebody's own invoices is, null for nowhere. */
    public function invoicesPage(?string $path): self
    {
        $this->invoicesPage = $path;

        return $this;
    }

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
        if ($this->planPage !== null) {
            $path = trim($this->planPage, '/');
            $panel->navigation(NavigationItem::make('saas-customer.plan')->label('Plan')->url($path)->icon('package')->sort(205)->visible(OwnPlan::isOpen(...)));
            $panel->routes(function () use ($path): void {
                Route::controller(PlanController::class)->prefix($path)->name('plan.')->where(['what' => implode('|', OwnPlan::ACTIONS)])->group(function (): void {
                    Route::get('/', 'show')->name('show');
                    Route::put('details', 'details')->name('details');
                    Route::post('{what}', 'change')->name('change');
                    Route::post('{what}/impact', 'impact')->name('impact');
                });
            });
        }
        if ($this->invoicesPage !== null) {
            $path = trim($this->invoicesPage, '/');
            $panel->navigation(NavigationItem::make('saas-customer.invoices')->label('Invoices')->url($path)->icon('receipt')->sort(207)->visible(fn (Authorizable $user): bool => $user instanceof Authenticatable && OwnInvoices::isOpen($user)));
            $panel->routes(function () use ($path): void {
                Route::controller(InvoicesController::class)->prefix($path)->name('invoices.')->where(['invoice' => SaasPlugin::ID])->group(function (): void {
                    Route::get('/', 'index')->name('index');
                    Route::get('{invoice}', 'show')->name('show');
                    Route::get('{invoice}/print', 'print')->name('print');
                    Route::post('{invoice}/proof', 'send')->name('send');
                    Route::get('{invoice}/proof', 'proof')->name('proof');
                    if (MidtransApi::hasKey()) {
                        Route::post('{invoice}/midtrans', 'pay')->name('pay');
                        Route::get('{invoice}/midtrans', 'back')->name('back');
                    }
                });
            });
        }
        $panel->bundle(SaasPlugin::bundle());
    }

    /** Whatever is in the panel by now, once the app has declared its entities. */
    public function boot(Panel $panel): void
    {
        app()->booted(function () use ($panel): void {
            foreach ($panel->getResources() as $resource) {
                self::check($resource->class);
            }
            foreach ($panel->getTools() as $tool) {
                self::checkTool($tool);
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

    /** @param  class-string  $class */
    private static function checkTool(string $class): void
    {
        $refuse = fn (string $why) => throw new LogicException("The tool {$class} can't be in the customer panel: {$why}.");

        if (! is_subclass_of($class, CustomerTool::class)) {
            $refuse('it has to extend '.CustomerTool::class);
        }
        self::check($class::resource());
        $ability = $class::ability();
        if ($ability === EntityAbility::ForceDelete) {
            $refuse('AI agents never delete for good');
        }
        if ($ability === EntityAbility::Delete && Entity::trashColumn(new ($class::resource()::model())) === null) {
            $refuse('its model has no trash, so it would delete for good');
        }
        $reads = in_array($ability, [EntityAbility::View, EntityAbility::Export], true);
        if ($reads !== ((new ReflectionClass($class))->getAttributes(IsReadOnly::class) !== [])) {
            $refuse($reads ? "\"{$ability->value}\" only reads, so mark it #[IsReadOnly]" : "\"{$ability->value}\" changes something, so it isn't #[IsReadOnly]");
        }
    }
}
