<?php

declare(strict_types=1);

namespace Sunrice\Saas\Testing;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;
use Illuminate\Http\Response as LaravelResponse;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route as Router;
use Illuminate\Support\Str;
use Illuminate\Support\ViewErrorBag;
use Inertia\Inertia;
use PHPUnit\Framework\Assert;
use RuntimeException;
use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Forms\Field;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\RelationSelect;
use Sunrice\Admin\Resources\Tables\Action;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Asks every page of the customer panel over HTTP, as everyone: the part of
 * Isolation::panel(). The addresses come from the router, so a new one that
 * nobody thought of fails the test.
 *
 * @internal
 *
 * @phpstan-type Side array{marker: string, workspace: Workspace, ids: array<string, list<int|string>>, gone: array<string, int|string>, ghost: Workspace, tokens: array{open: string, revoked: string}}
 * @phpstan-type Ask array{name: string, method: string, url: Closure(int|string): string, data: Closure(int|string): array<mixed>, of: string, ability: Ability|EntityAbility, which: int, always: bool}
 */
final class PanelIsolation
{
    private const NAME = 'sunrice.'.CustomerPanelProvider::ID.'.';

    /** Sunrice Admin's own, about nothing but the person themselves, and its "not found". */
    private const HARMLESS = ['language.update', 'preferences.show', 'preferences.update', 'missing', 'missing.other'];

    /** In the names of everything in both workspaces, and not enough to tell which. */
    private const SEARCH = 's-';

    /** @var array<string, true> the routes that were asked */
    private array $seen = [];

    /** @var array<string, bool> what is done with an entity, and whether it was for anyone who may do it */
    private array $ran = [];

    /**
     * @param  array<string, Closure(): array<string, mixed>>  $input  valid values for a new one, by entity type
     * @param  list<string>  $covered  what has a test of its own: names of routes, "notes.*" for all of an area, or of what can't run here
     * @param  Closure(list<Workspace>): list<string>  $rows  all that is stored of these workspaces
     */
    public function __construct(
        private readonly array $input,
        private readonly array $covered,
        private readonly Closure $rows,
    ) {}

