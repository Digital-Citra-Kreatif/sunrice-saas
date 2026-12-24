<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\TextInput;
use Sunrice\Admin\Resources\Tables\Column;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Saas\CustomerLink;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Testing\Isolation;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Customer\NoteResource;
use Workbench\App\Models\Document;
use Workbench\App\Providers\AppServiceProvider;

/*
 * Isolation::panel() in apps that have less than the workbench, or something
 * else. Its panel has a bit of everything, so nothing there shows what the
 * test takes for granted.
 */

final class DocumentResource extends CustomerResource
{
    protected static string $model = Document::class;

    public static function form(Form $form): Form
    {
        return $form->schema([self::workspaceField(), TextInput::make('name')->required()]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([Column::make('name')->searchable(), self::workspaceColumn(), self::stateColumn()])->actions(self::switchActions());
    }
}
final class CreateDocument extends CustomerTool
{
    protected string $name = 'create_document';

    public static function resource(): string
    {
        return DocumentResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Create;
    }

    protected function run(Request $request): Response
    {
        $document = new Document(['name' => $request->get('name'), 'workspace_id' => $request->get('workspace_id')]);
        $document->save();

        return $this->json(['id' => $document->id]);
    }
}
#[IsReadOnly]
final class ListDocuments extends CustomerTool
{
    protected string $name = 'list_documents';

    public static function resource(): string
    {
        return DocumentResource::class;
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
final class OtherPanel extends CustomerPanelProvider
{
    public static ?Closure $configure = null;

    protected function configure(Panel $panel): void
    {
        (self::$configure)($panel->path('app'));
    }
}
final class AppWithNothing extends ServiceProvider {}
final class AppWithDocuments extends ServiceProvider
{
    public function boot(): void
    {
        Saas::entity('documents', Document::class, 'Documents');
    }
}

pest()->group('isolation', 'examples');

/** Everybody else hears the same as in the workbench. */
const FEW = ['the owner', 'a member', 'a guest', 'the owner of another workspace'];

/** An app with this in its panel, that declares its entities like this. */
function otherApp(Closure $configure, string $provider, array $config = []): Isolation
{
    OtherPanel::$configure = $configure;
    test()->deployAnother(OtherPanel::class, $provider, $config);

    return Isolation::make()->only(['*'], FEW);
}

/** A resource for documents, and what else is in the panel. */
function appWithDocuments(?Closure $more = null, array $config = []): Isolation
{
    return otherApp(function (Panel $panel) use ($more): void {
        $panel->resources(DocumentResource::class);
        $more === null || $more($panel);
    }, AppWithDocuments::class, $config)
        ->entity('documents', fn (Workspace $workspace, string $name) => DB::transaction(fn () => Document::query()->create(['name' => $name, 'workspace_id' => $workspace->id])))
        ->panel(input: ['documents' => fn (): array => ['name' => Str::random()]]);
}

it('needs no entities, resources, AI access or links', function () {
    otherApp(fn (Panel $panel) => $panel, AppWithNothing::class)->panel()->assertIsolated();
});

it('needs no tools where agents may connect', function () {
    otherApp(fn (Panel $panel) => $panel->aiAccess(), AppWithNothing::class)->panel()->assertIsolated();
});

it('needs no screens for an entity, and no entity for a screen', function () {
    otherApp(fn (Panel $panel) => $panel->resources(NoteResource::class), AppServiceProvider::class)
        ->entity('sites', fn (Workspace $workspace, string $name) => site($name, $workspace))
        ->panel(covered: ['notes.*'])->assertIsolated();
});

it('needs no trash, no numbers for ids and no AI access', fn () => appWithDocuments()->assertIsolated());

// The screens are asked above: these two look at the rest.
it('asks tools and links about what has no numbers for ids', function () {
    appWithDocuments(fn (Panel $panel) => $panel->aiAccess()->tools(ListDocuments::class, CreateDocument::class)->routes(fn () => CustomerLink::guard(
        Route::get('documents/{record}/file', fn (Document $record) => $record->name)->name('documents.file'), DocumentResource::class, EntityAbility::View,
    )))->only(['tools.*', 'documents.file*'], FEW)->assertIsolated();
});

it('asks no tools when the config turns AI access off', function () {
    appWithDocuments(fn (Panel $panel) => $panel->aiAccess()->tools(ListDocuments::class), ['sunrice-admin.ai.enabled' => false])->only(['documents.edit'], FEW)->assertIsolated();
});
