<?php

declare(strict_types=1);

use Illuminate\Support\Arr;
use Sunrice\Saas\Support\Form;
use Symfony\Component\Finder\Finder;
use Symfony\Component\Finder\SplFileInfo;

/** The start of every call that is given a text to say. "activity: " and a verb is how the activity log says what was done. */
const SAYS = '(?:\b__|\bt|\$say)\(|->(?:label|short|confirm|title|group|named|subject|greeting|line|action)\(|settingsPage\(\'\w+\', |Permission::make\([^,]+, ';

/** Between quotes. */
const TEXT = "'((?:[^'\\\\]|\\\\.)*)'";

/** What nobody translates. */
const NAMES = ['Midtrans', 'JPG', 'PNG'];

/** @return Iterator<string, SplFileInfo> */
function sources(string ...$names): Iterator
{
    return Finder::create()->files()->in([__DIR__.'/../../src', __DIR__.'/../../resources'])->notPath('Testing')->name($names)->getIterator();
}

/**
 * Every text a page, a mail or an error of the package says: what stands
 * first in such a call, each of them when it is a choice of several.
 *
 * @return list<string>
 */
function saidTexts(): array
{
    $said = [];
    foreach (sources('*.php', '*.ts', '*.tsx') as $file) {
        $code = $file->getContents();
        preg_match_all('/'.SAYS.'/', $code, $calls, PREG_OFFSET_CAPTURE);
        foreach ($calls[0] as [$call, $at]) {
            $said = [...$said, ...firstTexts(substr($code, $at + strlen($call), 2000))];
        }
        preg_match_all('/->record\(([^,]+), [^,)]+,/', $code, $actions);
        foreach ($actions[1] as $action) {
            preg_match_all('/(?<!=== )'.TEXT.'/', $action, $verbs);
            $said = [...$said, ...array_map(fn (string $verb): string => "activity: {$verb}", $verbs[1])];
        }
    }

    return array_values(array_unique($said));
}

/** @return list<string> the texts in the code until the first comma or bracket that isn't inside of them */
function firstTexts(string $code): array
{
    $texts = [];
    $depth = 0;
    while (preg_match('/\G[^\'()\[\]{},]*(?:'.TEXT.'|[()\[\]{},])/', $code, $match)) {
        $end = substr($match[0], -1);
        // What is compared with is no text: `$interval === 'year' ? 'a year' : 'a month'`.
        if (isset($match[1]) && $depth === 0 && ! preg_match('/[=!]==\s*\'/', $match[0])) {
            $texts[] = stripslashes($match[1]);
        }
        if ($end === ',' && $depth === 0) {
            break;
        }
        $depth += match ($end) {
            '(', '[', '{' => 1, ')', ']', '}' => -1, default => 0
        };
        if ($depth < 0) {
            break;
        }
        $code = substr($code, strlen($match[0]));
    }

    return $texts;
}

/** @return list<string> what is on a page, or in an answer, without going through a translation */
function bareTexts(): array
{
    $bare = [];
    foreach (sources('*.tsx') as $file) {
        $code = (string) preg_replace('~/\*.*?\*/|(?<!:)//[^\n]*~s', '', $file->getContents());
        preg_match_all('/(?<!=)>\s*([A-Z][^<>{}]*?)\s*[<{]|\b(?:title|label|help|description|placeholder|alt|action|empty|aria-label)=(?:"|\{[\'`])([^"\'`$]*[A-Za-z][^"\'`$]*)["\'`]/', $code, $matches, PREG_SET_ORDER);
        $bare = [...$bare, ...array_map(fn (array $match): string => $match[2] ?? $match[1], $matches)];
    }
    foreach (sources('*.php') as $file) {
        preg_match_all('/(?:->with\(\'(?:success|error)\', |abort(?:_if|_unless)?\((?:[^\'()]*, )?|withMessages\(\[\'\w+\' => )'.TEXT.'/', $file->getContents(), $matches);
        $bare = [...$bare, ...$matches[1]];
    }

    return array_values(array_diff($bare, NAMES));
}

