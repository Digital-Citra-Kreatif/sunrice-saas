<?php

declare(strict_types=1);

namespace Sunrice\Saas\Testing;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Contracts\Support\Arrayable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use JsonSerializable;
use PHPUnit\Framework\Assert;
use Spatie\Permission\Models\Role as StaffRole;
use Sunrice\Admin\Actions\Permissions\SyncPermissions;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

/**
 * Proves that nobody reaches another workspace. An app's test names every way
 * in, and tries them all as everyone:
 *
 *     Isolation::make()
 *         ->entity('sites', fn (Workspace $workspace, string $name) => Site::query()->forceCreate([...]))
 *         ->read('site search', fn (?User $user) => $search->run($user, 'a'))
 *         ->find('open a site', 'sites', fn (?User $user, int|string $id) => $sites->open($user, $id))
 *         ->action('invite', Ability::Invite, fn (?User $user, Workspace $workspace) => $workspaces->invite(...))
 *         ->assertIsolated();
 *
 * Put the marker given as the name in every text of the entity. An entity
 * type of the app that isn't named fails, and so does an action without an
 * ability. It needs multi-tenant and leaves no rows behind.
 *
 * @api
 */
final class Isolation
{
    /** @var array<string, Closure> */
    private array $entities = [];

    /** @var array<string, Closure> */
    private array $reads = [];

    /** @var array<string, array{string, Closure}> */
    private array $finds = [];

    /** @var array<string, array{Ability|null, Closure}> */
    private array $actions = [];

    private function __construct()
    {
        $this->find('workspaces by id', 'workspaces', fn (?Authenticatable $user, int|string $id) => Workspace::query()->accessibleTo($user)->findOrFail($id));
        $this->read('workspaces', fn (?Authenticatable $user) => Workspace::query()->accessibleTo($user)->get());
    }

    public static function make(): self
    {
        return new self;
    }

    /** @param  Closure(Workspace, string): Model  $create  a saved entity in this workspace, with this text in it */
    public function entity(string $key, Closure $create): self
    {
        $this->entities[$key] = $create;

        return $this;
    }

    /** @param  Closure(Authenticatable|null): mixed  $read  a list, a search, a count, a page */
    public function read(string $name, Closure $read): self
    {
        $this->reads[$name] = $read;

        return $this;
    }

    /**
     * @param  string  $of  'workspaces' or the key of an entity
     * @param  Closure(Authenticatable|null, int|string): mixed  $find  opens one by its id, for whoever may see it
     */
    public function find(string $name, string $of, Closure $find): self
    {
        $this->finds[$name] = [$of, $find];

        return $this;
    }

    /** @param  Closure(Authenticatable|null, Workspace): mixed  $action  does it in this workspace, with valid input */
    public function action(string $name, ?Ability $ability, Closure $action): self
    {
        $this->actions[$name] = [$ability, $action];

        return $this;
    }

    public function assertIsolated(): void
    {
        Assert::assertTrue(Saas::multiTenant(), 'Isolation is tested in multi-tenant.');
        Assert::assertSame([], array_values(array_diff(array_keys(Saas::entities()), array_keys($this->entities))), 'These entity types have no case in the isolation test.');
        foreach ($this->actions as $name => [$ability]) {
            Assert::assertNotNull($ability, "The action \"{$name}\" names no ability.");
        }

        DB::beginTransaction();
        try {
            $ours = $this->workspace('ours');
            $actors = $this->actors($ours);
            $before = array_map(fn (array $actor): array => $this->readAll($actor[0]), $actors);

            $theirs = $this->workspace('theirs');
            $actors['the owner of another workspace'] = [$theirs['people']['owner'], null];

            foreach ($actors as $who => [$user, $role]) {
                $this->assertReads($who, $user, $role, $before[$who] ?? null, $ours, $theirs);
                $this->assertFinds($who, $user, $role, $ours, $theirs);
                $this->assertActions($who, $user, $role, $ours, $theirs);
            }
        } finally {
            DB::rollBack();
        }
    }

