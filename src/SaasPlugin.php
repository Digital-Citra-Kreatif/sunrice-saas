<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Assets\PluginBundle;
use Sunrice\Admin\BasePlugin;
use Sunrice\Admin\Dashboard\Widget;
use Sunrice\Admin\Navigation\NavigationItem;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\EnsureTables;
use Sunrice\Saas\Http\Staff\AccessController;
use Sunrice\Saas\Http\Staff\BillingController;
use Sunrice\Saas\Http\Staff\CustomersController;
use Sunrice\Saas\Http\Staff\InvoicesController;
use Sunrice\Saas\Http\Staff\PaymentsController;
use Sunrice\Saas\Http\Staff\PlanRulesController;
use Sunrice\Saas\Http\Staff\ProductsController;
use Sunrice\Saas\Http\Staff\WorkspacesController;
use Sunrice\Saas\Plans\Pause;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Tick;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Staff\StaffPermission;
use Sunrice\Saas\Workspaces\OwnerStays;

/**
 * The staff screens. Apps add them with Saas::staff($panel), which looks at
 * the mode, so composer.json doesn't offer this class to `sunrice:install`
 * (extra.laravel.sunrice-plugins).
 *
 * @internal
 */
final class SaasPlugin extends BasePlugin
{
    /** An id in an address. One that is too long for a number is not there either. */
    public const ID = '[0-9]{1,18}';

    public function id(): string
    {
        return 'saas';
    }

    public function register(Panel $panel): void
    {
        $panel->permissions(...StaffPermission::all());
        // Admin's "administrator" gets every permission there is. These wait until someone gives them.
        $panel->defaultRole('administrator', ['!saas.*']);
        $panel->privilegedPermissions('saas.customers.*', 'saas.workspaces.*', 'saas.products.*', 'saas.invoices.*', 'saas.payments.*', 'saas.settings.*');

        $hasTables = fn (): bool => Readiness::missing() === [];
        $panel->navigation(
            NavigationItem::make('saas.customers')->label('Customers')->url('saas/customers')->icon('users')->group('SaaS')->permission(StaffPermission::ViewCustomers->value)->visible($hasTables),
            NavigationItem::make('saas.workspaces')->label('Workspaces')->url('saas/workspaces')->icon('briefcase')->group('SaaS')->permission(StaffPermission::ViewWorkspaces->value)->visible($hasTables),
            NavigationItem::make('saas.products')->label('Plans')->url('saas/products')->icon('package')->group('SaaS')->permission(StaffPermission::ViewProducts->value)->visible($hasTables),
            NavigationItem::make('saas.invoices')->label('Invoices')->url('saas/invoices')->icon('receipt')->group('SaaS')->permission(StaffPermission::ViewInvoices->value)->visible(Readiness::hasInvoices(...)),
            NavigationItem::make('saas.payments')->label('Payments')->url('saas/payments')->icon('credit-card')->group('SaaS')->permission(StaffPermission::ViewPayments->value)->visible(Readiness::hasInvoices(...)),
        );
        // Without `fields`, or an AI agent could change them without a reason.
        $panel->settingsPage('access', 'Access', AccessController::class, StaffPermission::Access->value);
        $panel->settingsPage('plans', 'Plan rules', PlanRulesController::class, StaffPermission::PlanRules->value, after: 'access');
        $panel->settingsPage('billing', 'Billing', BillingController::class, StaffPermission::Billing->value, after: 'plans');
        $panel->routes(self::routes(...));
        $panel->userContent('saas.workspaces', 'workspaces', OwnerStays::count(...), OwnerStays::refuse(...));
        $panel->bundle(self::bundle());

        $panel->widgets(
            Widget::notice('saas.setup')->title('Customer area')->permission(StaffPermission::ViewWorkspaces->value)->data(self::notice(...)),
            Widget::notice('saas.tick')->title('Plans and limits of customers')->permission(StaffPermission::ViewCustomers->value)->data(self::late(...)),
            Widget::notice('saas.held')->title('Plans of customers')->permission(StaffPermission::ViewCustomers->value)->data(self::held(...)),
            Widget::notice('saas.sandbox')->title('Payments of customers')->permission(StaffPermission::Billing->value)->data(self::sandbox(...)),
            Widget::notice('saas.payments')->title('Payments of customers')->permission(StaffPermission::ReviewPayments->value)->data(self::waiting(...)),
        );
    }

    /** The pages of staff and of customers. */
    public static function bundle(): PluginBundle
    {
        return PluginBundle::make('saas')->named('Sunrice SaaS')
            ->publishedFrom(dirname(__DIR__).'/dist', public_path('vendor/sunrice-saas'))->module('admin.js')->style('admin.css')->pages('Saas/');
    }

