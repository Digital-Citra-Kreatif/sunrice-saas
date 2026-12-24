<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Route;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Sunrice\Admin\Ai\Tool;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Resource;
use Sunrice\Admin\Resources\Tables\Column;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Saas\BelongsToWorkspace;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Http\EnsureReady;
use Sunrice\Saas\Workspaces\EntityAbility;
use Workbench\App\Customer\NoteResource;
use Workbench\App\Customer\SiteResource;
use Workbench\App\Models\Note;
use Workbench\App\Models\Site;

/** What an app could forget. Each of these has to stop the app, or refuse. */
abstract class CarelessResource extends CustomerResource
{
    protected static string $model = Note::class;

    public static function form(Form $form): Form
    {
        return $form;
    }

    public static function table(Table $table): Table
    {
        return $table->columns([Column::make('title')]);
    }
}
final class WithoutScope extends CarelessResource
{
    protected static function allowed(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
    {
        return true;
    }
}
final class WithoutRule extends CarelessResource
{
    protected static function scope(Builder $query, Authenticatable $user): void
    {
        $query->where('user_id', $user->getAuthIdentifier());
    }
}
final class WithAnEmptyScope extends CarelessResource
{
    protected static function scope(Builder $query, Authenticatable $user): void {}

    protected static function allowed(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
    {
        return true;
    }
}
final class NotACustomerResource extends Resource
{
    protected static string $model = Site::class;

    public static function form(Form $form): Form
    {
        return $form;
    }

    public static function table(Table $table): Table
    {
        return $table;
    }

    public static function query(): Builder
    {
        return Site::query();
    }

    public static function can($user, string $ability, ?Model $record = null): bool
    {
        return true;
    }
}
final class Undeclared extends Model
{
    use BelongsToWorkspace;
}
final class OfAnUndeclaredEntity extends CarelessResource
{
    protected static string $model = Undeclared::class;
}

final class NotACustomerTool extends Tool
{
    public function handle(): Response
    {
        return $this->json(Site::query()->get());
    }
}
abstract class ToolOfTheTest extends CustomerTool
{
    protected function run(Request $request): Response
    {
        return $this->json([]);
    }
}
final class ToolWithoutScope extends ToolOfTheTest
{
    public static function resource(): string
    {
        return WithoutScope::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Update;
    }
}
final class UnmarkedReader extends ToolOfTheTest
{
    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }
}
#[IsReadOnly]
final class MarkedWriter extends ToolOfTheTest
{
    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Update;
    }
}
final class ToolThatDeletesForGood extends ToolOfTheTest
{
    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::ForceDelete;
    }
}
final class ToolThatDeletesWithoutATrash extends ToolOfTheTest
{
    public static function resource(): string
    {
        return NoteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Delete;
    }
}

/** An app with another customer panel: only one can have the id, so this takes the place of the workbench's. */
function customerPanel(Closure $configure): CustomerPanelProvider
{
    return new class(app(), $configure) extends CustomerPanelProvider
    {
        public function __construct($app, private Closure $configure)
        {
            parent::__construct($app);
        }

        protected function configure(Panel $panel): void
        {
            ($this->configure)($panel->path('shop'));
        }
    };
}

it('does not start with a resource that is not safe for customers', function (string $class, string $why) {
    $panel = customerPanel(fn (Panel $panel) => $panel->resources($class))->panel(Panel::make('customer'));

    expect(fn () => $panel->boot())->toThrow(LogicException::class, $why);
})->with([
    'any other resource' => [NotACustomerResource::class, 'it has to extend '.CustomerResource::class],
    'no scope()' => [WithoutScope::class, 'isn\'t an entity, so it needs a scope() of its own'],
    'no allowed()' => [WithoutRule::class, 'isn\'t an entity, so it needs an allowed() of its own'],
    'an entity nobody declared' => [OfAnUndeclaredEntity::class, 'isn\'t declared with Saas::entity()'],
]);

it('does not start with a tool that is not safe for customers', function (string $class, string $why) {
    $panel = customerPanel(fn (Panel $panel) => $panel->aiAccess()->tools($class))->panel(Panel::make('customer'));

    expect(fn () => $panel->boot())->toThrow(LogicException::class, $why);
})->with([
    'any other tool' => [NotACustomerTool::class, 'it has to extend '.CustomerTool::class],
    'one of a resource that is not safe' => [ToolWithoutScope::class, 'isn\'t an entity, so it needs a scope() of its own'],
    'one that does not say it only reads' => [UnmarkedReader::class, '"view" only reads, so mark it #[IsReadOnly]'],
    'one that says it only reads' => [MarkedWriter::class, '"update" changes something, so it isn\'t #[IsReadOnly]'],
    'one that deletes for good' => [ToolThatDeletesForGood::class, 'AI agents never delete for good'],
    'one that deletes what has no trash' => [ToolThatDeletesWithoutATrash::class, 'its model has no trash, so it would delete for good'],
]);

it('has no AI access unless the app asks for it', function () {
    expect(customerPanel(fn (Panel $panel) => $panel)->panel(Panel::make('customer'))->hasAiAccess())->toBeFalse();
});

it('shows nothing when a scope narrows nothing', function () {
    $ana = user('Ana');
    Note::query()->create(['user_id' => $ana->id, 'title' => 'Mine']);
    auth('account')->setUser($ana);

    expect(fn () => WithAnEmptyScope::query())->toThrow(LogicException::class, 'narrows nothing')
        ->and(WithoutRule::query()->count())->toBe(1);
});