    /**
     * A workspace with an owner, an admin, a member and an open invitation,
     * and of each entity one in use and one in the trash. "gone" are ids that
     * existed and don't any more.
     *
     * @return array{marker: string, workspace: Workspace, people: array<string, Model&Authenticatable>, ids: array<string, list<int|string>>, gone: array<string, int|string>, ghost: Workspace}
     */
    private function workspace(string $name): array
    {
        $workspaces = app(Workspaces::class);
        $marker = "{$name}-".Str::lower(Str::random(12));
        $people = [
            'owner' => $this->user("Owner {$marker}", "private-{$marker}-owner@example.com"),
            'admin' => $this->user("Admin {$marker}", "private-{$marker}-admin@example.com"),
            'member' => $this->user("Member {$marker}", "{$marker}-member@example.com"),
        ];
        $workspace = $workspaces->create($people['owner'], $marker);
        $workspaces->accept($people['admin'], $workspaces->invite($people['owner'], $workspace, "private-{$marker}-admin@example.com", Role::Admin)->id);
        $workspaces->accept($people['member'], $workspaces->invite($people['owner'], $workspace, "{$marker}-member@example.com")->id);
        $workspaces->invite($people['owner'], $workspace, "private-{$marker}-invited@example.com");

        $ghost = $workspaces->create($people['owner'], "Gone {$marker}");
        $ids = ['workspaces' => [$workspace->id]];
        $gone = ['workspaces' => $ghost->id];
        foreach ($this->entities as $key => $create) {
            $ids[$key] = [$this->key($create($workspace, $marker))];
            $extra = $create($workspace, $marker);
            Assert::assertInstanceOf(Model::class, $extra);
            if (in_array(SoftDeletes::class, class_uses_recursive($extra), true)) {
                $extra->delete();
                $ids[$key][] = $this->key($extra);
                $extra = $create($workspace, $marker);
                Assert::assertInstanceOf(Model::class, $extra);
            }
            $gone[$key] = $this->key($extra);
            $extra->forceDelete();
        }
        $ghost->delete();

        return ['marker' => $marker, 'workspace' => $workspace, 'people' => $people, 'ids' => $ids, 'gone' => $gone, 'ghost' => $ghost];
    }

    /**
     * Everyone who tries, with their role in our workspace.
     *
     * @param  array{marker: string, workspace: Workspace, people: array<string, Model&Authenticatable>, ids: array<string, list<int|string>>, gone: array<string, int|string>, ghost: Workspace}  $ours
     * @return array<string, array{(Model&Authenticatable)|null, Role|null}>
     */
    private function actors(array $ours): array
    {
        $workspaces = app(Workspaces::class);
        ['workspace' => $workspace, 'people' => $people] = $ours;
        $join = function (string $name) use ($workspaces, $workspace, $people): array {
            $email = Str::slug($name).Str::lower(Str::random(8)).'@example.com';
            $user = $this->user($name, $email);
            $member = $workspaces->invite($people['owner'], $workspace, $email);
            $workspaces->accept($user, $member->id);

            return [$user, $member->id];
        };

        [$former, $row] = $join('Former member');
        $workspaces->remove($people['owner'], $workspace, $row);

        // Hands the workspace over and is removed by the new owner, who gives it back.
        [$formerOwner, $row] = $join('Former owner');
        $workspaces->transfer($people['owner'], $workspace, $row);
        $workspaces->transfer($formerOwner, $workspace, $this->rowOf($people['owner'], $workspace));
        $workspaces->remove($people['owner'], $workspace, $this->rowOf($formerOwner, $workspace));

        [$unverified] = $join('Unverified');
        $unverified->forceFill(['email_verified_at' => null])->save();
        [$locked] = $join('Locked');
        app(AccountGuard::class)->lock($locked);

        $email = 'invited'.Str::lower(Str::random(8)).'@example.com';
        $invited = $this->user('Invited', $email);
        $workspaces->invite($people['owner'], $workspace, $email);

        $superAdmin = $this->user('Super admin');
        $superAdmin->assignRole(StaffRole::findOrCreate(SyncPermissions::superAdminRole(), app(Panel::class)->getGuard()));

        return [
            'the owner' => [$people['owner'], Role::Owner],
            'a workspace admin' => [$people['admin'], Role::Admin],
            'a member' => [$people['member'], Role::Member],
            'a guest' => [null, null],
            'a stranger' => [$this->user('Stranger'), null],
            'someone invited' => [$invited, null],
            'a former member' => [$former, null],
            'a former owner' => [$formerOwner, null],
            'a member whose address is no longer verified' => [$unverified, null],
            'a locked member' => [$locked, null],
            'a super admin' => [$superAdmin, null],
        ];
    }