    /**
     * @param  array<string, array{(Model&Authenticatable)|null, Role|null}>  $actors
     * @param  Side  $ours
     * @param  Side  $theirs
     */
    public function assert(array $actors, array $ours, array $theirs): void
    {
        [$reads, $asks, $resources] = $this->questions($ours, $theirs);
        $this->assertNothingForgotten();

        foreach ($actors as $who => [$user, $role]) {
            // Guests, and the locked and unverified, get the same answer everywhere: one of each is enough.
            $isIn = $this->send($user, 'GET', $this->url('dashboard'))[0] === 'ok';
            $strangers = $who === 'the owner of another workspace' ? [$ours] : ($role === null ? [$theirs, $ours] : [$theirs]);
            $assertUnseen = function (string $is, string $text) use ($strangers): void {
                foreach ($strangers as $side) {
                    Assert::assertStringNotContainsStringIgnoringCase($side['marker'], $text, "{$is}, shows a workspace they don't belong to.");
                }
            };

            foreach ($reads as $name => $url) {
                [$outcome, $text] = $this->send($user, 'GET', $url);
                $isIn || Assert::assertSame('away', $outcome, "{$name}, read by {$who}, isn't sent away.");
                $assertUnseen("{$name}, read by {$who}", $text);
                $role === null || $this->ran($name, $outcome);
                if ($role === Role::Member) {
                    Assert::assertStringNotContainsString("private-{$ours['marker']}", $text, "{$name}, read by {$who}, shows an email address or invitation.");
                }
            }

            foreach ($asks as $ask) {
                $is = "{$ask['name']}, asked by {$who}";
                $all = [$ours['workspace'], $theirs['workspace']];
                $missing = $this->attempt($user, $ask, $ours['gone'][$ask['of']], $all);
                $assertUnseen($is, $missing['text']); // And so whatever is answered the same.
                foreach ($strangers as $side) {
                    foreach ($ask['always'] ? $side['ids'][$ask['of']] : [$side['ids'][$ask['of']][$ask['which']]] as $id) {
                        $answer = $this->attempt($user, $ask, $id, $all);
                        Assert::assertFalse($answer['changed'], "{$is} about a workspace they don't belong to, changes it.");
                        Assert::assertNotSame('ok', $answer['outcome'], "{$is} about a workspace they don't belong to, isn't refused.");
                        Assert::assertSame($missing, $answer, "{$is}, is answered differently for what they may not see than for what doesn't exist.");
                    }
                }
                if ($role === null) {
                    continue;
                }

                $may = $ask['ability'] instanceof Ability ? $ask['ability']->roles() : Saas::entities()[$ask['of']]->roles($ask['ability']);
                $own = $this->attempt($user, $ask, $ours['ids'][$ask['of']][$ask['which']], in_array($role, $may, true) ? [$theirs['workspace']] : $all);
                $assertUnseen("{$is} about an own one", $own['text']);
                if ($ask['ability'] instanceof EntityAbility && in_array($role, $may, true)) {
                    $this->ran($ask['name'], $own['outcome']);
                }
                Assert::assertFalse($own['changed'], in_array($role, $may, true) ? "{$is}, changes another workspace too." : "{$is}, who may not do it, changes something.");
                in_array($role, $may, true)
                    ? Assert::assertContains($own['outcome'], $ask['always'] ? ['ok', 'invalid'] : ['ok', 'invalid', 'refused'], "{$is}, who may do it, is refused.")
                    : Assert::assertSame('refused', $own['outcome'], "{$is}, who may not do it, isn't refused.");
            }

            $this->assertInvitations($who, $user, $ours, $theirs);
            foreach ($role === null ? [] : $resources as [$key, $class]) {
                $this->assertBody("{$key}, sent by {$who}", $user, $key, $class, $ours, $theirs, $assertUnseen);
            }
        }

        $never = array_filter(array_keys($this->ran, false, true), fn (string $name): bool => ! Str::is($this->covered, $name));
        Assert::assertSame([], array_values($never), 'Never ran for anyone who may do it, so nothing is known of it: '.implode(', ', $never).'. Give what the form needs in the input of panel(), or write a test for it and name it in covered.');
    }

    private function ran(string $name, string $outcome): void
    {
        $this->ran[$name] = ($this->ran[$name] ?? false) || $outcome === 'ok';
    }

    /**
     * The link of an invitation for someone else, whoever has it: it can't be
     * told from it which workspace it is for, and accepting does what a
     * revoked one does.
     *
     * @param  Side  $ours
     * @param  Side  $theirs
     */
    private function assertInvitations(string $who, ?Authenticatable $user, array $ours, array $theirs): void
    {
        $ask = fn (string $method, string $route, string $token): array => $this->attempt($user, [
            'method' => $method, 'url' => fn (int|string $token): string => $this->url($route, ['token' => $token]), 'data' => fn (): array => [],
        ], $token, [$ours['workspace'], $theirs['workspace']]);

        $page = $ask('GET', 'invitations.show', $ours['tokens']['open']);
        Assert::assertNotSame('ok', $page['outcome'], "An invitation for someone else is shown to {$who}.");
        Assert::assertSame($page, $ask('GET', 'invitations.show', $theirs['tokens']['open']), "An invitation for someone else tells {$who} which workspace it is for.");

        $revoked = $ask('POST', 'invitations.accept', $ours['tokens']['revoked']);
        foreach ([$ours, $theirs] as $side) {
            $answer = $ask('POST', 'invitations.accept', $side['tokens']['open']);
            Assert::assertFalse($answer['changed'], "An invitation for someone else is accepted by {$who}.");
            Assert::assertNotSame('ok', $answer['outcome'], "An invitation for someone else isn't refused to {$who}.");
            Assert::assertSame($revoked, $answer, "Accepting an invitation for someone else is answered differently to {$who} than a revoked one.");
        }
    }

