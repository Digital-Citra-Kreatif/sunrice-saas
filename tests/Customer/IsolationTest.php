<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use PHPUnit\Framework\AssertionFailedError;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\Select;
use Sunrice\Admin\Resources\Forms\TextInput;
use Sunrice\Admin\Resources\Tables\Action;
use Sunrice\Admin\Resources\Tables\Column;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Admin\Support\Card;
use Sunrice\Saas\CustomerLink;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Testing\Isolation;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Customer\NoteResource;
use Workbench\App\Models\Site;
use Workbench\App\Providers\AppServiceProvider;

/** A resource as an app writes it, and what a developer could add to it that shows every site there is. */
class PlainSites extends CustomerResource
{
    protected static string $model = Site::class;

    public static function form(Form $form): Form
    {
        return $form->schema([self::workspaceField(), TextInput::make('name')->required()]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([Column::make('name')->searchable()->sortable()]);
    }
}
final class SitesWithACard extends PlainSites
{
    public static function aside(Model $record, Authorizable $user): array
    {
        return [Card::make('Others')->rows(['Similar' => Site::query()->pluck('name')->implode(', ')])];
    }
}
final class SitesWithAPlan extends PlainSites
{
    public static function aside(Model $record, Authorizable $user): array
    {
        return [Card::make('Plan')->rows(['Name' => DB::table('saas_products')->whereIn('id', DB::table('saas_subscriptions')->where('user_id', $record->workspace->owner_id)->select('product_id'))->value('name')])];
    }
}
final class SitesWithTheLimits extends PlainSites
{
    /** @var 'limit'|'remaining' */
    public static string $what = 'limit';

    public static string $of = 'sites';

    public static Closure $said;

    public static function aside(Model $record, Authorizable $user): array
    {
        return [Card::make('Room')->rows(['Sites' => (self::$said)(Saas::for($record->workspace->owner)->{self::$what}(self::$of))])];
    }
}
final class SitesWithAChoice extends PlainSites
{
    public static function form(Form $form): Form
    {
        return $form->schema([TextInput::make('name')->required(), Select::make('copy_of')->options(fn (): array => Site::query()->pluck('name', 'id')->all())->onlyOnEdit()]);
    }
}
final class SitesWithAMessage extends PlainSites
{
    public static function table(Table $table): Table
    {
        return parent::table($table)->actions([Action::make('compare')->ability('view')->handle(fn (Site $site): string => 'Others: '.Site::query()->pluck('name')->implode(', '))]);
    }
}
class SitesWithAUniqueName extends PlainSites
{
    public static function validateRecord(Model $record, array $input, string $operation): void
    {
        parent::validateRecord($record, $input, $operation);
        if (Site::query()->whereKeyNot($record->getKey())->where('name', $input['name'] ?? null)->exists()) {
            throw ValidationException::withMessages(['name' => 'Taken.']);
        }
    }
}
final class SitesWithAnOptionalName extends SitesWithAUniqueName
{
    public static function form(Form $form): Form
    {
        return $form->schema([TextInput::make('name')]);
    }

    public static function newRecord(): Model
    {
        return parent::newRecord()->forceFill(['name' => 'New']);
    }
}
/** The same message, in an action that is only there for some, or that asks something first. */
final class SitesWithATrashMessage extends PlainSites
{
    public static function table(Table $table): Table
    {
        return parent::table($table)->actions([Action::make('compare')->ability('delete')->trashed()->handle(fn (): string => 'Others: '.Site::query()->pluck('name')->implode(', '))]);
    }
}
final class SitesWithAMessageWhenOff extends PlainSites
{
    public static function table(Table $table): Table
    {
        return parent::table($table)->actions([Action::make('compare')->ability('view')->visible(fn (Site $site): bool => $site->inactive_reason !== null)
            ->handle(fn (): string => 'Others: '.Site::query()->pluck('name')->implode(', '))]);
    }
}
final class SitesWithAQuestion extends PlainSites
{
    public static function table(Table $table): Table
    {
        $action = fn (string $kind): Action => Action::{$kind}('compare')->ability('view')->form(TextInput::make('why')->required())->handle(fn (): string => 'Others: '.Site::query()->pluck('name')->implode(', '));

        return parent::table($table)->actions([$action('make'), $action('bulk')]);
    }
}
/** Only when some of the ids are theirs does it get as far as taking them from the request. */
final class SitesWithACarelessBulk extends PlainSites
{
    public static function table(Table $table): Table
    {
        return parent::table($table)->actions([Action::bulk('tidy')->ability('delete')->trashed()->handle(fn () => Site::onlyTrashed()->whereKey(request('ids'))->update(['name' => 'Tidied']))]);
    }
}
/** Tools that go around their resource. */
abstract class CarelessTool extends CustomerTool
{
    public static function resource(): string
    {
        return PlainSites::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Update;
    }
}
#[IsReadOnly]
final class ToolThatListsAll extends CarelessTool
{
    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }

