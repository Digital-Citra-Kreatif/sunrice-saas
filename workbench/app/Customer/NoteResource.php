<?php

declare(strict_types=1);

namespace Workbench\App\Customer;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Sunrice\Admin\Resources\Forms\BelongsToSelect;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\TextInput;
use Sunrice\Admin\Resources\Tables\Column;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\Workspaces\EntityAbility;
use Workbench\App\Models\Note;
use Workbench\App\Models\Site;

/** Not an entity: a person's own notes about a site, for as long as they may see it. To write one is to edit the site. */
final class NoteResource extends CustomerResource
{
    protected static string $model = Note::class;

    protected static function scope(Builder $query, Authenticatable $user): void
    {
        $query->where('user_id', $user->getAuthIdentifier())->whereHas('site', fn (Builder $sites) => self::within($sites, EntityAbility::View));
    }

    protected static function allowed(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
    {
        $sites = self::within(Site::query(), $ability === EntityAbility::View ? $ability : EntityAbility::Update);

        return ($record === null ? $sites : $sites->whereKey($record->getOriginal('site_id')))->exists();
    }

    public static function form(Form $form): Form
    {
        return $form->schema([
            TextInput::make('title')->required(),
            BelongsToSelect::make('site')->title('name')->required()->query(fn (Builder $sites) => self::within($sites, EntityAbility::Update)),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([Column::make('title')->searchable()->sortable()]);
    }

    public static function newRecord(): Model
    {
        return new Note(['user_id' => auth()->id()]);
    }
}