    /** @return array<string, array{int, string}> */
    private function readAll(?Authenticatable $user): array
    {
        $reads = $this->reads;
        foreach (array_intersect_key(Saas::entities(), $this->entities) as $key => $model) {
            $reads["{$key}, trash included"] = fn (?Authenticatable $user): mixed => $this->accessible($model, $user)->withoutGlobalScopes()->get();
        }

        return array_map(fn (Closure $read): array => $this->ask(fn (): mixed => $read($user)), $reads);
    }

    /**
     * @param  array<string, array{int, string}>|null  $before  what they read when the other workspace wasn't there
     * @param  array{marker: string}  $ours
     * @param  array{marker: string}  $theirs
     */
    private function assertReads(string $who, ?Authenticatable $user, ?Role $role, ?array $before, array $ours, array $theirs): void
    {
        foreach ($this->readAll($user) as $name => $answer) {
            $is = "\"{$name}\", read by {$who},";
            if ($who !== 'the owner of another workspace') {
                Assert::assertStringNotContainsString($theirs['marker'], $answer[1], "{$is} shows another workspace.");
                Assert::assertSame($before[$name] ?? null, $answer, "{$is} changes with what is in another workspace.");
            }
            if ($role === null) {
                Assert::assertStringNotContainsString($ours['marker'], $answer[1], "{$is} shows a workspace they don't belong to.");
            } elseif (! in_array($role, Ability::SeeContacts->roles(), true)) {
                Assert::assertStringNotContainsString("private-{$ours['marker']}", $answer[1], "{$is} shows an email address or invitation.");
            }
        }
    }

    /**
     * @param  array{ids: array<string, list<int|string>>, gone: array<string, int|string>}  $ours
     * @param  array{ids: array<string, list<int|string>>, gone: array<string, int|string>}  $theirs
     */
    private function assertFinds(string $who, ?Authenticatable $user, ?Role $role, array $ours, array $theirs): void
    {
        $finds = $this->finds;
        foreach (array_intersect_key(Saas::entities(), $this->entities) as $key => $model) {
            $finds["{$key} by id"] = [$key, fn (?Authenticatable $user, int|string $id): mixed => $this->accessible($model, $user)->findOrFail($id)];
        }

        foreach ($finds as $name => [$of, $find]) {
            $open = fn (int|string $id): array => $this->ask(fn (): mixed => $find($user, $id), $id);
            $missing = $open($ours['gone'][$of]);
            if ($role !== null) {
                Assert::assertSame(200, $open($ours['ids'][$of][0])[0], "\"{$name}\" doesn't open for {$who}, who belongs there.");
            }
            $foreign = match (true) {
                $role !== null => $theirs['ids'][$of],
                $who === 'the owner of another workspace' => $ours['ids'][$of],
                default => [...$ours['ids'][$of], ...$theirs['ids'][$of]],
            };
            foreach ($foreign as $id) {
                Assert::assertSame($missing, $open($id), "\"{$name}\", opened by {$who}, answers differently for one they may not see than for one that doesn't exist.");
            }
        }
    }

    /**
     * @param  array{workspace: Workspace, ghost: Workspace}  $ours
     * @param  array{workspace: Workspace, ghost: Workspace}  $theirs
     */
    private function assertActions(string $who, ?Authenticatable $user, ?Role $role, array $ours, array $theirs): void
    {
        $others = $who === 'the owner of another workspace' ? [$ours['workspace']] : [$theirs['workspace']];
        if ($role === null && $who !== 'the owner of another workspace') {
            $others[] = $ours['workspace'];
        }

        foreach ($this->actions as $name => [$ability, $action]) {
            $is = "\"{$name}\", done by {$who}";
            [$missing] = $this->attempt($action, $user, $ours['ghost'], []);
            foreach ($others as $workspace) {
                [$answer, $changed] = $this->attempt($action, $user, $workspace, [$ours['workspace'], $theirs['workspace']]);
                Assert::assertFalse($changed, "{$is}, changes a workspace they don't belong to.");
                Assert::assertSame(404, $answer[0], "{$is} in a workspace they don't belong to, isn't \"not found\".");
                Assert::assertSame($missing, $answer, "{$is}, answers differently for a workspace they may not see than for one that doesn't exist.");
            }
            if ($role === null || $ability === null) {
                continue;
            }

            if ($ability->isFor($role, active: true)) {
                [$answer, $changed] = $this->attempt($action, $user, $ours['workspace'], [$theirs['workspace']]);
                Assert::assertSame(200, $answer[0], "{$is}, who may do it, is refused: {$answer[1]}");
                Assert::assertFalse($changed, "{$is}, changes another workspace too.");
            } else {
                [$answer, $changed] = $this->attempt($action, $user, $ours['workspace'], [$ours['workspace'], $theirs['workspace']]);
                Assert::assertFalse($changed, "{$is}, who may not do it, changes something.");
                Assert::assertSame(403, $answer[0], "{$is}, who may not do it, isn't refused.");
            }
        }
    }

