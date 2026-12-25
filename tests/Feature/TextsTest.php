<?php

declare(strict_types=1);

use Symfony\Component\Finder\Finder;

/** @return list<string> every text a page, a mail or an error of the package says */
function saidTexts(): array
{
    $text = "'((?:[^'\\\\]|\\\\.)*)'";
    $calls = '(?:\b__|\bt)\(|->(?:label|confirm|title|group|named)\(|settingsPage\(\'\w+\', |Permission::make\([^,]+, ';
    $said = [];
    foreach (Finder::create()->files()->in([__DIR__.'/../../src', __DIR__.'/../../resources'])->name(['*.php', '*.ts', '*.tsx']) as $file) {
        preg_match_all("/(?:{$calls}){$text}/", $file->getContents(), $matches);
        $said = [...$said, ...array_map(stripslashes(...), $matches[1])];
    }

    return array_values(array_unique($said));
}

/** @return array<string, string> */
function indonesian(string $directory): array
{
    return json_decode((string) file_get_contents("{$directory}/lang/id.json"), true, flags: JSON_THROW_ON_ERROR);
}

it('says everything in Indonesian too, with the same values in it', function () {
    $ours = indonesian(__DIR__.'/../..');
    $all = [...indonesian(__DIR__.'/../../vendor/sunrice/admin'), ...$ours];

    // Those with :: are of Sunrice Account, which has them in both languages.
    expect(count(saidTexts()))->toBeGreaterThan(200)
        ->and(array_values(array_filter(saidTexts(), fn (string $text): bool => ! isset($all[$text]) && ! str_starts_with($text, 'account::'))))->toBe([]);

    $values = function (string $text): array {
        preg_match_all('/:[a-z]+/', $text, $names);
        sort($names[0]);

        return $names[0];
    };
    foreach ($ours as $english => $text) {
        expect($values($text))->toBe($values($english), $english);
    }
});
