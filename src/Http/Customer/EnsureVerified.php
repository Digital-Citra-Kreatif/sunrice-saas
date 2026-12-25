<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Customer;

use Closure;
use Illuminate\Http\Request;
use Sunrice\Account\Auth\Actions\SendVerificationLink;
use Sunrice\Account\Facades\Account;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sends who has not verified their address to the page of Sunrice Account
 * that asks them to. Always, also when Account's own setting doesn't ask for
 * it: an invitation is for an address, so here it has to be theirs. The link
 * goes along, once a minute at most, since that page says it was sent.
 *
 * @internal
 */
final class EnsureVerified
{
    /** @param  Closure(Request): Response  $next */
    public function handle(Request $request, Closure $next): Response
    {
        $user = Account::user();
        if ($user === null || data_get($user, 'email_verified_at') !== null) {
            return $next($request);
        }
        abort_if($request->expectsJson(), 403);

        app(SendVerificationLink::class)->handle($user, app()->getLocale());

        return redirect()->to(Account::url('sunrice.account.verification.notice'))->with('account.status', __('account::auth.verify.required'));
    }
}
