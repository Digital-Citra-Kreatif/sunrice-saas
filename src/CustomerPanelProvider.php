<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\RedirectResponse;
use LogicException;
use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Panel;
use Sunrice\Admin\PanelProvider;
use Sunrice\Admin\Panels;
use Sunrice\Saas\Customer\CustomerPlugin;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Customer\EnsureVerified;
use Sunrice\Saas\Http\Customer\HomeController;
use Sunrice\Saas\Http\Customer\InCustomerPanel;
use Sunrice\Saas\Http\EnsureReady;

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
            Account::landingUsing(fn (Authenticatable $user): ?string => Saas::isCustomer($user) ? route('sunrice.'.self::ID.'.dashboard') : null);
            // The profile is a page of Account, and this is the way back from it.
            Account::page('saas', fn (): string => __('Back to :brand', ['brand' => Panels::get(self::ID)->brandName()]), 'sunrice.'.self::ID.'.dashboard', visible: fn (): bool => Saas::isCustomer(Account::user()), position: -10);
        }
    }

    final public function panel(Panel $panel): Panel
    {
        class_exists(Account::class) || throw new LogicException('Customers sign in with Sunrice Account: composer require sunrice/account.');

        $panel->middleware([EnsureReady::class, InCustomerPanel::class, EnsureVerified::class])->dashboard(HomeController::class);
        $this->configure($panel);

        // After the app's own, so that nothing there changes who gets in.
        return $panel->guard(Account::guard())
            ->access(fn (Authenticatable $user): bool => Saas::isCustomer($user))
            ->signIn(self::signIn(...))
            ->accountUrls(signOut: fn (): string => Account::url('sunrice.account.logout'), profile: fn (): string => Account::url('sunrice.account.profile'))
            ->plugin(CustomerPlugin::make()->planPage($this->planPage)->invoicesPage($this->invoicesPage));
    }

    /** Who follows the link of an invitation reads why they are here. Not to which workspace: that is for the account with that address. */
    private static function signIn(string $returnTo): RedirectResponse
    {
        $signIn = Account::redirectToSignIn($returnTo);

        return preg_match('~/invitations/[A-Za-z0-9]+$~', (string) parse_url($returnTo, PHP_URL_PATH)) === 1
            ? $signIn->with('account.status', __('Sign in or register to accept the invitation.')) : $signIn;
    }
}
