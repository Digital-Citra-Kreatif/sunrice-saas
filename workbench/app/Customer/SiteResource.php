<?php

declare(strict_types=1);

namespace Workbench\App\Customer;

use Illuminate\Database\Eloquent\Model;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\TextInput;
use Sunrice\Admin\Resources\Tables\Action;
use Sunrice\Admin\Resources\Tables\Column;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Saas\CustomerResource;
use Workbench\App\Models\Site;

/** What an app writes for its entity. */
final class SiteResource extends CustomerResource
{
    protected static string $model = Site::class;

    public static function navigationIcon(): string
    {
        return 'globe';
    }

    public static function form(Form $form): Form
    {
        return $form->schema([self::workspaceField(), TextInput::make('name')->required()]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Column::make('name')->searchable()->sortable(),
                self::workspaceColumn(),
                self::stateColumn(),
            ])
            ->filters([self::workspaceFilter()])
            ->actions([
                ...self::switchActions(),
                Action::bulk('mark')->handle(fn ($sites) => $sites->each(fn (Site $site) => $site->update(['name' => $site->name.' ✓']))),
            ])
            ->exportable();
    }

    public static function validateRecord(Model $record, array $input, string $operation): void
    {
        self::requireUnique($record, $input, 'name');
    }
}