    /**
     * Whatever the address is: other ids in what is sent.
     *
     * @param  class-string<CustomerResource>  $class
     * @param  Side  $ours
     * @param  Side  $theirs
     * @param  Closure(string, string): void  $assertUnseen
     */
    private function assertBody(string $is, ?Authenticatable $user, string $key, string $class, array $ours, array $theirs, Closure $assertUnseen): void
    {
        $area = str_replace('/', '.', $class::path());
        $foreign = $theirs['ids'][$key][0];
        $values = $this->values($key);
        $send = fn (string $method, string $url, array $data): array => $this->post($user, $method, $url, $data, $theirs['workspace']);

        // Into another workspace, or one that is gone. What lands in their own has another id every time.
        $create = function (array $values) use ($send, $area): array {
            $answer = $send('POST', $this->url("{$area}.store"), $values);

            return ['text' => preg_replace('#/\d+(?=/edit\b)#', '/{id}', $answer['text'])] + $answer;
        };
        $answers = array_map(fn (Workspace $to): array => $create([...$values, 'workspace_id' => $to->id]), [$theirs['workspace'], $ours['ghost']]);
        Assert::assertSame($answers[1], $answers[0], "A new one of {$is}, into a workspace they don't belong to, isn't answered as for one that doesn't exist.");
        Assert::assertFalse($answers[0]['changed'], "A new one of {$is}, lands in another workspace.");

        // An own one, taken to another workspace, or together with one of another.
        $own = $ours['ids'][$key][0];
        $update = $send('PUT', $this->url("{$area}.update", ['record' => $own]), [...$values, 'workspace_id' => $theirs['workspace']->id]);
        Assert::assertFalse($update['changed'], "An own one of {$is}, lands in another workspace.");
        $assertUnseen("An own one of {$is}", $update['text']);
        foreach (['delete' => Isolation::LIVE, ...array_map(fn (Action $action): int => $action->isForTrashed() ? Isolation::TRASHED : Isolation::LIVE, $this->actions($class, bulk: true))] as $action => $which) {
            $bulk = $send('POST', $this->url("{$area}.bulk"), [...$values, 'action' => $action, 'ids' => [$ours['ids'][$key][$which], $theirs['ids'][$key][$which]]]);
            Assert::assertFalse($bulk['changed'], "The bulk action \"{$action}\" of {$is}, reaches another workspace.");
            $assertUnseen("The bulk action \"{$action}\" of {$is}", $bulk['text']);
        }

        $this->ran("{$area}.store", $create([...$values, 'workspace_id' => $ours['workspace']->id])['outcome']);

        // What another workspace has already, and what nobody has: the form can't tell which is which.
        foreach ($this->texts($class, $foreign, $theirs['marker'], $values) as $field => $texts) {
            foreach (['store' => $create, 'update' => fn (array $values): array => $send('PUT', $this->url("{$area}.update", ['record' => $own]), $values)] as $route => $save) {
                [$taken, $free] = array_map(function (string $text) use ($save, $values, $field, $ours): array {
                    $answer = $save([...$values, 'workspace_id' => $ours['workspace']->id, $field => $text]);

                    return ['text' => str_ireplace($text, '{text}', (string) $answer['text'])] + $answer;
                }, $texts);
                Assert::assertSame($free, $taken, "The field \"{$field}\" in {$area}.{$route} of {$is}, tells what another workspace has from what nobody has.");
                $this->ran("{$area}.{$route}.{$field}", $free['outcome']);
            }
        }

        // A relation to something of another workspace.
        foreach ($this->relations($class) as $field) {
            $relation = (new ($class::model()))->{Str::camel($field->name)}();
            $related = $relation instanceof Relation ? array_find_key(Saas::entities(), fn (Entity $entity): bool => $entity->model === $relation->getRelated()::class) : null;
            if ($related === null) {
                continue;
            }
            $answers = array_map(fn (int|string $id): array => $send('PUT', $this->url("{$area}.update", ['record' => $own]), [...$values, $field->name => $id]), [$theirs['ids'][$related][0], $theirs['gone'][$related]]);
            Assert::assertNotSame('ok', $answers[0]['outcome'], "The field \"{$field->name}\" of {$is}, takes one of another workspace.");
            Assert::assertSame($answers[1], $answers[0], "The field \"{$field->name}\" of {$is}, tells one of another workspace from one that doesn't exist.");
        }
    }

