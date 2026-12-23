<?php

declare(strict_types=1);

use Symfony\Component\Finder\Finder;

arch('every file declares strict types')
    ->expect('Sunrice\Saas')
    ->toUseStrictTypes();

arch('works without the packages that are optional')
    ->expect('Sunrice\Saas')
    ->not->toUse(['Sunrice\Account', 'Sunrice\Cms', 'Sunrice\Commerce']);

arch('no debugging left behind')
    ->expect(['dd', 'dump', 'ray', 'var_dump'])
    ->not->toBeUsed();

it('reads the mode in one place', function () {
    $files = Finder::create()->files()->in(__DIR__.'/../../src')->contains('/multi_tenant/i');

    expect(array_map(fn (SplFileInfo $file): string => $file->getFilename(), array_values(iterator_to_array($files))))->toBe(['Saas.php']);
});

it('does not offer the staff plugin to sunrice:install, which would add it in single tenant too', function () {
    $composer = json_decode((string) file_get_contents(__DIR__.'/../../composer.json'), true);

    expect($composer['extra']['laravel'])->not->toHaveKey('sunrice-plugins');
});
