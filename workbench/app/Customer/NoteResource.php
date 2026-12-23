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

/** Not an entity: a person's own notes, about a site they may see. */
final class NoteResource extends CustomerResource
{
    protected static string $model = Note::class;

    protected static function scope(Builder $query, Authenticatable $user): void
    {
        $query->where('user_id', $user->getAuthIdentifier());
    }

    protected static function allowed(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
    {
        return in_array($ability, [EntityAbility::View, EntityAbility::Create, EntityAbility::Update, EntityAbility::Delete], true);
    }

    public static function form(Form $form): Form
    {
        return $form->schema([
            TextInput::make('title')->required(),
            BelongsToSelect::make('site')->title('name')->query(fn (Builder $sites) => $sites->accessibleTo(auth()->user())),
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