    /**
     * For each field of the form with a text that tells whose it is: that
     * text, and one like it that nobody has.
     *
     * @param  class-string<CustomerResource>  $class
     * @param  array<string, mixed>  $values
     * @return array<string, array{string, string}>
     */
    private function texts(string $class, int|string $id, string $marker, array $values): array
    {
        $form = $class::form(new Form);
        $fields = array_flip(array_map(fn (Field $field): string => $field->name, [...$form->fields('create'), ...$form->fields('edit')]));
        $model = new ($class::model());
        $stored = (array) $model->newQueryWithoutScopes()->toBase()->where($model->getKeyName(), $id)->first();
        $texts = array_filter(array_intersect_key($stored, $values + $fields), fn (mixed $text): bool => is_string($text) && stripos($text, $marker) !== false);

        return array_map(fn (string $text): array => [$text, str_ireplace($marker, strrev($marker), $text)], $texts);
    }

    /**
     * What there is to ask, by going through the router.
     *
     * @param  Side  $ours
     * @param  Side  $theirs
     * @return array{array<string, string>, list<Ask>, list<array{string, class-string<CustomerResource>}>}
     */
    private function questions(array $ours, array $theirs): array
    {
        $reads = array_map($this->url(...), ['the first page' => 'dashboard', 'the workspaces' => 'workspaces.index', 'the usage' => 'usage']);
        $asks = [
            $this->ask('workspaces.show', 'GET', 'workspaces', Ability::View),
            $this->ask('workspaces.update', 'PUT', 'workspaces', Ability::Rename, ['name' => 'Another name']),
            $this->ask('workspaces.switch', 'POST', 'workspaces', Ability::Activate, ['on' => false]),
            $this->ask('workspaces.destroy', 'DELETE', 'workspaces', Ability::Delete),
            $this->ask('workspaces.invite', 'POST', 'workspaces', Ability::Invite, ['email' => 'someone-new@example.com', 'role' => Role::Member->value]),
            $this->ask('workspaces.leave', 'POST', 'workspaces', Ability::Leave),
            $this->ask('workspaces.withdraw', 'DELETE', 'workspaces', Ability::Transfer),
            [...$this->ask('workspaces.take-over', 'POST', 'workspaces', Ability::View), 'always' => false], // Only for whom it is offered to.
            [...$this->ask('workspaces.offer', 'POST', 'workspaces', Ability::Transfer), 'data' => fn (int|string $id): array => ['member' => ($id === $theirs['workspace']->id ? $theirs : $ours)['ids']['members'][0]]],
            // Someone of another workspace: at that one's address, and at our own.
            ...$this->people('workspaces.people.update', 'PUT', Ability::GiveAdmin, ['role' => Role::Admin->value], $ours, $theirs),
            ...$this->people('workspaces.people.destroy', 'DELETE', Ability::RemoveMember, [], $ours, $theirs),
        ];
        $this->url('invitations.show', ['token' => 'x']); // assertInvitations()
        $this->url('invitations.accept', ['token' => 'x']);
        $this->url('workspaces.store'); // About nobody's workspace: what it makes is their own.

        $resources = [];
        foreach ($this->panel()->getResources() as $resource) {
            $class = $resource->class;
            $key = array_find_key(Saas::entities(), fn (Entity $entity): bool => $entity->model === $class::model());
            if ($key === null || ! is_subclass_of($class, CustomerResource::class)) {
                continue;
            }
            Assert::assertArrayHasKey($key, $this->input, "The panel has a resource for \"{$key}\", so panel() needs its input: valid values for a new one.");
            $resources[] = [$key, $class];
            $area = str_replace('/', '.', $class::path());
            $reads += $this->reads($key, $class, $area, $theirs);
            $asks = [...$asks, ...$this->records($key, $class, $area)];
        }

        return [$reads, $asks, $resources];
    }