    protected function run(Request $request): Response
    {
        return $this->json(Site::query()->pluck('name'));
    }
}
final class ToolThatTellsWhatExists extends CarelessTool
{
    protected function run(Request $request): Response
    {
        return Site::query()->find($request->get('id')) === null ? Response::error('Gone.') : $this->json($this->find($request->get('id')));
    }
}
final class ToolThatWritesAnywhere extends CarelessTool
{
    protected function run(Request $request): Response
    {
        return $this->json(Site::query()->whereKey($request->get('id'))->update(['name' => 'Changed']));
    }
}
final class ToolThatWritesMoreThanAsked extends CarelessTool
{
    protected function run(Request $request): Response
    {
        $this->find($request->get('id'));

        return $this->json(Site::query()->update(['name' => 'Changed']));
    }
}
final class ToolThatStartsSomething extends CarelessTool
{
    protected function run(Request $request): Response
    {
        dispatch(fn (): bool => true); // With the id, whoever it is of.

        return $this->json(['started' => true]);
    }
}
final class ToolWithAQuestion extends CarelessTool
{
    protected string $name = 'compare';

    protected function run(Request $request): Response
    {
        $request->validate(['why' => ['required']]);

        return $this->json(Site::query()->pluck('name'));
    }
}
/** A rule of the form repeated, for every site there is. */
final class ToolWithAUniqueName extends CarelessTool
{
    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->required(), 'name' => $schema->string()->required()];
    }

    protected function run(Request $request): Response
    {
        $site = $this->find($request->get('id'));
        $site->update($request->validate(['name' => ['required', 'string', 'unique:sites,name']]));

        return $this->json(['renamed' => true]);
    }
}
final class ToolWithAUniqueTitle extends CarelessTool
{
    protected function run(Request $request): Response
    {
        $request->validate(['title' => ['required', 'unique:sites,name']]);

        return $this->json(['renamed' => $this->find($request->get('id'))->update(['name' => $request->get('title')])]);
    }
}
final class ToolWithNamesInItsSchema extends CarelessTool
{
    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer(), 'name' => $schema->string()->enum(Site::query()->pluck('name')->all())];
    }

    protected function run(Request $request): Response
    {
        return $this->json($this->find($request->get('id'))->getKey());
    }
}
final class ToolWithACountInItsSchema extends CarelessTool
{
    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->description('One of '.Site::query()->count())];
    }

    protected function run(Request $request): Response
    {
        return $this->json($this->find($request->get('id'))->getKey());
    }
}
/** The second site can be anyone's. */
class ToolThatCopies extends CarelessTool
{
    protected string $name = 'copy';

    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->required(), 'from' => $schema->integer()->required()];
    }

    protected function run(Request $request): Response
    {
        $site = $this->find($request->get('id'));

        return $this->answer($site, Site::query()->findOrFail($request->get('from')));
    }

    protected function answer(Model $site, Site $from): Response
    {
        return $this->json($from->name);
    }
}
final class ToolThatCopiesSilently extends ToolThatCopies
{
    protected function answer(Model $site, Site $from): Response
    {
        return $this->json('Done.');
    }
}
final class ToolThatMoves extends ToolThatCopies
{
    protected function answer(Model $site, Site $from): Response
    {
        return $this->json($from->update(['name' => 'Moved']));
    }
}
final class ToolThatCopiesMany extends CarelessTool
{
    protected string $name = 'copy';