    private static function routes(): void
    {
        Route::prefix('saas')->name('saas.')->middleware(EnsureTables::class)->group(function (): void {
            Route::get('customers', [CustomersController::class, 'index'])->name('customers.index');
            Route::get('customers/{customer}', [CustomersController::class, 'show'])->where('customer', self::ID)->name('customers.show');
            Route::post('customers/{customer}/limits', [CustomersController::class, 'override'])->where('customer', self::ID)->name('customers.override');
            Route::post('customers/{customer}/limits/impact', [CustomersController::class, 'impact'])->where('customer', self::ID)->name('customers.impact');
            Route::post('customers/{customer}/plan/{what}', [CustomersController::class, 'plan'])->where(['customer' => self::ID, 'what' => 'plan|status|dates'])->name('customers.plan');
            Route::post('customers/{customer}/plan/{what}/impact', [CustomersController::class, 'planImpact'])->where(['customer' => self::ID, 'what' => 'plan|status|dates'])->name('customers.plan-impact');
            Route::get('products', [ProductsController::class, 'index'])->name('products.index');
            Route::post('products', [ProductsController::class, 'store'])->name('products.store');
            Route::get('products/create', [ProductsController::class, 'create'])->name('products.create');
            Route::put('products/order', [ProductsController::class, 'order'])->name('products.order');
            Route::get('products/{product}', [ProductsController::class, 'edit'])->where('product', self::ID)->name('products.edit');
            Route::put('products/{product}', [ProductsController::class, 'update'])->where('product', self::ID)->name('products.update');
            Route::delete('products/{product}', [ProductsController::class, 'destroy'])->where('product', self::ID)->name('products.destroy');
            Route::get('workspaces', [WorkspacesController::class, 'index'])->name('workspaces.index');
            Route::get('workspaces/{workspace}', [WorkspacesController::class, 'show'])->where('workspace', self::ID)->name('workspaces.show');
            Route::post('workspaces/{workspace}/switch', [WorkspacesController::class, 'switch'])->where('workspace', self::ID)->name('workspaces.switch');
            Route::post('workspaces/{workspace}/transfer', [WorkspacesController::class, 'transfer'])->where('workspace', self::ID)->name('workspaces.transfer');
            Route::post('workspaces/{workspace}/transfer/impact', [WorkspacesController::class, 'transferImpact'])->where('workspace', self::ID)->name('workspaces.impact');
            Route::post('workspaces/{workspace}/{entity}/{item}/switch', [WorkspacesController::class, 'switchItem'])->where('workspace', self::ID)->name('workspaces.switch-item');
            Route::post('access/impact', [AccessController::class, 'impact'])->name('access.impact');
        });
        Route::prefix('saas')->name('saas.')->middleware(EnsureTables::class.':invoices')->group(function (): void {
            Route::get('invoices', [InvoicesController::class, 'index'])->name('invoices.index');
            Route::get('invoices/{invoice}', [InvoicesController::class, 'show'])->where('invoice', self::ID)->name('invoices.show');
            Route::get('invoices/{invoice}/print', [InvoicesController::class, 'print'])->where('invoice', self::ID)->name('invoices.print');
            Route::post('invoices/{invoice}/void', [InvoicesController::class, 'void'])->where('invoice', self::ID)->name('invoices.void');
            Route::post('customers/{customer}/invoices', [InvoicesController::class, 'store'])->where('customer', self::ID)->name('customers.invoices');
            Route::controller(PaymentsController::class)->prefix('payments')->name('payments.')->where(['payment' => self::ID])->group(function (): void {
                Route::get('/', 'index')->name('index');
                Route::get('{payment}', 'show')->name('show');
                Route::get('{payment}/proof', 'proof')->name('proof');
                Route::post('{payment}/approve', 'approve')->name('approve');
                Route::post('{payment}/reject', 'reject')->name('reject');
                Route::post('{payment}/refund', 'refund')->name('refund');
                Route::post('{payment}/refund/impact', 'refundImpact')->name('refund-impact');
            });
            Route::post('billing/number', [BillingController::class, 'number'])->name('billing.number');
        });
    }

    /** @return array{text: string}|null */
    private static function late(): ?array
    {
        return Readiness::missing() !== [] ? null : match (true) {
            Tick::isLate() => ['text' => __('Something ended more than an hour ago and still counts. Either the scheduler of the server doesn\'t run, or "php artisan saas:tick" fails for somebody: the error log says why.')],
            Pause::isWaiting() => ['text' => __('This app was single tenant for a while. Until you run "php artisan saas:on", the plans and limits from before don\'t end.')],
            default => null,
        };
    }

    /** @return array{text: string, url: string, label: string}|null */
    private static function waiting(): ?array
    {
        $count = Readiness::hasInvoices() ? Payment::query()->waiting()->count() : 0;

        return $count === 0 ? null : [
            'text' => $count === 1 ? __('1 payment waits for you to look at it.') : __(':count payments wait for you to look at them.', ['count' => $count]),
            'url' => 'saas/payments', 'label' => __('Open payments'),
        ];
    }

    /** On a server for customers it gives plans away.
     *
     * @return array{text: string, tone: string, url: string, label: string}|null
     */
    private static function sandbox(): ?array
    {
        return app()->isProduction() && Midtrans::isOn() && MidtransApi::isSandbox() ? [
            'tone' => 'warning', 'text' => __('Midtrans is set to its sandbox, so customers get a plan without paying real money.'),
            'url' => 'settings/billing', 'label' => __('Open Billing'),
        ] : null;
    }

    /** @return array{text: string, url: string, label: string}|null */
    private static function held(): ?array
    {
        $count = Subscription::holds() ? Customers::held()->count() : 0;

        return $count === 0 ? null : [
            'text' => $count === 1 ? __('1 paid plan is over and doesn\'t end, because billing is off and nobody can pay.') : __(':count paid plans are over and don\'t end, because billing is off and nobody can pay.', ['count' => $count]),
            'url' => 'saas/customers?show=held', 'label' => __('See who has them'),
        ];
    }

    /** @return array{text: string, tone: string}|null */
    private static function notice(): ?array
    {
        if (! Readiness::isReady()) {
            return ['tone' => 'danger', 'text' => __('Customers cannot get in yet: multi-tenant is on, and it is not set up. Run "php artisan saas:on".')];
        }
        $orphans = Readiness::orphans();
        if ($orphans === []) {
            return null;
        }
        $counts = implode(', ', array_map(fn (string $key): string => __(Saas::entities()[$key]->label).': '.$orphans[$key], array_keys($orphans)));

        return ['tone' => 'warning', 'text' => __('Without a workspace, so no customer can see them: :counts. Run "php artisan saas:on" to give them an owner.', ['counts' => $counts])];
    }
}
