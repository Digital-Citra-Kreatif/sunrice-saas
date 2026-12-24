<?php

declare(strict_types=1);

namespace Sunrice\Saas;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Connection;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\ResponseFactory;
use LogicException;
use Sunrice\Admin\Activity\ActivityLog;
use Sunrice\Admin\Ai\Tool;
use Sunrice\Admin\Resources\Tables\ActionFailed;
use Sunrice\Saas\Customer\PlainAnswer;
use Sunrice\Saas\Customer\Reach;
use Sunrice\Saas\Http\Customer\InCustomerPanel;
use Sunrice\Saas\Workspaces\EntityAbility;

/**
 * A tool for the AI agents of customers, and the only kind the customer panel
 * takes. It does one thing with the records of one resource:
 *
 *     #[Description('Rename a site.')]
 *     final class RenameSite extends CustomerTool
 *     {
 *         protected string $name = 'rename_site';
 *
 *         public static function resource(): string { return SiteResource::class; }
 *
 *         public static function ability(): EntityAbility { return EntityAbility::Update; }
 *
 *         protected function run(Request $request): Response
 *         {
 *             $site = $this->find($request->get('id'));
 *             $site->update($request->validate(['name' => ['required', 'string', 'max:255']]));
 *
 *             return $this->json(['renamed' => true]);
 *         }
 *     }
 *
 * The resource decides, as it does for the screens: its query() which records
 * there are, its can() what the person may do with one. Never start from the
 * model: records() and find() are the way in, and give only what they may do
 * this with. An entity that is made, restored or moved is checked where it is
 * saved, also here.
 *
 * A tool with EntityAbility::View or Export is marked #[IsReadOnly], and no
 * other is. A read-only token has only those. Every tool runs in a transaction
 * on the connection of the model, which can be tried again, so load records
 * inside run(). It is undone when the tool only reads, answers with an error
 * or throws ActionFailed, and not for jobs, mail, cache, files and other
 * connections: let those wait for `DB::afterCommit()`, and start none from a
 * tool that only reads. The activity log gets a line of what was done, under
 * the name of the tool.
 *
 * @api
 */
abstract class CustomerTool extends Tool
{
    /** @var array<int|string, Model> what find() gave, by id: a second try finds the same */
    private array $found = [];

    /** @return class-string<CustomerResource> what it works with */
    abstract public static function resource(): string;

    /** What it does with it. */
    abstract public static function ability(): EntityAbility;

    /** Does it, for someone who may do it somewhere. find() asks for one record. */
    abstract protected function run(Request $request): Response|ResponseFactory;

    /** @internal */
    final public function handle(Request $request): Response|ResponseFactory
    {
        if (! Readiness::isReady()) {
            return Response::error(__('We are still setting this up. Please come back later.'));
        }
        try {
            return InCustomerPanel::during(fn (): PlainAnswer => $this->perform($request));
        } catch (ModelNotFoundException) {
            return Response::error(__('Not found.')); // Theirs, or nobody's.
        } catch (AuthorizationException) {
            return Response::error(__('You may not do this.'));
        } catch (ValidationException $e) {
            return Response::error(implode(' ', array_filter($e->validator->errors()->all(), is_string(...))));
        } catch (ActionFailed $e) {
            return Response::error($e->getMessage());
        }
    }

    private function perform(Request $request): PlainAnswer
    {
        // Not listed for a read-only token either, unless a tool changes shouldRegister().
        parent::shouldRegister() || throw new AuthorizationException;
        $this->may() || throw new AuthorizationException;

        $connection = (new (static::resource()::model()))->getConnection();
        $answer = $connection->transaction(function () use ($connection, $request): PlainAnswer {
            $level = $connection->transactionLevel();
            $answer = PlainAnswer::of($this->run($request), $this);
            $this->assertStillIn($connection, $level);
            if ($this->isReadOnly() || $answer->isError()) {
                // Undone: one with nothing in it takes its place.
                $connection->rollBack();
                $connection->beginTransaction();
            }

            return $answer;
        }, 3);
        $this->isReadOnly() || $answer->isError() || $this->log();

        return $answer;
    }

    /** A commit() in a tool, or a change of a table in MySQL, ends the transaction, and what was written can't be undone. */
    private function assertStillIn(Connection $connection, int $level): void
    {
        if ($connection->transactionLevel() === $level && $connection->getPdo()->inTransaction()) {
            return;
        }
        while ($connection->transactionLevel() < $level) { // For Laravel, which counts them, to end it.
            $connection->beginTransaction();
        }
        $connection->rollBack($level);
        throw new LogicException("The tool {$this->name()} ended the transaction it runs in, so what it wrote can't be undone. Leave out commit() and changes of tables, and end each transaction you begin.");
    }

    final public function isReadOnly(): bool
    {
        return parent::isReadOnly();
    }

    /**
     * Those they may do this with now. The resource is asked about each, so
     * narrow a long list first, and expect fewer than its limit:
     *
     *     $this->records(fn (Builder $sites) => $sites->latest()->limit(50))
     *
     * They come by id, also where your order has equal ones.
     *
     * @param  (Closure(Builder<covariant Model>): mixed)|null  $narrow
     * @return Collection<int, covariant Model>
     */
    final protected function records(?Closure $narrow = null): Collection
    {
        $query = static::resource()::query();
        $narrow === null || $narrow($query);

        $query->orderBy($query->getModel()->getQualifiedKeyName()); // Last, or equal ones come in any order, and a limit cuts anywhere.

        return $query->get()->filter($this->may(...))->values()->toBase();
    }

    /** The one with this id, if they may do this with it. For anyone who may not see it, it doesn't exist. */
    final protected function find(mixed $id): Model
    {
        $record = is_int($id) || is_string($id) ? static::resource()::query()->whereKey($id)->first() : null;
        if ($record === null || ! static::resource()::can($this->person(), EntityAbility::View->value, $record)) {
            throw (new ModelNotFoundException)->setModel(static::resource()::model());
        }
        $this->may($record) || throw new AuthorizationException;

        return $this->found[$id] = $record;
    }

    /** @return array<int, string> the names of the workspaces where they may do this, by id: for a new one */
    final protected function workspaces(): array
    {
        $entity = static::resource()::entity();

        return $entity === null ? [] : Reach::where(Auth::user(), $entity, static::ability());
    }

    /** A link in the customer panel for this person (CustomerLink::to()). */
    final protected function link(string $route, Model $record, int $minutes = CustomerLink::MINUTES): string
    {
        return CustomerLink::to($route, $record, $this->person(), $minutes);
    }

    /** As the screens do: that it was done, with what, by whom. Sunrice Admin adds the name of the token. */
    private function log(): void
    {
        $resource = static::resource();
        foreach ($this->found ?: [null] as $record) {
            app(ActivityLog::class)->record($this->name(), $resource::key(), $record, $record === null ? null : $resource::title($record));
        }
    }

    private function may(?Model $record = null): bool
    {
        return static::resource()::can($this->person(), static::ability()->value, $record);
    }

    private function person(): Authenticatable&Authorizable
    {
        $user = Auth::user();

        return $user instanceof Authorizable ? $user : throw new AuthorizationException;
    }
}