    protected function run(Request $request): Response
    {
        $this->find($request->get('id'));

        return $this->json(Site::query()->whereKey($request->get('from'))->pluck('name'));
    }
}
#[IsReadOnly]
final class ToolThatSearchesAll extends CarelessTool
{
    protected string $name = 'search';

    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }

    public function schema(JsonSchema $schema): array
    {
        return ['search' => $schema->string()];
    }

    protected function run(Request $request): Response
    {
        return $this->json(($request->get('search') === null ? $this->records() : Site::query()->where('name', 'like', "%{$request->get('search')}%")->get())->pluck('name'));
    }
}
#[IsReadOnly]
final class ToolThatCountsAll extends CarelessTool
{
    public static bool $ids = false;

    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }

    protected function run(Request $request): Response
    {
        return $this->json(['mine' => $this->records()->pluck('name'), 'all' => self::$ids ? Site::query()->pluck('id') : Site::query()->count()]);
    }
}
/** The same rows in another order each time, as a database may give them. */
#[IsReadOnly]
final class ToolThatShuffles extends CarelessTool
{
    public static int $times = 0;

    /** @return Collection<int, covariant Model> */
    public static function turned(Collection $sites): Collection
    {
        return self::$times++ % 2 === 0 ? $sites : $sites->reverse()->values();
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }

    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->description(self::turned(collect(['small', 'large']))->implode(', '))];
    }

    protected function run(Request $request): Response
    {
        return $this->json(['sites' => $sites = self::turned($this->records()), 'names' => $sites->pluck('id')->implode(', ')]);
    }
}
/** The name the test tries is longer. */
final class ToolWithAShortName extends CarelessTool
{
    protected function run(Request $request): Response
    {
        return $this->json($this->find($request->get('id'))->update($request->validate(['name' => ['required', 'max:20']])));
    }
}
/** Nothing wrong with these. */
#[IsReadOnly]
final class ToolThatListsOwnOnes extends CarelessTool
{
    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }

    protected function run(Request $request): Response
    {
        return $this->json(['sites' => $this->records(), 'at' => now()]);
    }
}
final class ToolThatCopiesAnOwnOne extends CarelessTool
{
    protected string $name = 'copy';

    public function schema(JsonSchema $schema): array
    {
        return ['id' => $schema->integer()->required(), 'from' => $schema->integer()->required(), 'title' => $schema->string(), 'at' => $schema->string()];
    }

    protected function run(Request $request): Response
    {
        $site = $this->find($request->get('id'));
        $request->validate(['title' => [Rule::unique('sites', 'name')->where('workspace_id', $site->workspace_id)->ignore($site)]]);

        return $this->json([$site->update(['name' => $request->get('title')]), $this->find($request->get('from'))]);
    }
}
#[IsReadOnly]
final class ToolForNotes extends CustomerTool
{
    protected string $name = 'notes';

    public static function resource(): string
    {
        return NoteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }

    protected function run(Request $request): Response
    {
        return $this->json($this->records());
    }
}
/** Nothing wrong with it, but nobody can do this here: an action for a record there isn't, and a name as long as the test's. */
final class SitesWithAClosedDoor extends PlainSites
{
    public static function form(Form $form): Form
    {
        return $form->schema([TextInput::make('name')->maxLength(20)]);
    }

    public static function table(Table $table): Table
    {
        return parent::table($table)->actions([Action::make('renew')->ability('view')->visible(fn (Site $site): bool => $site->inactive_reason === 'staff')->handle(fn (): string => 'Done.')]);
    }
}
final class PanelWithSites extends CustomerPanelProvider
{
    /** @var class-string<CustomerResource> */
    public static string $sites = PlainSites::class;

    /** @var list<class-string<CustomerTool>> */
    public static array $tools = [];

    public static ?Closure $download = null;

    protected function configure(Panel $panel): void
    {
        $panel->path('app')->resources(self::$sites)->aiAccess()->tools(...self::$tools);
        if (self::$download !== null) {
            $panel->routes(fn () => CustomerLink::guard(Route::match(['GET', 'POST'], 'sites/{record}/download', self::$download)->name('sites.download'), PlainSites::class, EntityAbility::View));
        }
    }
}

function panelIsolation(array $covered = ['notes.*'], array $input = ['name'], array $gives = []): Isolation
{
    return Isolation::make()
        ->entity('sites', fn (Workspace $workspace, string $name) => site($name, $workspace))
        ->panel(input: $input === [] ? [] : ['sites' => fn (): array => array_fill_keys($input, Str::random(15)), ...$gives], covered: $covered);
}

it('gives nobody anything of another workspace, on any page of the panel', function () {
    panelIsolation()->assertIsolated();
})->group('isolation');

it('fails for a route that nobody made a case for', function () {
    panelIsolation(covered: ['notes.index'])->assertIsolated();
})->throws(AssertionFailedError::class, 'These routes of the customer panel have no case in the isolation test.');

