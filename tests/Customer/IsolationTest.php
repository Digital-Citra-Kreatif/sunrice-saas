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
final class SitesWithAUniqueName extends PlainSites
{
    public static function validateRecord(Model $record, array $input, string $operation): void
    {
        parent::validateRecord($record, $input, $operation);
        if (Site::query()->whereKeyNot($record->getKey())->where('name', $input['name'])->exists()) {
            throw ValidationException::withMessages(['name' => 'Taken.']);
        }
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

function panelIsolation(array $covered = ['notes.*']): Isolation
{
    return Isolation::make()
        ->entity('sites', fn (Workspace $workspace, string $name) => site($name, $workspace))
        ->panel(input: ['sites' => fn (): array => ['name' => Str::random()]], covered: $covered);
}

it('gives nobody anything of another workspace, on any page of the panel', function () {
    panelIsolation()->assertIsolated();
});

it('fails for a route that nobody made a case for', function () {
    panelIsolation(covered: ['notes.index'])->assertIsolated();
})->throws(AssertionFailedError::class, 'These routes of the customer panel have no case in the isolation test.');

describe('a leak in an app', function () {
    beforeEach(function () {
        $this->isolate = function (string $sites): void {
            PanelWithSites::$sites = $sites;
            $this->customerPanel = PanelWithSites::class;
            $this->deploy(multiTenant: true);
            panelIsolation()->assertIsolated();
        };
    });

    it('is found', function (string $sites, string $where) {
        expect(fn () => ($this->isolate)($sites))->toThrow(AssertionFailedError::class, $where);
    })->with([
        'on the page of an own one' => [SitesWithACard::class, "about an own one, shows a workspace they don't belong to"],
        'among the choices of a field' => [SitesWithAChoice::class, "about an own one, shows a workspace they don't belong to"],
        'in what an action says' => [SitesWithAMessage::class, "about an own one, shows a workspace they don't belong to"],
        'in a check among every record there is' => [SitesWithAUniqueName::class, 'tells what another workspace has from what nobody has'],
    ]);

    it('is not found where there is none', fn () => ($this->isolate)(PlainSites::class));
});
