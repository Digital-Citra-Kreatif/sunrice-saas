<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Closure;
use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\URL;
use InvalidArgumentException;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\EntityAbility;
use Symfony\Component\HttpFoundation\Response;

/**
 * A link to one record in the customer panel, for one person and a while: a
 * download, or a page to upload to. The app adds the route, guards it, and gives
 * out links to it:
 *
 *     $panel->routes(fn () => CustomerLink::guard(
 *         Route::get('sites/{record}/backup', DownloadBackup::class)->name('sites.backup'), SiteResource::class, EntityAbility::View,
 *     ));
 *
 *     CustomerLink::to('sites.backup', $site, $user);
 *
 * It opens nothing by itself. Whoever follows it signs in, has to be the one it
 * was made for, and may do this with the record at that moment: the resource is
 * asked again. The route then has the record found that way, for a parameter
 * `Site $record` or as `$request->route('record')`. For all others, and once it
 * is over, it is a page that doesn't exist.
 *
 * @api
 */
final class CustomerLink
{
    /** How long one works, unless the app says otherwise. */
    public const MINUTES = 60;

    /** And at most: a week. */
    public const LONGEST = 7 * 24 * 60;

    /**
     * The route has a {record}. Laravel doesn't look it up: it would do so
     * before anybody signed in, and tell a guest which there are.
     *
     * @param  class-string<CustomerResource>  $resource
     */
    public static function guard(Route $route, string $resource, EntityAbility $ability): Route
    {
        return $route->middleware(self::class.":{$resource},{$ability->value}")->withoutMiddleware(SubstituteBindings::class);
    }

    /** @param  string  $route  its name, without "sunrice.customer." */
    public static function to(string $route, Model $record, Authenticatable $person, int $minutes = self::MINUTES): string
    {
        if ($minutes < 1 || $minutes > self::LONGEST) {
            throw new InvalidArgumentException('A link works for 1 to '.self::LONGEST.' minutes.');
        }
        $app = config('app.url');

        // On the app's own address: a request can claim to be for any other.
        return rtrim(is_string($app) ? $app : '', '/').URL::temporarySignedRoute('sunrice.'.CustomerPanelProvider::ID.'.'.$route, now()->addMinutes($minutes),
            ['record' => $record->getKey(), 'for' => Access::id($person)], absolute: false);
    }

    /**
     * @internal
     *
     * @param  Closure(Request): Response  $next
     * @param  class-string<CustomerResource>  $resource
     */
    public function handle(Request $request, Closure $next, string $resource, string $ability): Response
    {
        $user = $request->user();
        $route = $request->route();
        $isTheirs = $route instanceof Route && $user instanceof Authorizable && $request->hasValidRelativeSignature() && $request->query('for') == Access::id($user);

        $record = $isTheirs ? $resource::query()->whereKey($route->parameter('record'))->first() : null;
        // An entity that is not in use can be seen, but a link to it stops.
        $works = $record !== null && $record->getOriginal('inactive_reason') === null && $resource::can($user, $ability, $record);
        abort_unless($works, 404); // For all of it the same answer, and no 403: Sunrice Admin keeps the address of one.
        $route->setParameter('record', $record);

        return $next($request);
    }
}
