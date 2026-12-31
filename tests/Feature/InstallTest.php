<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\ProofFiles;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\SaasServiceProvider;
use Sunrice\Saas\Workspaces\OwnerStays;
use Workbench\App\Models\User;

/*
 * What an app has around the package: another package that is old, cached
 * routes, a config file of its own, and people from before.
 */

/** What a command says, and whether it succeeded. */
function readiness(string $command): array
{
    $status = Artisan::call($command);

    return [preg_replace('/\s+/', ' ', Artisan::output()), $status === 0];
}

/** A user that goes to the trash first. */
final class UserWithTrash extends User
{
    use SoftDeletes;

    protected $table = 'users';
}

describe('an old Sunrice Account', function () {
    it('is refused by Composer, from the same version on', function () {
        $composer = json_decode((string) file_get_contents(__DIR__.'/../../composer.json'), true);

        expect($composer['conflict'])->toBe(['sunrice/account' => '<'.Readiness::NEEDS_ACCOUNT])->and(app(Readiness::ACCOUNT))->toBeString();
    });

    it('is one with a lower number', function (?string $version, bool $isOld) {
        app()->instance(Readiness::ACCOUNT, $version);

        expect(Readiness::hasOldAccount())->toBe($isOld);
    })->with([['0.3.15.0', true], ['0.3.9.0', true], ['0.3.16.0', false], ['0.4.0.0', false], ['dev-main', false], [null, false]]);

    it('stops saas:on before the app is turned on, or set up', function () {
        user('Olga');
        DB::table('sites')->insert(['name' => 'A']);

        foreach ([false, true] as $multiTenant) {
            $this->deploy($multiTenant);
            app()->instance(Readiness::ACCOUNT, '0.3.15.0');
            foreach (['', ' --dry-run'] as $dry) {
                [$said, $ok] = readiness("saas:on --owner=olga@example.com{$dry}");
                expect($ok)->toBeFalse()->and($said)->toContain('composer update sunrice/saas sunrice/account', 'Nothing was changed.')
                    ->and(DB::table('saas_workspaces')->count())->toBe(0);
            }
        }
    });

    it('lets an app go on that has customers, and tells staff and saas:on', function () {
        $this->deploy(multiTenant: true);
        workspaces()->create($olga = user('Olga'), 'Bakery');
        $sari = staff('Sari', 'saas.workspaces.view');
        expect(notice($sari))->toBeNull();
        app()->instance(Readiness::ACCOUNT, '0.3.15.0');

        [$said, $ok] = readiness('saas:on');
        expect($ok)->toBeTrue()->and($said)->toContain('composer update sunrice/saas sunrice/account', 'Ready: this app is multi-tenant.')
            ->and(notice($sari))->toContain('needs Sunrice Account 0.3.16 or newer', 'Ask your developer');
        $this->actingAs($olga, 'account')->get('/app')->assertOk();
    });
});

it('isn\'t ready while the routes are those of single tenant', function () {
    $cached = Route::getRoutes();
    $this->deploy(multiTenant: true);
    $now = Route::getRoutes();
    Route::setRoutes($cached);

    [$said, $ok] = readiness('saas:on');
    expect($ok)->toBeFalse()->and($said)->toContain('php artisan optimize', 'Nothing was changed.')->not->toContain('Ready');

    Route::setRoutes($now);
    expect(readiness('saas:on')[1])->toBeTrue();
});

it('has every setting that the config file of the app leaves out', function () {
    config(['sunrice-saas' => ['proofs' => ['disk' => 'private'], 'contact' => 'help@example.com']]);
    (new SaasServiceProvider(app()))->register();

    expect(config('sunrice-saas.proofs'))->toBe(['disk' => 'private', 'max_kilobytes' => 5120])
        ->and(ProofFiles::kilobytes())->toBeGreaterThan(0)
        ->and(config('sunrice-saas.contact'))->toBe('help@example.com')
        ->and(config('sunrice-saas.currency'))->toBe('IDR')
        ->and(array_values(ServiceProvider::pathsToPublish(SaasServiceProvider::class, 'saas-config')))->toBe([config_path('sunrice-saas.php')]);
});

describe('deleting somebody in single tenant', function () {
    beforeEach(function () {
        $this->artisan('migrate')->assertSuccessful();
        $this->olga = user('Olga');
        $this->actingAs(user('Sari')->assignRole('super-admin'));
        $this->own = fn () => DB::table('saas_workspaces')->insert(['owner_id' => $this->olga->id, 'name' => 'Bakery', 'slug' => 'bakery']);
    });

    it('says why not and what to do, in the language of the panel, when the database would refuse', function (string $locale, string $why) {
        ($this->own)();
        config(['sunrice-admin.locale' => $locale]);

        $this->post("/admin/users/{$this->olga->id}/actions/delete", ['content' => 'keep'])->assertRedirect()->assertSessionHasErrors(['user' => $why]);
        $this->post('/admin/users/bulk', ['action' => 'delete', 'ids' => [$this->olga->id], 'content' => 'keep'])->assertSessionHasErrors(['user' => $why]);
        expect($this->olga->fresh())->not->toBeNull();
    })->with([
        'English' => ['en', 'Olga has workspaces, a plan or invoices from when this app was multi-tenant. Those are kept, so this account can\'t be deleted. Lock it instead.'],
        'Indonesian' => ['id', 'Akun Olga tidak bisa dihapus karena workspace, paket, atau invoice-nya dari mode multi-tenant harus disimpan. Kunci akunnya sebagai gantinya.'],
    ]);

    it('goes on for everybody else', function () {
        $this->post("/admin/users/{$this->olga->id}/actions/delete", ['content' => 'keep'])->assertSessionHasNoErrors();
        expect($this->olga->fresh())->toBeNull();
    });

    it('leaves the trash alone, and speaks when they go for good', function () {
        ($this->own)();
        config(['auth.providers.users.model' => UserWithTrash::class]);
        $olga = (new UserWithTrash)->newQueryWithoutScopes()->findOrFail($this->olga->id);

        OwnerStays::deleting($olga);
        $olga->deleting(OwnerStays::deleting(...));
        expect(fn () => $olga->forceDelete())->toThrow(ValidationException::class, 'Lock it instead');
    });
});
