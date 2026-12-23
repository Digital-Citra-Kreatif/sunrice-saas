<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Session;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\Http\Customer\EnsureVerified;
use Sunrice\Saas\SaasServiceProvider;
use Sunrice\Saas\Testing\PanelIsolation;
use Sunrice\Saas\Workspaces\OwnerStays;
use Symfony\Component\Finder\Finder;

arch('every file declares strict types')
    ->expect('Sunrice\Saas')
    ->toUseStrictTypes();

arch('works without the packages that are optional')
    ->expect('Sunrice\Saas')
    ->not->toUse(['Sunrice\Account', 'Sunrice\Cms', 'Sunrice\Commerce'])
    ->ignoring([CustomerPanelProvider::class, CustomerResource::class, EnsureVerified::class, PanelIsolation::class, // The customer panel, which needs Account.
        SaasServiceProvider::class, OwnerStays::class]); // These only name an event of it, which nobody sends without it.

arch('access is read from the database every time, and never from the Gate, where super admins may do everything')
    ->expect('Sunrice\Saas\Workspaces')
    ->not->toUse([Cache::class, Session::class, Gate::class, 'cache', 'session']);

arch('no debugging left behind')
    ->expect(['dd', 'dump', 'ray', 'var_dump'])
    ->not->toBeUsed();

it('reads the mode in one place', function () {
    $files = Finder::create()->files()->in(__DIR__.'/../../src')->contains('/multi_tenant[\'"]/i');

    expect(array_map(fn (SplFileInfo $file): string => $file->getFilename(), array_values(iterator_to_array($files))))->toBe(['Saas.php']);
});

it('does not offer the staff plugin to sunrice:install, which would add it in single tenant too', function () {
    $composer = json_decode((string) file_get_contents(__DIR__.'/../../composer.json'), true);

    expect($composer['extra']['laravel'])->not->toHaveKey('sunrice-plugins');
});