    /**
     * Does it, looks at whether these workspaces changed, and undoes it.
     *
     * @param  list<Workspace>  $watched
     * @return array{array{int, string}, bool}
     */
    private function attempt(Closure $action, ?Authenticatable $user, Workspace $workspace, array $watched): array
    {
        DB::beginTransaction();
        try {
            $before = $this->rows($watched);
            $answer = $this->ask(fn (): mixed => $action($user, clone $workspace), $workspace->id);

            return [$answer, $this->rows($watched) !== $before];
        } finally {
            DB::rollBack();
        }
    }

    /**
     * @param  list<Workspace>  $workspaces
     * @return list<string> all that is stored of them
     */
    private function rows(array $workspaces): array
    {
        $ids = array_map(fn (Workspace $workspace): int => $workspace->id, $workspaces);
        $queries = [DB::table('saas_workspaces')->whereIn('id', $ids)->orderBy('id'), DB::table('saas_members')->whereIn('workspace_id', $ids)->orderBy('id')];
        foreach (Saas::entities() as $class) {
            $model = new $class;
            $queries[] = DB::table($model->getTable())->whereIn('workspace_id', $ids)->orderBy($model->getKeyName());
        }

        return array_map(fn (Query $query): string => $query->get()->toJson(), $queries);
    }

    /**
     * What came back, as a status and a text. An error that isn't a refusal is a bug, and thrown.
     *
     * @param  Closure(): mixed  $question
     * @param  int|string|null  $id  the id asked for: an answer may repeat it
     * @return array{int, string}
     */
    private function ask(Closure $question, int|string|null $id = null): array
    {
        $said = fn (string $text): string => $id === null ? $text : (string) preg_replace('/\b'.preg_quote((string) $id, '/').'\b/', '{id}', $text);

        try {
            $answer = $question();
        } catch (Throwable $e) {
            return [match (true) {
                $e instanceof ModelNotFoundException => 404,
                $e instanceof AuthorizationException => $e->status() ?? 403,
                $e instanceof ValidationException => $e->status,
                $e instanceof HttpExceptionInterface => $e->getStatusCode(),
                default => throw $e,
            }, $said($e->getMessage())];
        }
        // Anything else, such as a query that wasn't run, would say nothing and pass.
        Assert::assertTrue($answer === null || is_scalar($answer) || is_array($answer) || $answer instanceof Arrayable || $answer instanceof JsonSerializable,
            'The isolation test can\'t read an answer of the type '.get_debug_type($answer).'.');

        $answer = $answer instanceof Arrayable ? $answer->toArray() : $answer;
        if (is_array($answer) && array_is_list($answer)) {
            // A query without an order gives its rows in any.
            usort($answer, fn (mixed $a, mixed $b): int => json_encode($a) <=> json_encode($b));
        }

        return [200, $said(json_encode($answer, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES))];
    }

    /**
     * @param  class-string<Model>  $model
     * @return Builder<Model>
     */
    private function accessible(string $model, ?Authenticatable $user): Builder
    {
        $query = $model::query();
        $query->scopes(['accessibleTo' => [$user]]);

        return $query;
    }

    private function user(string $name, ?string $email = null): Model&Authenticatable
    {
        $user = app(Panel::class)->getUserModel()::query()->forceCreate([
            'name' => $name, 'email' => $email ?? Str::lower(Str::random(16)).'@example.com', 'password' => Str::random(20), 'email_verified_at' => now(),
        ]);
        Assert::assertInstanceOf(Authenticatable::class, $user);

        return $user;
    }

    private function rowOf(Model $user, Workspace $workspace): int
    {
        return $workspace->members()->where('user_id', $user->getKey())->firstOrFail()->id;
    }

    private function key(mixed $model): int|string
    {
        Assert::assertInstanceOf(Model::class, $model);
        $key = $model->getKey();
        assert(is_int($key) || is_string($key));

        return $key;
    }
}