/** @return array<string, string> */
function indonesian(string $directory): array
{
    return json_decode((string) file_get_contents("{$directory}/lang/id.json"), true, flags: JSON_THROW_ON_ERROR);
}

it('says everything in Indonesian too, with the same values in it', function () {
    $ours = indonesian(__DIR__.'/../..');
    $all = [...indonesian(__DIR__.'/../../vendor/sunrice/admin'), ...$ours];
    // How the log says it when it has no words of its own for an action.
    $has = fn (string $text): bool => isset($all[$text]) || isset($all[str_replace('activity: ', '', $text)]);

    // Those with :: are of Sunrice Account, which has them in both languages. An empty one says nothing.
    $said = array_filter(saidTexts(), fn (string $text): bool => $text !== '' && ! str_starts_with($text, 'account::') && ! str_starts_with($text, 'validation.'));
    expect(count($said))->toBeGreaterThan(700)
        ->and(array_values(array_filter($said, fn (string $text): bool => ! $has($text))))->toBe([])
        ->and(bareTexts())->toBe([]);

    $values = function (string $text): array {
        preg_match_all('/:[a-z]+/i', $text, $names);
        $names = array_map(strtolower(...), $names[0]);
        sort($names);

        return $names;
    };
    foreach ($ours as $english => $text) {
        // The format of a date is for a program.
        $wanted = str_contains($english, 'match the format') ? [':attribute'] : $values($english);
        expect($values($text))->toBe($wanted, $english);
    }
});

it('says what is wrong in a form in Indonesian too, and leaves the words of the app', function () {
    $this->deploy(multiTenant: true);
    app()->setLocale('en');
    $english = Arr::flatten(Form::messages());
    expect($english)->toContain('The :attribute field is required.');
    app()->setLocale('id');
    expect(array_intersect(Arr::flatten(Form::messages()), $english))->toBe([]);
    config(['sunrice-admin.locale' => 'id', 'sunrice-admin.locales' => ['en' => 'English', 'id' => 'Indonesia']]);
    $this->actingAs(staff('Rina', 'saas.products.create'))->post('/admin/saas/products', productForm(['name' => '', 'monthly' => -1]))
        ->assertSessionHasErrors(['name' => 'Nama wajib diisi.', 'monthly' => 'Harga minimal 0.']);

    app('translator')->addLines(['validation.required' => 'Harus ada: :attribute'], 'id');
    expect(Form::messages()['required'])->toBe('Harus ada: :attribute');
});

it('names no command on the dashboard of staff, who can\'t run one', function () {
    preg_match_all('/__\('.TEXT.'/', (string) file_get_contents(__DIR__.'/../../src/SaasPlugin.php'), $notices);
    expect(count($notices[1]))->toBeGreaterThan(10)
        ->and(array_values(array_filter($notices[1], fn (string $text): bool => (bool) preg_match('/artisan|composer|saas:|scheduler|log\b/', $text))))->toBe([]);
});

it('keeps invoice, plan and workspace labels distinct in the shared dictionary', function () {
    $words = indonesian(__DIR__.'/../..');
    expect($words)->toMatchArray([
        'Invoice number' => 'Nomor invoice',
        'Enabled' => 'Aktif',
        'For sale' => 'Dijual',
        'Updated' => 'Diperbarui',
        'Members' => 'Anggota',
        'Active' => 'Aktif',
        'Copied' => 'Disalin',
        'Deleted.' => 'Dihapus.',
        'Nothing was changed.' => 'Tidak ada yang diubah.',
        'Payment recorded.' => 'Pembayaran dicatat.',
        'Switch off' => 'Matikan',
    ]);
    expect(array_intersect(['Number', 'On', 'Sold', 'Changed', 'People', 'Running'], array_keys($words)))->toBe([]);
});