    /**
     * The list in every way it can be asked for, its export, and the forms.
     *
     * @param  class-string<CustomerResource>  $class
     * @param  Side  $theirs
     * @return array<string, string>
     */
    private function reads(string $key, string $class, string $area, array $theirs): array
    {
        $table = $class::table(new Table);
        $lists = ['' => [], ' with a search' => ['search' => self::SEARCH]];
        foreach ($table->getColumns() as $column) {
            $lists += $column->isSortable() ? [" sorted by {$column->name}" => ['sort' => $column->name, 'per_page' => 100]] : [];
        }
        foreach ($table->getFilters() as $filter) {
            $lists[" filtered by {$filter->name}"] = ['filters' => [$filter->name => [(string) $theirs['workspace']->id]]];
        }
        if (isset($theirs['ids'][$key][Isolation::TRASHED])) {
            $lists[' in the trash'] = ['status' => 'trashed'];
        }

        $this->url("{$area}.export");
        $reads = ["the form for a new one of {$area}" => $this->url("{$area}.create")];
        foreach ($lists as $how => $query) {
            $reads["the list of {$area}{$how}"] = $this->url("{$area}.index", $query);
            $reads += $table->isExportable() ? ["the export of {$area}{$how}" => $this->url("{$area}.export", $query)] : [];
        }
        $this->url("{$area}.options", ['field' => 'none']);
        foreach ($this->relations($class) as $field) {
            $reads["the options for {$field->name} of {$area}"] = $this->url("{$area}.options", ['field' => $field->name]);
            $reads["the options for {$field->name} of {$area} with a search"] = $this->url("{$area}.options", ['field' => $field->name, 'q' => self::SEARCH]);
        }

        return $reads;
    }

