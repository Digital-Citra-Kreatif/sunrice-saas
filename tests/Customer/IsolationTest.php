<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\AssertionFailedError;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\Select;
use Sunrice\Admin\Resources\Forms\TextInput;
use Sunrice\Admin\Resources\Tables\Action;
use Sunrice\Admin\Resources\Tables\Column;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Admin\Support\Card;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\Testing\Isolation;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;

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

    protected function configure(Panel $panel): void
    {
        $panel->path('app')->resources(self::$sites);
    }
}

function panelIsolation(array $covered = ['notes.*'], array $input = ['name']): Isolation
{
    return Isolation::make()
        ->entity('sites', fn (Workspace $workspace, string $name) => site($name, $workspace))
        ->panel(input: $input === [] ? [] : ['sites' => fn (): array => array_fill_keys($input, Str::random(15))], covered: $covered);
}

it('gives nobody anything of another workspace, on any page of the panel', function () {
    panelIsolation()->assertIsolated();
});

it('fails for a route that nobody made a case for', function () {
    panelIsolation(covered: ['notes.index'])->assertIsolated();
})->throws(AssertionFailedError::class, 'These routes of the customer panel have no case in the isolation test.');

describe('a leak in an app', function () {
    beforeEach(function () {
        $this->isolate = function (string $sites, array $input = ['name'], array $covered = []): void {
            PanelWithSites::$sites = $sites;
            $this->customerPanel = PanelWithSites::class;
            $this->deploy(multiTenant: true);
            panelIsolation(['notes.*', ...$covered], $input)->assertIsolated();
        };
    });

    it('is found', function (string $sites, string $where, array $input = ['name']) {
        expect(fn () => ($this->isolate)($sites, $input))->toThrow(AssertionFailedError::class, $where);
    })->with([
        'on the page of an own one' => [SitesWithACard::class, "about an own one, shows a workspace they don't belong to"],
        'among the choices of a field' => [SitesWithAChoice::class, "about an own one, shows a workspace they don't belong to"],
        'in what an action says' => [SitesWithAMessage::class, "about an own one, shows a workspace they don't belong to"],
        'in what an action for the trash says' => [SitesWithATrashMessage::class, "about an own one, shows a workspace they don't belong to"],
        'in what an action says when it is switched off' => [SitesWithAMessageWhenOff::class, "about an own one, shows a workspace they don't belong to"],
        'in what an action says after a question' => [SitesWithAQuestion::class, "about an own one, shows a workspace they don't belong to", ['name', 'why']],
        'in a check among every record there is' => [SitesWithAUniqueName::class, 'tells what another workspace has from what nobody has'],
        'in a field that has no input' => [SitesWithAnOptionalName::class, 'The field "name" in sites.store', ['other']],
    ]);

    it('is not found where there is none', fn () => ($this->isolate)(PlainSites::class));

    it('can hide in what never ran, so that fails too', function (string $sites, array $input, string $why) {
        expect(fn () => ($this->isolate)($sites, $input))->toThrow(AssertionFailedError::class, $why);
    })->with([
        'an entity without input' => [SitesWithAUniqueName::class, [], 'The panel has a resource for "sites", so panel() needs its input'],
        'input that is not valid' => [PlainSites::class, ['nmae'], 'nothing is known of it: sites.update, '],
        'an action whose question gets no answer' => [SitesWithAQuestion::class, ['name'], 'nothing is known of it: sites.action.compare, sites.bulk.compare.'],
        'what nobody can do here' => [SitesWithAClosedDoor::class, ['name'], 'nothing is known of it: sites.action.renew, sites.store.name, sites.update.name.'],
    ]);

    it('is not looked for in what has a test of its own', fn () => ($this->isolate)(SitesWithAClosedDoor::class, covered: ['sites.action.renew', 'sites.*.name']));
});
