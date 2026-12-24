<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\CustomerLink;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Role;
use Workbench\App\Models\Site;

/** Shows fewer than the person may see. */
final class PublishedSites extends CustomerResource
{
    protected static string $model = Site::class;

    protected static function scope(Builder $query, Authenticatable $user): void
    {
        $query->where('name', '!=', 'Draft');
    }

    public static function form(Form $form): Form
    {
        return $form;
    }

    public static function table(Table $table): Table
    {
        return $table;
    }
}
final class PanelWithPublishedSites extends CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->resources(PublishedSites::class)
            ->routes(function (): void {
                CustomerLink::guard(Route::get('sites/{record}/page', fn (Site $record) => $record->name)->name('sites.page'), PublishedSites::class, EntityAbility::View);
                CustomerLink::guard(Route::get('sites/{record}/clear', fn (Site $record) => "Cleared {$record->name}")->name('sites.clear'), PublishedSites::class, EntityAbility::Delete);
            });
    }
}

/** The backup of a site, which the workbench gives out as a link. */
beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => null, 'sites' => null]]);
    [$this->olga, $this->adi, $this->ben] = [user('Olga'), user('Adi'), user('Ben')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    workspaces()->create($this->ben, 'Garage');
    $this->adiRow = admit($this->adi, $this->bakery, Role::Admin);
    $this->one = DB::transaction(fn () => site('One', $this->bakery));
    $this->link = CustomerLink::to('sites.backup', $this->one, $this->adi);
    $this->follow = fn ($user, ?string $link = null) => $this->actingAs($user->fresh(), 'account')->get($link ?? $this->link);
});

it('gives the person it was made for the record, as often as they like for an hour', function () {
    ($this->follow)($this->adi)->assertOk()->assertSee('Backup of One');
    $this->travel(59)->minutes();
    ($this->follow)($this->adi)->assertOk();
    $this->travel(2)->minutes();
    ($this->follow)($this->adi)->assertNotFound();
});

it('is to anyone else a page that does not exist', function () {
    admit($mia = user('Mia'), $this->bakery);
    foreach ([$this->ben, $mia, $this->olga] as $other) { // Also one who may open the same record.
        $page = ($this->follow)($other)->assertNotFound();
        expect($page->getContent())->not->toContain('One')->not->toContain('Bakery')->not->toContain('Adi');
    }
});

it('sends a guest to sign in and then back, whether it exists or not', function () {
    $answers = array_map(fn (string $link): array => [$this->get($link)->status(), $this->get($link)->headers->get('Location')], [$this->link, str_replace("/{$this->one->id}/", '/999/', $this->link)]);
    expect($answers[0])->toBe($answers[1])->and($answers[0][0])->toBe(302)->and($answers[0][1])->toContain('/account/');

    $this->get($this->link);
    expect(json_encode(session()->all(), JSON_UNESCAPED_SLASHES))->toContain(parse_url($this->link, PHP_URL_QUERY));
});

it('is for this record, this person and this time, and nothing in it can be changed', function (Closure $change) {
    $two = DB::transaction(fn () => site('Two', $this->bakery));
    expect($changed = $change($this->link, $two->id, $this->olga->id))->not->toBe($this->link);
    ($this->follow)($this->adi, $changed)->assertNotFound();
    ($this->follow)($this->olga, $changed)->assertNotFound();
})->with([
    'the record' => [fn (string $link, int $two) => preg_replace('#/\d+/backup#', "/{$two}/backup", $link)],
    'the person' => [fn (string $link, int $two, int $olga) => preg_replace('/for=\d+/', "for={$olga}", $link)],
    'the time' => [fn (string $link) => preg_replace('/expires=\d/', 'expires=9', $link)],
    'the signature' => [fn (string $link) => substr($link, 0, -4).'0000'],
    'without a signature' => [fn (string $link) => strtok($link, '?')],
    'something added' => [fn (string $link) => "{$link}&for[]=1"],
]);

it('stops when the person may not do this any more, or it is not in use', function (Closure $stop) {
    ($this->follow)($this->adi)->assertOk();
    $stop->call($this, $this);
    $answer = ($this->follow)($this->adi);
    expect($answer->status())->toBeIn([302, 404])->and($answer->getContent())->not->toContain('Backup');
})->with([
    'removed' => [fn ($test) => workspaces()->remove($test->olga, $test->bakery, $test->adiRow)],
    'locked' => [fn ($test) => app(AccountGuard::class)->lock($test->adi)],
    'not verified' => [fn ($test) => $test->adi->update(['email' => 'other@example.com'])],
    'switched off' => [fn ($test) => inactive($test->one, 'choice')],
    'with its workspace' => [fn ($test) => app(Activation::class)->switchOff($test->olga, $test->bakery)],
    'in the trash' => [fn ($test) => $test->one->delete()],
    'single tenant' => [fn ($test) => $test->deploy(multiTenant: false)],
]);

it('is only to what the resource shows', function () {
    $this->customerPanel = PanelWithPublishedSites::class;
    $this->deploy(multiTenant: true);
    $link = CustomerLink::to('sites.page', $this->one, $this->adi);
    ($this->follow)($this->adi, $link)->assertOk()->assertSee('One');
    $this->one->update(['name' => 'Draft']);
    ($this->follow)($this->adi, $link)->assertNotFound();
});

it('stops with the role that may do this', function () {
    $this->customerPanel = PanelWithPublishedSites::class;
    $this->deploy(multiTenant: true);
    $link = CustomerLink::to('sites.clear', $this->one, $this->adi);
    ($this->follow)($this->adi, $link)->assertOk()->assertSee('Cleared One');
    workspaces()->changeRole($this->olga, $this->bakery, $this->adiRow, Role::Member); // Who still sees it.
    ($this->follow)($this->adi, $link)->assertNotFound();
});

it('is on the address of the app, whatever the request says, and for a week at most', function () {
    config(['app.url' => 'https://app.example']);
    $this->get('http://evil.example/app');
    expect(CustomerLink::to('sites.backup', $this->one, $this->adi))->toStartWith("https://app.example/app/sites/{$this->one->id}/backup?")
        ->and(CustomerLink::to('sites.backup', $this->one, $this->adi, CustomerLink::LONGEST))->toBeString()
        ->and(fn () => CustomerLink::to('sites.backup', $this->one, $this->adi, CustomerLink::LONGEST + 1))->toThrow(InvalidArgumentException::class)
        ->and(fn () => CustomerLink::to('sites.backup', $this->one, $this->adi, 0))->toThrow(InvalidArgumentException::class);
});

it('is never in the activity log', function () {
    ($this->follow)($this->ben)->assertNotFound();
    $this->get('/app/workspaces/999');
    expect(Activity::query()->get()->toJson())->not->toContain('signature')->not->toContain('backup');
});
