<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use LogicException;
use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Resources\Forms\Link;
use Sunrice\Admin\Resources\Forms\Select;
use Sunrice\Admin\Resources\Resource;
use Sunrice\Admin\Resources\Tables\Action;
use Sunrice\Admin\Resources\Tables\ActionFailed;
use Sunrice\Admin\Resources\Tables\Column;
use Sunrice\Admin\Resources\Tables\Filter;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\Customer\Reach;
use Sunrice\Saas\Customer\State;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Customer\InCustomerPanel;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * A screen of the customer panel, which takes no other resources.
 *
 *     final class SiteResource extends CustomerResource
 *     {
 *         protected static string $model = Site::class;
 *
 *         public static function form(Form $form): Form
 *         {
 *             return $form->schema([static::workspaceField(), TextInput::make('name')->required()]);
 *         }
 *
 *         public static function table(Table $table): Table
 *         {
 *             return $table->columns([Column::make('name')->searchable(), static::workspaceColumn(), static::stateColumn()])
 *                 ->filters([static::workspaceFilter()])->actions(static::switchActions());
 *         }
 *     }
 *
 * For an entity (Saas::entity()) that is all: query() gives what the person
 * may see now, and can() asks their role in the workspace of the record. Both
 * are final. The app can only narrow them, in scope() and allowed(). For any
 * other model it has to write both, or the app doesn't start.
 *
 * A form and a table are made once and used for everybody, so what depends on
 * the person goes in a closure. Every action names its ability: "update" unless
 * it says otherwise.
 *
 * A save is tried three times when the database undoes it, so hooks and
 * handlers only write to the database. Mail, jobs and uploads wait for
 * `DB::afterCommit()`.
 *
 * @api
 */
abstract class CustomerResource extends Resource
{
    /**
     * Fewer records than the person may see, by conditions on this query. For
     * a model that isn't an entity these are all there are.
     *
     * @param  Builder<covariant Model>  $query
     */
    protected static function scope(Builder $query, Authenticatable $user): void {}