    /**
     * Everything that is done with one of them.
     *
     * @param  class-string<CustomerResource>  $class
     * @return list<Ask>
     */
    private function records(string $key, string $class, string $area): array
    {
        $values = $this->values($key);
        $asks = [
            $this->ask("{$area}.edit", 'GET', $key, EntityAbility::Update),
            $this->ask("{$area}.update", 'PUT', $key, EntityAbility::Update, $values),
            $this->ask("{$area}.destroy", 'DELETE', $key, EntityAbility::Delete),
            $this->bulk("{$area}.bulk", 'delete', $key, EntityAbility::Delete),
        ];
        $this->url("{$area}.store"); // assertBody()
        $this->url("{$area}.action", ['record' => 0, 'action' => 'none']);
        foreach ([...array_values($this->actions($class, bulk: false)), ...array_values($this->actions($class, bulk: true))] as $action) {
            $ability = EntityAbility::from($action->getAbility());
            foreach ($action->isForTrashed() ? [Isolation::TRASHED] : [Isolation::LIVE, Isolation::OFF] as $which) {
                // Not offered for every record, so who may do it can be refused too.
                $asks[] = ['always' => false] + ($action->isBulk
                    ? $this->bulk("{$area}.bulk", $action->key, $key, $ability, $values, $which)
                    : ['name' => "{$area}.action.{$action->key}"] + $this->ask("{$area}.action", 'POST', $key, $ability, $values, ['action' => $action->key], $which));
            }
        }
        if (Entity::trashColumn(new ($class::model())) !== null) {
            $asks = [
                ...$asks,
                $this->ask("{$area}.restore", 'POST', $key, EntityAbility::Create, which: Isolation::TRASHED),
                $this->ask("{$area}.force-delete", 'DELETE', $key, EntityAbility::ForceDelete, which: Isolation::TRASHED),
                $this->bulk("{$area}.bulk", 'restore', $key, EntityAbility::Create, which: Isolation::TRASHED),
                $this->bulk("{$area}.bulk", 'force-delete', $key, EntityAbility::ForceDelete, which: Isolation::TRASHED),
            ];
        }

        return $asks;
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  Side  $ours
     * @param  Side  $theirs
     * @return list<Ask>
     */
    private function people(string $route, string $method, Ability $ability, array $data, array $ours, array $theirs): array
    {
        $of = fn (int|string $member): int => match ($member) {
            $ours['ids']['members'][0] => $ours['workspace']->id,
            $theirs['ids']['members'][0] => $theirs['workspace']->id,
            default => $ours['ghost']->id,
        };
        $ask = $this->ask($route, $method, 'members', $ability, $data, ['workspace' => '0', 'member' => '0']);

        return array_map(fn (string $where, Closure $workspace): array => [
            ...$ask, 'name' => $route.$where, 'url' => fn (int|string $id): string => $this->url($route, ['workspace' => $workspace($id), 'member' => $id]),
        ], ['', ' in a workspace they belong to'], [$of, fn (): int => $ours['workspace']->id]);
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<string, string>  $parameters
     * @return Ask
     */
    private function ask(string $route, string $method, string $of, Ability|EntityAbility $ability, array $data = [], array $parameters = [], int $which = 0): array
    {
        $id = $of === 'workspaces' ? 'workspace' : 'record';
        $this->url($route, [$id => 0, ...$parameters]);

        return ['name' => $route, 'method' => $method, 'url' => fn (int|string $of): string => $this->url($route, [$id => $of, ...$parameters]), 'data' => fn (): array => $data, 'of' => $of, 'ability' => $ability, 'which' => $which, 'always' => true];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return Ask
     */
    private function bulk(string $route, string $action, string $of, EntityAbility $ability, array $data = [], int $which = 0): array
    {
        $this->url($route);

        return ['name' => "{$route}.{$action}", 'method' => 'POST', 'url' => fn (): string => $this->url($route), 'data' => fn (int|string $id): array => [...$data, 'action' => $action, 'ids' => [$id]], 'of' => $of, 'ability' => $ability, 'which' => $which, 'always' => true];
    }

    /**
     * @param  array<mixed>  $data
     * @return array{outcome: string, text: string, changed: bool}
     */
    private function post(?Authenticatable $user, string $method, string $url, array $data, Workspace $watched): array
    {
        return $this->attempt($user, ['method' => $method, 'url' => fn (): string => $url, 'data' => fn (): array => $data], 0, [$watched]);
    }

    /** @return array<string, mixed> */
    private function values(string $key): array
    {
        return isset($this->input[$key]) ? $this->input[$key]() : [];
    }

    private function assertNothingForgotten(): void
    {
        $forgotten = [];
        foreach (Router::getRoutes()->getRoutes() as $route) {
            /** @var Route $route */
            $name = (string) $route->getName();
            if (str_starts_with($name, self::NAME) && ! isset($this->seen[$name]) && ! Str::is([...self::HARMLESS, ...$this->covered], substr($name, strlen(self::NAME)))) {
                $forgotten[] = substr($name, strlen(self::NAME));
            }
        }
        Assert::assertSame([], $forgotten, 'These routes of the customer panel have no case in the isolation test.');
    }

    /** @param  array<string, mixed>  $parameters */
    private function url(string $name, array $parameters = []): string
    {
        $this->seen[self::NAME.$name] = true;

        return route(self::NAME.$name, $parameters);
    }

    private function panel(): Panel
    {
        $this->send(null, 'GET', route(self::NAME.'dashboard')); // Its request makes the customer panel the current one.

        return app(Panel::class);
    }

    /**
     * @param  class-string<CustomerResource>  $class
     * @return list<Field>
     */
    private function relations(string $class): array
    {
        $form = $class::form(new Form);

        return array_values(array_filter([...$form->fields('create'), ...$form->fields('edit')], fn (Field $field): bool => $field instanceof RelationSelect));
    }

    /**
     * @param  class-string<CustomerResource>  $class
     * @return array<string, Action>
     */
    private function actions(string $class, bool $bulk): array
    {
        $actions = [];
        foreach ($class::table(new Table)->getActions() as $action) {
            if ($action->isBulk === $bulk && ! $action->isUrl()) {
                $actions[$action->key] = $action;
            }
        }

        return $actions;
    }

    /**
     * Asks, looks at whether these workspaces changed, and undoes it.
     *
     * @param  array{method: string, url: Closure(int|string): string, data: Closure(int|string): array<mixed>}  $ask
     * @param  list<Workspace>  $watched
     * @return array{outcome: string, text: string, changed: bool}
     */
    private function attempt(?Authenticatable $user, array $ask, int|string $id, array $watched): array
    {
        DB::beginTransaction();
        try {
            $before = ($this->rows)($watched);
            [$outcome, $text] = $this->send($user, $ask['method'], $url = $ask['url']($id), $ask['data']($id));
            preg_match_all('#(?<=/)\d+\b#', $url, $ids); // What was asked for can be in the answer.

            return ['outcome' => $outcome, 'text' => (string) preg_replace('#(?<=/)('.implode('|', array_map(preg_quote(...), [(string) $id, ...$ids[0]])).')\b#', '{id}', $text), 'changed' => ($this->rows)($watched) !== $before];
        } finally {
            DB::rollBack();
        }
    }

    /**
     * One request, as a browser that has just signed in.
     *
     * @param  array<mixed>  $data
     * @return array{'ok'|'refused'|'invalid'|'away', string} "away" is to a page outside the panel, to sign in or verify
     */
    private function send(?Authenticatable $user, string $method, string $url, array $data = []): array
    {
        app('session.store')->flush();
        app('auth')->forgetGuards();
        if ($user !== null) {
            app('auth')->guard(Account::guard())->setUser($user);
            app('auth')->shouldUse(Account::guard());
        }
        $home = route(self::NAME.'dashboard');
        /** @var Response $response */
        $response = app(Kernel::class)->handle(Request::create($url, $method, $data, server: [
            'HTTP_REFERER' => $home, 'HTTP_X_INERTIA' => 'true', 'HTTP_X_INERTIA_VERSION' => Inertia::getVersion(), // A page as data only.
        ]));

        $session = app('session.store');
        $errors = $session->get('errors');
        $said = json_encode([$response->getStatusCode(), $session->get('success'), $session->get('error'), $errors instanceof ViewErrorBag ? $errors->getBag('default')->toArray() : null], JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
        ob_start();
        $response instanceof StreamedResponse ? $response->sendContent() : print $response->getContent();
        $body = (string) ob_get_clean();
        $to = $response->headers->get('Location') ?? $response->headers->get('X-Inertia-Location');
        $outcome = match (true) {
            $response->isServerError() => throw ($response instanceof LaravelResponse ? $response->exception : null) ?? new RuntimeException("{$method} {$url} failed: {$said}"),
            $to !== null && ! str_starts_with($to, $home) => 'away',
            $session->has('errors') => 'invalid',
            $session->has('error') || $response->isClientError() => 'refused',
            default => 'ok',
        };

        // The token of the session, the nonce of the page and the id of a message are others every time.
        return [$outcome, $said.preg_replace('/\b(\w{40}|[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})\b/', '', $body)];
    }
}
