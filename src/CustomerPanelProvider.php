<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Contracts\Auth\Authenticatable;
use LogicException;
use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Panel;
use Sunrice\Admin\PanelProvider;
use Sunrice\Saas\Customer\CustomerPlugin;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Customer\EnsureVerified;
use Sunrice\Saas\Http\Customer\HomeController;
use Sunrice\Saas\Http\Customer\InCustomerPanel;
use Sunrice\Saas\Http\EnsureReady;
use Sunrice\Saas\Workspaces\Access;

/**
 * The panel of an app's customers. The app extends it, says where it is and
 * what is in it, and registers it like any service provider:
 *
 *     final class CustomerPanelProvider extends \Sunrice\Saas\CustomerPanelProvider
 *     {
 *         protected function configure(Panel $panel): void
 *         {
 *             $panel->path('app')->brand('Acme')->resources(SiteResource::class);
 *         }
 *     }
 *
 * Who gets in, and signing in, the profile and signing out, which are Sunrice
 * Account's, are set here and stay so. In single tenant there is no panel: no
 * route, no menu item and no query.
 *
 * @api
 */
abstract class CustomerPanelProvider extends PanelProvider
{
    /** Its routes are "sunrice.customer.*". */
    public const ID = 'customer';

    final protected string $id = self::ID;

    /** Where in the panel somebody sees and changes their own plan, while plans are on. Null leaves the page out. */
    protected ?string $planPage = 'plan';

    /** Where in the panel somebody finds their own invoices, while billing is on or they have one. Null leaves the page out. */
    protected ?string $invoicesPage = 'invoices';

    /** Its path, brand, logo, theme, resources, and pages of the app's own. */
    abstract protected function configure(Panel $panel): void;

    final public function boot(): void
    {
        if (Saas::multiTenant()) {
            parent::boot();
            // Where someone lands who just signs in. Not who the panel would send back.
            Account::landingUsing(fn (Authenticatable $user): ?string => self::letsIn($user) ? route('sunrice.'.self::ID.'.dashboard') : null);
        }
    }

    final public function panel(Panel $panel): Panel
    {
        class_exists(Account::class) || throw new LogicException('Customers sign in with Sunrice Account: composer require sunrice/account.');

        $panel->middleware([EnsureReady::class, InCustomerPanel::class, EnsureVerified::class])->dashboard(HomeController::class);
        $this->configure($panel);

        // After the app's own, so that nothing there changes who gets in.
        return $panel->guard(Account::guard())
            ->access(self::letsIn(...))
            ->signIn(fn (string $returnTo) => Account::redirectToSignIn($returnTo))
            ->accountUrls(signOut: fn (): string => Account::url('sunrice.account.logout'), profile: fn (): string => Account::url('sunrice.account.profile'))
            ->plugin(CustomerPlugin::make()->planPage($this->planPage)->invoicesPage($this->invoicesPage));
    }

    private static function letsIn(Authenticatable $user): bool
    {
        return Access::person($user)?->exists() === true;
    }
}
