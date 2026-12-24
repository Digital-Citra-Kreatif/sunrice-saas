<?php

declare(strict_types=1);

use App\Models\Site;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\CustomerLink;
use Sunrice\Saas\Workspaces\Workspace;

/*
 * The code of the README, run as it stands: whoever copies it has an app that
 * works, and a test that passes.
 */

/** @return array<string, list<string>> the files in it, by path, each as often as it is there */
function readmeFiles(): array
{
    preg_match_all('/^```php\n<\?php\n\/\/ (\S+)\n(.*?)^```$/ms', (string) file_get_contents(__DIR__.'/../../README.md'), $found, PREG_SET_ORDER);
    $files = [];
    foreach ($found as [, $path, $code]) {
        $files[$path][] = $code;
    }

    return $files;
}

/**
 * Its app, with the customer panel as it is there first, or last.
 *
 * @return class-string the test in it: all of it with the last, which has all of the first, and as a few people with the first
 */
function readmeApp(bool $complete): string
{
    $files = readmeFiles();
    if (! class_exists('App\Models\Site', false)) {
        eval('namespace Tests; abstract class TestCase {}'); // The one of the app, that starts it: that is done here.
        [$first, $last] = $files['app/Providers/CustomerPanelProvider.php'];
        $files['app/Providers/CustomerPanelProvider.php'] = [$first, str_replace('class CustomerPanelProvider', 'class CompletePanelProvider', $last)];
        $test = $files['tests/Feature/WorkspacesTest.php'][0];
        $files['tests/Feature/WorkspacesTest.php'][] = str_replace(['class WorkspacesTest', '->assertIsolated()'], ['class QuickWorkspacesTest', "->only(['*'], ['the owner', 'a member', 'the owner of another workspace'])->assertIsolated()"], $test);
        foreach (['app/Models', 'app/Customer', 'app/Ai', 'app/Providers', 'tests/Feature'] as $folder) {
            foreach (array_filter($files, fn (string $path): bool => dirname($path) === $folder, ARRAY_FILTER_USE_KEY) as $codes) {
                array_map(fn (string $code) => eval($code), $codes);
            }
        }
    }
    [$admin, $app, $customer] = eval($files['bootstrap/providers.php'][0]);
    test()->deployAnother($complete ? 'App\Providers\CompletePanelProvider' : $customer, $app, adminPanel: $admin);

    return $complete ? 'Tests\Feature\WorkspacesTest' : 'Tests\Feature\QuickWorkspacesTest';
}

it('has the table that these tests have', function () {
    $sql = fn (object $migration): array => array_column(DB::pretend(fn () => $migration->up()), 'query');

    expect($sql(eval(readmeFiles()['database/migrations/…_create_sites_table.php'][0])))
        ->toBe($sql(require __DIR__.'/../../workbench/database/migrations/2030_01_01_000000_create_sites_table.php'));
});

it('has an app whose own test passes', function (bool $complete) {
    (new (readmeApp($complete)))->test_nobody_reaches_another_workspace();
})->with(['with the first panel' => false, 'with a tool and a link too' => true])->group('isolation', 'examples');

it('has a customer who makes a workspace first, and then what goes in it', function () {
    readmeApp(complete: true);
    $this->actingAs($ana = user('Ana'), 'account')->get('/app')->assertOk();
    $this->get('/app/sites')->assertForbidden();
    $this->post('/app/workspaces', ['name' => 'Bakery'])->assertSessionHasNoErrors();
    $this->get('/app/sites')->assertOk();
    $this->post('/app/sites', ['name' => 'Our site'])->assertSessionHasNoErrors();

    $site = Site::query()->sole();
    expect($site->workspace_id)->toBe(Workspace::query()->sole()->id);
    $this->get(CustomerLink::to('sites.backup', $site, $ana, minutes: 30))->assertOk()->assertExactJson(['name' => 'Our site']);
});

it('has staff who see the staff screens', function () {
    readmeApp(complete: false);
    $this->actingAs(staff('Sari', 'saas.customers.view'))->get('/admin/saas/customers')->assertOk();
});