it('says so when there is no customer panel', function () {
    $this->customerPanel = AppServiceProvider::class;
    $this->deploy(multiTenant: true);
    expect(fn () => panelIsolation()->assertIsolated())->toThrow(AssertionFailedError::class, 'There is no customer panel');
});

/** Whoever may do everything, whoever may do a little, and whoever may do it elsewhere. */
const OWNERS_AND_A_MEMBER = ['the owner', 'a member', 'the owner of another workspace'];

it('says so when it is told to look at a part that is not there', function () {
    expect(fn () => panelIsolation()->only(['sites.edti'])->assertIsolated())->toThrow(AssertionFailedError::class, 'The panel has no such parts.')
        ->and(fn () => panelIsolation()->only(['sites.edit'], ['the onwer'])->assertIsolated())->toThrow(AssertionFailedError::class, 'There are no such people.');
});

/*
 * Tests of the isolation test itself, in the group "examples". They need no
 * real database server, so on GitHub they run on SQLite only.
 *
 * Each looks at its own part of the panel only, as the owner, who is asked
 * first: the walk past everything as everybody is the one above. The message
 * says that it was this leak that was found.
 */
describe('a leak in an app', function () {
    beforeEach(function () {
        $this->isolate = function (string $sites, array $only, array $input = ['name'], array $covered = [], array $tools = [], ?Closure $download = null, array $gives = [], array $who = ['the owner']): void {
            [PanelWithSites::$sites, PanelWithSites::$tools, PanelWithSites::$download] = [$sites, $tools, $download];
            $this->customerPanel = PanelWithSites::class;
            $this->deploy(multiTenant: true);
            panelIsolation(['notes.*', ...$covered], $input, $gives)->only($only, $who)->assertIsolated();
        };
    });

    it('is found', function (string $sites, string $part, string $where, array $input = ['name']) {
        expect(fn () => ($this->isolate)($sites, [$part], $input))->toThrow(AssertionFailedError::class, $where);
    })->with([
        'on the page of an own one' => [SitesWithACard::class, 'sites.edit', "about an own one, shows a workspace they don't belong to"],
        'among the choices of a field' => [SitesWithAChoice::class, 'sites.edit', "about an own one, shows a workspace they don't belong to"],
        'in what an action says' => [SitesWithAMessage::class, 'sites.action.compare', "about an own one, shows a workspace they don't belong to"],
        'in what an action for the trash says' => [SitesWithATrashMessage::class, 'sites.action.compare', "about an own one, shows a workspace they don't belong to"],
        'in what an action says when it is switched off' => [SitesWithAMessageWhenOff::class, 'sites.action.compare', "about an own one, shows a workspace they don't belong to"],
        'in what an action says after a question' => [SitesWithAQuestion::class, 'sites.action.compare', "about an own one, shows a workspace they don't belong to", ['name', 'why']],
        'in a check among every record there is' => [SitesWithAUniqueName::class, 'sites.store', 'tells what another workspace has from what nobody has'],
        'in a bulk action for the trash, for ids that are not all theirs' => [SitesWithACarelessBulk::class, 'sites.store', 'The bulk action "tidy" of sites, sent by the owner, reaches another workspace.'],
        'in a field that has no input' => [SitesWithAnOptionalName::class, 'sites.store', 'The field "name" in sites.store', ['other']],
    ]);

    it('is found when it tells someone else what plan the owner has', function (string $who) {
        expect(fn () => ($this->isolate)(SitesWithAPlan::class, ['sites.edit'], who: [$who]))->toThrow(AssertionFailedError::class, "asked by {$who} about an own one, shows the plan of the owner");
    })->with(['a workspace admin', 'a member']);

    it('is found when it tells someone else what the owner may have', function (string $who, string $what, Closure $said) {
        [SitesWithTheLimits::$what, SitesWithTheLimits::$said] = [$what, $said];
        expect(fn () => ($this->isolate)(SitesWithTheLimits::class, ['sites.edit'], who: [$who]))->toThrow(AssertionFailedError::class, "asked by {$who} about an own one, shows a limit of the owner");
    })->with([
        'a workspace admin' => ['a workspace admin', 'limit', fn (?int $limit): string => $limit === null ? 'unlimited' : "3 of {$limit}"],
        'a member, what is left of it' => ['a member', 'remaining', fn (?int $left): string => number_format((float) $left)],
        'a member, as in another language' => ['a member', 'limit', fn (?int $limit): string => number_format((float) $limit, 0, ',', "\u{202f}")],
    ]);

    it('is found of an amount a month too', function () {
        [SitesWithTheLimits::$what, SitesWithTheLimits::$of, SitesWithTheLimits::$said] = ['limit', 'exports', strval(...)];
        [PanelWithSites::$sites, PanelWithSites::$tools, PanelWithSites::$download] = [SitesWithTheLimits::class, [], null];
        $this->customerPanel = PanelWithSites::class;
        $this->deploy(multiTenant: true);
        Saas::amount('exports', 'Exports', used: fn (): int => 0);
        try {
            expect(fn () => panelIsolation(['notes.*'], ['name'], [])->only(['sites.edit'], ['a member'])->assertIsolated())->toThrow(AssertionFailedError::class, 'asked by a member about an own one, shows a limit of the owner');
        } finally {
            SitesWithTheLimits::$of = 'sites';
        }
    });

    it('is right that the owner sees it', function () {
        [SitesWithTheLimits::$what, SitesWithTheLimits::$said] = ['limit', strval(...)];
        ($this->isolate)(SitesWithTheLimits::class, ['sites.edit']);
    });

    it('is found in a tool', function (string $tool, string $why, array $input = ['name'], array $gives = []) {
        expect(fn () => ($this->isolate)(PlainSites::class, ['tools.*'], $input, tools: [$tool], gives: $gives))->toThrow(AssertionFailedError::class, $why);
    })->with([
        'that lists what is not theirs' => [ToolThatListsAll::class, "shows a workspace they don't belong to"],
        'that tells what exists' => [ToolThatTellsWhatExists::class, "is answered differently for what they may not see than for what doesn't exist"],
        'that writes what is not theirs' => [ToolThatWritesAnywhere::class, "about a workspace they don't belong to, changes it"],
        'that writes more than what was asked' => [ToolThatWritesMoreThanAsked::class, 'changes another workspace too'],
        'that starts something for any id' => [ToolThatStartsSomething::class, "about a workspace they don't belong to, isn't refused"],
        'that asks something first' => [ToolWithAQuestion::class, "shows a workspace they don't belong to", ['name', 'why']],
        'that repeats a rule of the form for every site' => [ToolWithAUniqueName::class, 'The argument "name" of tools.tool-with-a-unique-name, asked by the owner, tells what another workspace has from what nobody has.'],
        'that has such a rule for something with another name' => [ToolWithAUniqueTitle::class, 'The argument "title" of tools.tool-with-a-unique-title, asked by the owner, tells what another workspace has from what nobody has.', ['name', 'title']],
        'that names them in what it says it takes' => [ToolWithNamesInItsSchema::class, "The list of tools, read by the owner, shows a workspace they don't belong to."],
        'that counts them there' => [ToolWithACountInItsSchema::class, 'The list of tools, read by the owner, changes with what is in another workspace.'],
        'that shows a second one' => [ToolThatCopies::class, 'The argument "from" of tools.copy, asked by the owner, shows a workspace they don\'t belong to.', ['name'], ['tools.copy' => fn ($id) => ['id' => $id, 'from' => $id]]],
        'that takes a second one' => [ToolThatCopiesSilently::class, 'The argument "from" of tools.copy, asked by the owner, tells one of another workspace from one that doesn\'t exist.', ['name'], ['tools.copy' => fn ($id, $other) => ['id' => $id, 'from' => $other('sites')]]],
        'that changes a second one' => [ToolThatMoves::class, 'The argument "from" of tools.copy, asked by the owner, changes another workspace.', ['name'], ['tools.copy' => fn ($id) => ['id' => $id, 'from' => $id]]],
        'that shows more of them' => [ToolThatCopiesMany::class, 'The argument "from" of tools.copy, asked by the owner, shows a workspace they don\'t belong to.', ['name'], ['tools.copy' => fn ($id) => ['id' => $id, 'from' => [$id]]]],
        'that takes something the test was not told of' => [ToolThatCopies::class, 'The tool "copy" takes what the test doesn\'t send: from. Give it in the input of panel(), as "tools.copy", or write a test for it and name it in covered, as "tools.copy.the_argument".'],
        'that takes a search it may leave out' => [ToolThatSearchesAll::class, 'The tool "search" takes what the test doesn\'t send: search.'],
        'that searches in all of them' => [ToolThatSearchesAll::class, 'The argument "search" of tools.search, asked by the owner, tells what another workspace has from what nobody has.', ['name'], ['tools.search' => fn () => ['search' => 'nothing']]],
    ]);

    it('is found in a tool that tells how many there are, or their ids', function (bool $ids) {
        ToolThatCountsAll::$ids = $ids;
        expect(fn () => ($this->isolate)(PlainSites::class, ['tools.*'], tools: [ToolThatCountsAll::class]))
            ->toThrow(AssertionFailedError::class, 'tools.tool-that-counts-all, asked by the owner about an own one, changes with what is in another workspace.');
    })->with(['how many' => false, 'their ids' => true]);

    it('can hide in a text that a tool never took', function () {
        expect(fn () => ($this->isolate)(PlainSites::class, ['tools.*'], tools: [ToolWithAShortName::class]))
            ->toThrow(AssertionFailedError::class, 'nothing is known of it: tools.tool-with-a-short-name.name.');
    });

    it('is not found in a tool that has none', fn () => ($this->isolate)(PlainSites::class, ['tools.*'], covered: ['tools.copy.at'], tools: [ToolThatCopiesAnOwnOne::class, ToolThatListsOwnOnes::class], who: OWNERS_AND_A_MEMBER,
        gives: ['tools.copy' => fn ($id) => ['id' => $id, 'from' => $id, 'title' => Str::random()]]));

    it('is not found where only the order is another', function () {
        ($this->isolate)(PlainSites::class, ['tools.*', 'sites.download*'], tools: [ToolThatShuffles::class], who: OWNERS_AND_A_MEMBER,
            download: fn (Site $record): string => ToolThatShuffles::turned(Site::query()->where('workspace_id', $record->workspace_id)->orderBy('id')->get())->map(fn (Site $site): string => "{$site->id},{$site->name}")->implode("\n"));
        expect(ToolThatShuffles::$times)->toBeGreaterThan(0);
    });

    it('is found behind a link', function () {
        expect(fn () => ($this->isolate)(PlainSites::class, ['sites.download*'], download: fn (): string => Site::query()->pluck('name')->implode(', ')))
            ->toThrow(AssertionFailedError::class, "sites.download, asked by the owner about an own one, shows a workspace they don't belong to");
    });

    it('is found behind a link that is followed in another way', function () {
        expect(fn () => ($this->isolate)(PlainSites::class, ['sites.download*'], download: fn (): string => request()->isMethod('POST') ? (string) Site::query()->update(['name' => 'Changed']) : 'Fine'))
            ->toThrow(AssertionFailedError::class, 'sites.download.post, asked by the owner, changes another workspace too.');
    });

    it('can hide in a tool or link that never ran, or that is about no entity, so that fails too', function () {
        expect(fn () => ($this->isolate)(PlainSites::class, ['tools.*', 'sites.download*'], tools: [ToolWithAQuestion::class, ToolForNotes::class], download: fn () => abort(422)))
            ->toThrow(AssertionFailedError::class, 'nothing is known of it: tools.notes, tools.compare, sites.download, sites.download.post.');
    });

    it('is not found where there is none', fn () => ($this->isolate)(PlainSites::class, ['*'], who: OWNERS_AND_A_MEMBER));

    it('can hide in what never ran, so that fails too', function (string $sites, array $only, array $input, string $why) {
        expect(fn () => ($this->isolate)($sites, $only, $input))->toThrow(AssertionFailedError::class, $why);
    })->with([
        'an entity without input' => [SitesWithAUniqueName::class, ['*'], [], 'The panel has a resource for "sites", so panel() needs its input'],
        'input that is not valid' => [PlainSites::class, ['sites.update', 'sites.store'], ['nmae'], 'nothing is known of it: sites.update, '],
        'an action whose question gets no answer' => [SitesWithAQuestion::class, ['sites.action.compare', 'sites.bulk.compare'], ['name'], 'nothing is known of it: sites.action.compare, sites.bulk.compare.'],
        'what nobody can do here' => [SitesWithAClosedDoor::class, ['sites.action.renew', 'sites.store'], ['name'], 'nothing is known of it: sites.action.renew, sites.store.name, sites.update.name.'],
    ]);

    it('is not looked for in what has a test of its own', fn () => ($this->isolate)(SitesWithAClosedDoor::class, ['*'], covered: ['sites.action.renew', 'sites.*.name', 'tools.notes'], tools: [ToolForNotes::class]));
})->group('isolation', 'examples');