it('keeps an orWhere() of the app between brackets', function () {
    [$ana, $ben] = [user('Ana'), user('Ben')];
    $bakery = workspaces()->create($ana, 'Bakery');
    $garage = workspaces()->create($ben, 'Garage');
    DB::transaction(fn () => [site('Mine', $bakery), site('Theirs', $garage)]);
    $class = new class extends CarelessResource
    {
        protected static string $model = Site::class;

        protected static function scope(Builder $query, Authenticatable $user): void
        {
            $query->where('name', 'Nothing')->orWhereNotNull('name');
        }
    };
    auth('account')->setUser($ana);

    expect($class::query()->pluck('name')->all())->toBe(['Mine']);
});

it('keeps it between brackets for what is no entity, and asks again when it runs', function () {
    [$ana, $ben] = [user('Ana'), user('Ben')];
    $mine = Note::query()->create(['user_id' => $ana->id, 'title' => 'Mine']);
    Note::query()->create(['user_id' => $ben->id, 'title' => 'Shared']);
    $theirs = Note::query()->create(['user_id' => $ben->id, 'title' => 'Theirs']);
    $class = new class extends CarelessResource
    {
        protected static function scope(Builder $query, Authenticatable $user): void
        {
            $query->where('user_id', $user->getAuthIdentifier())->orWhere('title', 'Shared');
        }
    };
    auth('account')->setUser($ana);
    expect($class::query()->count())->toBe(2)
        ->and($class::query()->whereKey($theirs->id)->exists())->toBeFalse()
        ->and($class::query()->whereKey($mine->id)->pluck('title')->all())->toBe(['Mine']);

    $query = $class::query();
    $ana->newQuery()->whereKey($ana->id)->update(['email_verified_at' => null]);
    expect($query->count())->toBe(0);
});

it('lets the app allow less than the role does, and never more', function () {
    [$ana, $ben] = [user('Ana'), user('Ben')];
    $bakery = workspaces()->create($ana, 'Bakery');
    $garage = workspaces()->create($ben, 'Garage');
    [$mine, $theirs] = DB::transaction(fn () => [site('Mine', $bakery), site('Theirs', $garage)]);
    $class = new class extends CarelessResource
    {
        protected static string $model = Site::class;

        protected static function allowed(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
        {
            return $ability !== EntityAbility::Delete;
        }
    };

    expect($class::can($ana, 'update', $mine))->toBeTrue()
        ->and($class::can($ana, 'delete', $mine))->toBeFalse()
        ->and($class::can($ana, 'update', $theirs))->toBeFalse()
        ->and($class::can($ana, 'something', $mine))->toBeFalse();
});

it('lets the app change neither who gets in nor how they sign in', function () {
    $panel = customerPanel(fn (Panel $panel) => $panel->guard('web')->access(fn (): bool => true)->accountUrls(signOut: '/out'))->panel(Panel::make('customer'));

    expect($panel->getGuard())->toBe('account')
        ->and($panel->allows(user('Not verified', ['email_verified_at' => null])))->toBeFalse()
        ->and($panel->allows(user('Ana')))->toBeTrue()
        ->and($panel->getAccountUrls())->toBe(['signOut' => url('/account/logout'), 'profile' => url('/account/profile')])
        ->and($panel->getMiddleware()[0])->toBe(EnsureReady::class);
});

it('is final where the rule is', function () {
    foreach ([[CustomerResource::class, 'query'], [CustomerResource::class, 'can'], [CustomerResource::class, 'restoreRecord'], [CustomerResource::class, 'forceDeleteRecord'], [CustomerPanelProvider::class, 'panel'], [CustomerPanelProvider::class, 'boot'], [CustomerTool::class, 'handle'], [CustomerTool::class, 'isReadOnly'], [CustomerTool::class, 'records'], [CustomerTool::class, 'find']] as [$class, $method]) {
        expect((new ReflectionMethod($class, $method))->isFinal())->toBeTrue("{$class}::{$method}()");
    }
    expect((new ReflectionProperty(CustomerPanelProvider::class, 'id'))->isFinal())->toBeTrue();
});

it('is not there in single tenant: no route, menu item, text or query', function () {
    $this->deploy();
    $routes = array_filter(Route::getRoutes()->getRoutes(), fn ($route): bool => str_starts_with((string) $route->getName(), 'sunrice.customer.') || str_starts_with($route->uri(), 'app'));
    expect($routes)->toBe([]);

    DB::enableQueryLog();
    $this->get('/app')->assertNotFound();
    $this->get('/app/sites')->assertNotFound();
    expect(array_filter(DB::getQueryLog(), fn (array $query): bool => str_contains($query['query'], 'saas_')))->toBe([])
        ->and(__('Your workspace is ready.', locale: 'id'))->toBe('Your workspace is ready.');
});

it('answers 503 on every page until it is set up, before it looks at who asks', function () {
    orphan('From before');
    foreach (Route::getRoutes()->getRoutes() as $route) {
        if (str_starts_with((string) $route->getName(), 'sunrice.customer.') && $route->getName() !== 'sunrice.customer.ai.mcp') { // Its tools say it: ToolsTest.
            $this->call($route->methods()[0], '/'.preg_replace('/\{\w+}/', '1', $route->uri()))->assertStatus(503);
        }
    }
});