    /**
     * Whether they may do this too, after their role allowed it. For a model
     * that isn't an entity there is no role, and this alone decides. The
     * record is null for the list and the create form.
     */
    protected static function allowed(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
    {
        return true;
    }

    final public static function query(): Builder
    {
        $user = self::user();
        $query = static::model()::query();
        $person = Access::person($user);
        if ($user === null || $person === null) {
            return $query->whereRaw('1 = 0');
        }

        $query->where(fn (Builder $query) => static::scope($query, $user)); // Between brackets: an orWhere() in it stays in it.
        if (($entity = self::entity()) !== null) {
            $query->scopes(['accessibleTo' => [$user]]);

            self::byRole($query, $user, $entity);

            return $query;
        }
        if ($query->getQuery()->wheres === []) {
            throw new LogicException(static::class.'::scope() narrows nothing, so customers would see every '.static::model().'.');
        }
        if (Scope::isOn() && ! str_contains($query->toSql(), 'saas_workspaces')) {
            throw new LogicException(static::class.'::scope() asks for no workspace, so inside Saas::only() it would show what belongs to others too. Use within() in it.');
        }

        return $query->whereExists($person->toBase());
    }

    /**
     * Sunrice Admin asks once for a whole list whether somebody may export it,
     * or open the trash. One who may in a workspace of their own, and is a
     * member of another, gets of that one what a member gets.
     *
     * @param  Builder<covariant Model>  $query
     */
    private static function byRole(Builder $query, Authenticatable $user, Entity $entity): void
    {
        $where = fn (EntityAbility $ability): array => array_keys(Reach::where($user, $entity, $ability));
        if (request()->routeIs('sunrice.'.CustomerPanelProvider::ID.'.*.export')) {
            $query->whereIn($query->qualifyColumn('workspace_id'), $where(EntityAbility::Export));
        }
        $trashed = Entity::trashColumn($query->getModel());
        if ($trashed !== null) {
            $query->where(fn (Builder $query) => $query->whereNull($query->qualifyColumn($trashed))->orWhereIn($query->qualifyColumn('workspace_id'), $where(EntityAbility::Delete)));
        }
    }

    final public static function can(Authorizable $user, string $ability, ?Model $record = null): bool
    {
        $what = EntityAbility::tryFrom($ability);

        return $what !== null && $user instanceof Authenticatable
            && self::permits($user, $what, $record) && static::allowed($user, $what, $record);
    }

    /** Who is signed in to the customer panel, whatever panel this is. */
    private static function user(): ?Authenticatable
    {
        return Auth::guard(Account::guard())->user();
    }

    private static function permits(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
    {
        $entity = self::entity();
        if ($entity === null) {
            return Access::person($user)?->exists() === true;
        }
        $workspaces = Reach::where($user, $entity, $ability);
        if ($record === null) {
            return $workspaces !== [];
        }

        return isset($workspaces[self::workspaceOf($record)])
            && Scope::has($entity->key, $record->getOriginal($record->getKeyName()))
            && ($record->getOriginal('inactive_reason') === null || ! $ability->needsActiveEntity());
    }

    /**
     * For something that belongs to an entity and isn't one itself, such as a
     * page of a site: only the sites they may do this with now, by their role
     * in its workspace, its state and that of its workspace. Where a site is
     * looked for, this is around it:
     *
     *     // scope()
     *     $query->whereHas('site', fn (Builder $sites) => self::within($sites, EntityAbility::View));
     *     // allowed(): to change a page is to change its site
     *     $sites = self::within(Site::query(), $ability === EntityAbility::View ? $ability : EntityAbility::Update);
     *     return ($record === null ? $sites : $sites->whereKey($record->getOriginal('site_id')))->exists();
     *     // form()
     *     BelongsToSelect::make('site')->required()->query(fn (Builder $sites) => self::within($sites, EntityAbility::Update));
     *
     * @template TModel of Model
     *
     * @param  Builder<TModel>  $entities
     * @return Builder<TModel>
     */
    final protected static function within(Builder $entities, EntityAbility $ability): Builder
    {
        $entity = Saas::entityOf($entities->getModel());
        $entities->scopes(['accessibleTo' => [self::user()]]);

        return $entities->whereIn($entities->qualifyColumn('workspace_id'), array_keys(Reach::where(self::user(), $entity, $ability)))
            ->when($ability->needsActiveEntity() || $ability === EntityAbility::Create, fn (Builder $query) => $query->whereNull($query->qualifyColumn('inactive_reason')));
    }

    /** @internal What it shows, or null when that isn't an entity. */
    final public static function entity(): ?Entity
    {
        $model = static::model();

        return in_array(BelongsToWorkspace::class, class_uses_recursive($model), true) ? Saas::entityOf(new $model) : null;
    }

    public static function writeAttempts(): int
    {
        return 3;
    }

    /** In their workspace, when there is one only: then the form doesn't ask. */
    public static function newRecord(): Model
    {
        $record = parent::newRecord();
        $workspaces = self::workspacesFor(EntityAbility::Create);
        if (count($workspaces) === 1) {
            $record->setAttribute('workspace_id', array_key_first($workspaces));
        }

        return $record;
    }

    /** Sunrice Admin offers this to whoever may delete. It takes a place, so here it is for whoever may create. */
    final public static function restoreRecord(Model $record): void
    {
        self::permitted(EntityAbility::Create, $record) || throw new ActionFailed(__('This can only be restored by someone who may add new ones, while its workspace is in use.'));
        parent::restoreRecord($record);
    }

    /** The same for deleting for good, which is the owner's. */
    final public static function forceDeleteRecord(Model $record): void
    {
        self::permitted(EntityAbility::ForceDelete, $record) || throw new ActionFailed(__('Only the owner of the workspace can delete this for good.'));
        parent::forceDeleteRecord($record);
    }

    private static function permitted(EntityAbility $ability, Model $record): bool
    {
        $user = self::user();

        return $user instanceof Authorizable && static::can($user, $ability->value, $record);
    }

    /**
     * For validateRecord(): refuses a value that another record has already,
     * among those the person may see, the trash left out. A rule on the whole
     * table would tell them what others have.
     *
     * @param  array<mixed>  $input
     */
    final protected static function requireUnique(Model $record, array $input, string $field): void
    {
        $value = $input[$field] ?? null;
        if (is_scalar($value) && static::query()->where($field, $value)->whereKeyNot($record->getKey())->exists()) {
            throw ValidationException::withMessages([$field => __('You already have one with this :field.', ['field' => __($field)])]);
        }
    }

    /**
     * Where a new one goes: only what they may add to, and hidden when that is
     * one workspace. Without room it is there all the same, and says so before
     * the form is filled in. Later it is moved, not edited.
     */
    final protected static function workspaceField(): Select
    {
        $only = function (): ?int {
            $workspaces = self::workspacesFor(EntityAbility::Create);

            return count($workspaces) === 1 ? array_key_first($workspaces) : null;
        };
        $field = Select::make('workspace_id')->label('Workspace')->verbatim()->required()->onlyOnCreate();

        return $field->options(fn (): array => self::workspacesFor(EntityAbility::Create))
            ->visible(function () use ($field, $only): bool {
                $id = $only();
                $field->default($id === null ? null : (string) $id); // The form is made once for everybody, so each time again.

                return $id === null || self::full() !== null;
            })
            ->disabled(fn (): bool => $only() !== null) // There is nothing to choose, and newRecord() has it.
            ->help(fn (): ?string => self::full()['why'] ?? null)
            ->links(fn (): array => ($plans = self::full()['plans'] ?? null) === null ? [] : [Link::make('See the plans', $plans)]);
    }

    /**
     * Whether there is no room in any workspace where they could add one.
     *
     * @return array{why: string, plans: string|null}|null why, and for an owner where the plans are sold
     */
    private static function full(): ?array
    {
        [$user, $entity, $ids] = [self::user(), self::entity(), array_keys(self::workspacesFor(EntityAbility::Create))];
        if ($entity === null || $ids === []) {
            return null;
        }

        return InCustomerPanel::once("full {$entity->key} ".serialize([Access::id($user), $ids]).Scope::key(), function () use ($user, $entity, $ids): ?array {
            [$mine, $others] = [null, null];
            foreach (Workspace::query()->whereKey($ids)->pluck('owner_id')->unique() as $owner) {
                $refusal = (new Allowance($owner))->refusal($entity->key, $user);
                if ($refusal === null) {
                    return null;
                }
                $owner === Access::id($user) ? $mine = $refusal : $others = $refusal;
            }

            return ['why' => $mine ?? $others ?? '', 'plans' => $mine === null ? null : OwnPlan::shop()];
        });
    }

    final protected static function workspaceColumn(): Column
    {
        return Column::make('workspace')->label('Workspace')->state(fn (Model $record): string => self::reach($record)->name ?? '');
    }

    final protected static function workspaceFilter(): Filter
    {
        return Filter::make('workspace_id')->label('Workspace')->options(fn (): array => self::workspacesFor(EntityAbility::View));
    }

    /** Whether it is in use, and to its owner why it isn't. */
    final protected static function stateColumn(): Column
    {
        return Column::make('in_use')->label('State')->state(function (Model $record): string {
            $reach = self::reach($record);

            return $reach === null ? '' : State::brief($record->getOriginal('inactive_reason'), $reach->role);
        });
    }

    /** @return list<Action> switching it off, and on when that is theirs to do */
    final protected static function switchActions(): array
    {
        $by = fn (Model $record, InactiveReason ...$reasons): bool => in_array($record->getOriginal('inactive_reason'), array_column($reasons, 'value'), true);

        return [
            Action::make('switch-off')->label('Switch off')->ability(EntityAbility::Delete->value)
                ->confirm('Switch this off? It stays here, and nothing is deleted. You can switch it on again while there is room for it.')
                ->visible(fn (Model $record): bool => $record->getOriginal('inactive_reason') === null)
                ->handle(function (Model $record): string {
                    app(Activation::class)->switchOff(self::user(), $record);

                    return __('Switched off.');
                }),
            Action::make('switch-on')->label('Switch on')->ability(EntityAbility::Create->value)
                ->visible(fn (Model $record): bool => $by($record, InactiveReason::Choice, InactiveReason::Limit))
                ->handle(function (Model $record): string {
                    app(Activation::class)->switchOn(self::user(), $record);

                    return __('Switched on.');
                }),
        ];
    }

    /** @return array<int, string> the names of the workspaces where they may do this, by id */
    private static function workspacesFor(EntityAbility $ability): array
    {
        $entity = self::entity();

        return $entity === null ? [] : Reach::where(self::user(), $entity, $ability);
    }

    private static function reach(Model $record): ?Reach
    {
        return Reach::of(self::user())[self::workspaceOf($record)] ?? null;
    }

    /** As the database has it, whatever a form filled in. 0, which none has, for one without. */
    private static function workspaceOf(Model $record): int
    {
        $workspace = $record->getOriginal('workspace_id');

        return is_numeric($workspace) ? (int) $workspace : 0;
    }
}
