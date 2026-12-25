<?php

declare(strict_types=1);

namespace Sunrice\Saas\Testing;

use Closure;
use Illuminate\Auth\GenericUser;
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
use Sunrice\Admin\Actions\Ai\CreateAiToken;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Forms\Field;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\RelationSelect;
use Sunrice\Admin\Resources\Resource;
use Sunrice\Admin\Resources\Tables\Action;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Saas\Customer\OwnPlan;
use Sunrice\Saas\CustomerLink;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;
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
 * @phpstan-type Side array{marker: string, limit: int, invoice: int|null, workspace: Workspace, ids: array<string, list<int|string>>, gone: array<string, int|string>, ghost: Workspace, tokens: array{open: string, revoked: string}}
 * @phpstan-type Ask array{name: string, method: string, url: Closure(int|string, Authenticatable|null): string, data: Closure(int|string): array<mixed>, of: string, ability: Ability|EntityAbility, which: int, always: bool, type?: string, lists?: bool, tool?: string}
 */
final class PanelIsolation
{
    private const NAME = 'sunrice.'.CustomerPanelProvider::ID.'.';

    /** Sunrice Admin's own, about nothing but the person themselves, and its "not found". */
    private const HARMLESS = ['language.update', 'preferences.show', 'preferences.update', 'ai.index', 'ai.tokens.store', 'ai.tokens.destroy', 'missing', 'missing.other'];

    /** Among what is sent: this goes to the MCP endpoint, with a token that may only read if this is true. */
    private const READ_ONLY = 'isolation: read-only';

    /** In the names of everything in both workspaces, and not enough to tell which. */
    private const SEARCH = 's-';

    /** @var array<string, true> the routes that were asked */
    private array $seen = [];

    /** @var array<string, bool> what is done with an entity, and whether it was for anyone who may do it */
    private array $ran = [];

    /** @var array{string, string} of who is asked about now: one that may do everything, one that may only read */
    private array $tokens = ['', ''];

    /**
     * @param  array<string, (Closure(): array<string, mixed>)|(Closure(int|string): array<string, mixed>)|(Closure(int|string, Closure(string): (int|string)): array<string, mixed>)>  $input  valid values for a new one, by entity type, and what a tool or link gets
     * @param  list<string>  $covered  what has a test of its own: names of routes, "notes.*" for all of an area, or of what can't run here
     * @param  Closure(list<Workspace>): (Closure(): bool)  $watch  to ask afterwards whether these workspaces changed
     */
    public function __construct(
        private readonly array $input,
        private readonly array $covered,
        private readonly Closure $watch,
    ) {}

    /**
     * @param  array<string, array{(Model&Authenticatable)|null, Role|null}>  $actors
     * @param  Side  $ours
     * @param  Side  $theirs
     * @param  Closure(): mixed  $addOne  makes one more workspace, of people nobody here knows
     * @param  array{list<string>, list<string>}|null  $only  Isolation::only()
     */
    public function assert(array $actors, array $ours, array $theirs, Closure $addOne, ?array $only = null): void
    {
        Assert::assertTrue(Router::has(self::NAME.'dashboard'), 'There is no customer panel: is its provider registered, and is SUNRICE_MULTI_TENANT "true" in phpunit.xml?');
        [$reads, $asks, $resources] = $this->questions($ours, $theirs);
        $this->assertNothingForgotten();
        if ($only !== null) {
            [$parts, $who] = $only;
            $isAsked = fn (string $name): bool => Str::is($parts, $name);
            $names = [...array_keys($reads), ...array_column($asks, 'name'), ...array_map(fn (array $resource): string => $this->formOf($resource[1]), $resources), 'tools', 'invitations', 'plans', 'invoices'];
            Assert::assertSame([], array_values(array_filter($parts, fn (string $part): bool => ! array_any($names, fn (string $name): bool => Str::is($part, $name)))), 'The panel has no such parts.');
            Assert::assertSame([], array_values(array_diff($who, array_keys($actors))), 'There are no such people.');
            $actors = array_intersect_key($actors, array_flip($who));
            $reads = array_filter($reads, $isAsked, ARRAY_FILTER_USE_KEY);
            $asks = array_values(array_filter($asks, fn (array $ask): bool => $isAsked($ask['name'])));
            $resources = array_values(array_filter($resources, fn (array $resource): bool => $isAsked($this->formOf($resource[1]))));
        }
        config(['sunrice-admin.ai.requests_per_minute' => PHP_INT_MAX, 'sunrice-admin.ai.preauth_requests_per_minute' => PHP_INT_MAX]);
        $again = [];

        foreach ($actors as $who => [$user, $role]) {
            $this->tokens = $user === null ? ['', ''] : array_map(fn (bool $readOnly): string => app(CreateAiToken::class)->handle($user, 'Isolation test', $readOnly)[1], [false, true]);
            // Guests, and the locked and unverified, get the same answer everywhere: one of each is enough.
            $isIn = $this->send($user, 'GET', $this->url('dashboard'))[0] === 'ok';
            $strangers = $who === 'the owner of another workspace' ? [$ours] : ($role === null ? [$theirs, $ours] : [$theirs]);
            $assertUnseen = function (string $is, string $text) use ($strangers, $role, $ours): void {
                if ($role !== Role::Owner) {
                    Isolation::assertNothingOfOwner($ours, $text, "{$is},");
                }
                foreach ($strangers as $side) {
                    Isolation::assertNoLimit($side['limit'], $text, "{$is}, shows a limit of someone they have nothing to do with.");
                    Assert::assertStringNotContainsStringIgnoringCase($side['marker'], $text, "{$is}, shows a workspace they don't belong to.");
                }
            };

            // What only reads is asked once more at the end, when there is one more workspace.
            $tokens = $this->tokens;
            $keep = function (string $name, string $is, string $text, Closure $ask) use (&$again, $isIn, $tokens): void {
                if ($isIn && ! Str::is($this->covered, $name)) {
                    $again[] = [$is, $text, $ask, $tokens];
                }
            };

            foreach ($reads as $name => $url) {
                [$outcome, $text] = $this->send($user, 'GET', $url);
                $keep($name, "{$name}, read by {$who}", $text, fn (): string => $this->send($user, 'GET', $url)[1]);
                $isIn || Assert::assertSame('away', $outcome, "{$name}, read by {$who}, isn't sent away.");
                $assertUnseen("{$name}, read by {$who}", $text);
                $role === null || $this->ran($name, $outcome);
                if ($role === Role::Member) {
                    Assert::assertStringNotContainsString("private-{$ours['marker']}", $text, "{$name}, read by {$who}, shows an email address or invitation.");
                }
            }

            $listed = $isIn && $this->hasAiAccess() ? $this->listed($user) : '';
            $assertUnseen("The list of tools, read by {$who}", $listed);
            $listed === '' || $keep('tools', "The list of tools, read by {$who}", $listed, fn (): string => $this->listed($user));

            $gone = [];
            foreach ($asks as $ask) {
                $is = "{$ask['name']}, asked by {$who}";
                $all = [$ours['workspace'], $theirs['workspace']];
                // The same for one in use and one switched off: neither is there.
                $missing = $gone[$ask['name']] ??= $this->attempt($user, $ask, $ours['gone'][$ask['of']], $all);
                $assertUnseen($is, $missing['text']); // And so whatever is answered the same.
                foreach ($strangers as $side) {
                    foreach ($ask['always'] ? $side['ids'][$ask['of']] : [$side['ids'][$ask['of']][$ask['which']]] as $id) {
                        $answer = $this->attempt($user, $ask, $id, $all);
                        Assert::assertFalse($answer['changed'], "{$is} about a workspace they don't belong to, changes it.");
                        ($ask['lists'] ?? false) || Assert::assertNotSame('ok', $answer['outcome'], "{$is} about a workspace they don't belong to, isn't refused.");
                        $this->assertSameAnswer($missing, $answer, "{$is}, is answered differently for what they may not see than for what doesn't exist.");
                    }
                }
                if ($role === null) {
                    continue;
                }

                $may = $ask['ability'] instanceof Ability ? $ask['ability']->roles() : Saas::entities()[$ask['type'] ?? $ask['of']]->roles($ask['ability']);
                $id = $ours['ids'][$ask['of']][$ask['which']];
                $data = $ask['data']($id);
                $ask['data'] = fn (): array => $data; // The same again, whatever is random in it.
                $own = $this->attempt($user, $ask, $id, in_array($role, $may, true) ? [$theirs['workspace']] : $all);
                $assertUnseen("{$is} about an own one", $own['text']);
                if ($ask['method'] === 'GET' || ($ask['lists'] ?? false)) {
                    $keep($ask['name'], "{$is} about an own one", $own['text'], fn (): string => $this->attempt($user, $ask, $id, [])['text']);
                }
                if ($ask['ability'] instanceof EntityAbility && in_array($role, $may, true)) {
                    $this->ran($ask['name'], $own['outcome']);
                }
                Assert::assertFalse($own['changed'], in_array($role, $may, true) ? "{$is}, changes another workspace too." : "{$is}, who may not do it, changes something.");
                in_array($role, $may, true)
                    ? Assert::assertContains($own['outcome'], $ask['always'] ? ['ok', 'invalid'] : ['ok', 'invalid', 'refused'], "{$is}, who may do it, is refused.")
                    : Assert::assertSame('refused', $own['outcome'], "{$is}, who may not do it, isn't refused.");
                if (isset($ask['tool']) && $ask['which'] === Isolation::LIVE && in_array($role, $may, true)) {
                    $this->assertArguments($is, $user, $ask, $listed, $ours, $theirs, $assertUnseen);
                }
            }

            if ($this->hasPlans() && ($only === null || Str::is($only[0], 'plans'))) {
                $this->assertPlans($who, $user, $ours, $theirs, $assertUnseen);
            }
            if ($this->hasInvoices() && ($only === null || Str::is($only[0], 'invoices'))) {
                $this->assertInvoices($who, $user, $ours, $theirs, $assertUnseen);
            }
            if ($only === null || Str::is($only[0], 'invitations')) {
                $this->assertInvitations($who, $user, $ours, $theirs);
            }
            foreach ($role === null ? [] : $resources as [$key, $class]) {
                $this->assertBody("{$key}, sent by {$who}", $user, $key, $class, $ours, $theirs, $assertUnseen);
            }
        }

        $never = array_filter(array_keys($this->ran, false, true), fn (string $name): bool => ! Str::is($this->covered, $name));
        Assert::assertSame([], array_values($never), 'Never ran for anyone who may do it, so nothing is known of it: '.implode(', ', $never).'. Give what the form needs in the input of panel(), or write a test for it and name it in covered.');

        $addOne();
        foreach ($again as [$is, $before, $ask, $this->tokens]) {
            $this->assertSameAnswer($before, $ask(), "{$is}, changes with what is in another workspace.");
        }
    }

    /**
     * What assertBody() is called for a resource.
     *
     * @param  class-string<CustomerResource>  $class
     */
    private function formOf(string $class): string
    {
        return str_replace('/', '.', $class::path()).'.store';
    }

    /**
     * Without regard to the order of rows: a database gives equal ones in any.
     */
    private function assertSameAnswer(mixed $expected, mixed $answer, string $message): void
    {
        $expected === $answer || Assert::assertSame($this->sorted($expected), $this->sorted($answer), $message);
    }

    /** Lists by what is in them, also in JSON in a text, and any other text by its lines and by what is between commas. */
    private function sorted(mixed $value): mixed
    {
        if (is_string($value)) {
            $data = preg_match('/^[\[{]/', $value) === 1 ? json_decode($value, true, flags: JSON_BIGINT_AS_STRING) : null;
            if (is_array($data)) {
                return $this->sorted($data);
            }
            foreach (["\n", ', '] as $between) {
                if (str_contains($value, $between)) {
                    return $this->sorted(explode($between, $value));
                }
            }

            return $value;
        }
        if (! is_array($value)) {
            return $value;
        }
        $value = array_map($this->sorted(...), $value);
        array_is_list($value) ? usort($value, fn (mixed $a, mixed $b): int => serialize($a) <=> serialize($b)) : ksort($value);

        return $value;
    }

    /** For answers about another record: its id is another too. What is JSON stays so. */
    private function withoutNumbers(string $text): string
    {
        return (string) preg_replace('/\\\\u[0-9a-f]{4}(*SKIP)(*FAIL)|\b[0-9a-z]{26}\b|\d+/i', '0', $text); // An ULID has 26 characters.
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
        $this->assertSameAnswer($page, $ask('GET', 'invitations.show', $theirs['tokens']['open']), "An invitation for someone else tells {$who} which workspace it is for.");

        $revoked = $ask('POST', 'invitations.accept', $ours['tokens']['revoked']);
        foreach ([$ours, $theirs] as $side) {
            $answer = $ask('POST', 'invitations.accept', $side['tokens']['open']);
            Assert::assertFalse($answer['changed'], "An invitation for someone else is accepted by {$who}.");
            Assert::assertNotSame('ok', $answer['outcome'], "An invitation for someone else isn't refused to {$who}.");
            $this->assertSameAnswer($revoked, $answer, "Accepting an invitation for someone else is answered differently to {$who} than a revoked one.");
        }
    }

    /**
     * A plan is of the person who is signed in, whatever is sent with it: all
     * that is done with one, with the ids of the owners of both workspaces,
     * and the version of their plan, as a form about them would have it. So
     * is whom their invoices are made out to.
     *
     * @param  Side  $ours
     * @param  Side  $theirs
     * @param  Closure(string, string): void  $assertUnseen
     */
    private function assertPlans(string $who, ?Authenticatable $user, array $ours, array $theirs, Closure $assertUnseen): void
    {
        DB::beginTransaction();
        try {
            [$free, $paid] = array_map(fn (int $price): Product => Product::query()->forceCreate(['name' => 'Isolation', 'monthly_price' => $price, 'trial_days' => $price, 'includes' => []]), [0, 1]);
            foreach (OwnPlan::ACTIONS as $what) {
                $form = ['product' => (in_array($what, ['trial', 'buy'], true) ? $paid : $free)->id, 'interval' => Interval::Month->value];
                $impact = fn (array $more): array => $this->post($user, 'POST', $this->url('plan.impact', ['what' => $what]), [...$form, ...$more], $ours['workspace']);
                $own = $impact([]);
                foreach ([$ours['workspace'], $theirs['workspace']] as $workspace) {
                    $of = $workspace->owner_id;
                    if ($user instanceof Model && $of === $user->getKey()) {
                        continue;
                    }
                    $ids = ['user' => $of, 'user_id' => $of, 'customer' => $of, 'owner_id' => $of, 'workspace' => $workspace->id, 'workspace_id' => $workspace->id];
                    $is = "\"{$what}\" of a plan with the ids of someone else, sent by {$who},";
                    Assert::assertSame($own, $impact($ids), "{$is} says something about the other.");

                    $version = Subscription::version(Subscription::query()->where('user_id', $of)->first());
                    $answer = $this->post($user, 'POST', $this->url('plan.change', ['what' => $what]), [...$form, ...$ids, 'version' => $version], $workspace);
                    Assert::assertFalse($answer['changed'], "{$is} changes the plan of the other.");
                    $assertUnseen($is, $answer['text']);
                }
            }
            foreach ([$ours['workspace'], $theirs['workspace']] as $workspace) {
                $of = $workspace->owner_id;
                if ($user instanceof Model && $of === $user->getKey()) {
                    continue;
                }
                $answer = $this->post($user, 'PUT', $this->url('plan.details'), ['name' => 'Isolation', 'address' => 'Isolation', 'taxNumber' => '0', 'user' => $of, 'user_id' => $of, 'customer' => $of, 'owner_id' => $of, 'workspace' => $workspace->id, 'workspace_id' => $workspace->id], $workspace);
                Assert::assertFalse($answer['changed'], "The invoice details of someone else are changed by {$who}.");
                $assertUnseen("Changing the invoice details of someone else, by {$who},", $answer['text']);
            }
        } finally {
            DB::rollBack();
        }
    }

    /**
     * An invoice is there for the person it is of, and for nobody else.
     *
     * @param  Side  $ours
     * @param  Side  $theirs
     * @param  Closure(string, string): void  $assertUnseen
     */
    private function assertInvoices(string $who, ?Authenticatable $user, array $ours, array $theirs, Closure $assertUnseen): void
    {
        foreach (['invoices.show' => 'GET', 'invoices.print' => 'GET', 'invoices.proof' => 'GET', 'invoices.send' => 'POST', 'invoices.pay' => 'POST', 'invoices.back' => 'GET'] as $route => $method) {
            if (! Router::has(self::NAME.$route)) {
                continue; // Without a key there is no Midtrans.
            }
            $open = fn (int $id, Workspace ...$watched): array => $this->attempt($user, ['method' => $method, 'url' => fn (int|string $id): string => $this->url($route, ['invoice' => $id]), 'data' => fn (): array => []], $id, array_values($watched));
            $missing = $open(0);
            foreach ([$ours, $theirs] as $side) {
                $answer = $open((int) $side['invoice'], $side['workspace']);
                if ($user instanceof Model && $side['workspace']->owner_id === $user->getKey()) {
                    $method === 'GET' && $route !== 'invoices.back' && Assert::assertStringContainsString("billing-{$side['marker']}", $answer['text'], "\"{$route}\" of {$who} isn't shown to them.");

                    continue;
                }
                $is = "\"{$route}\" of someone else, asked by {$who},";
                Assert::assertFalse($answer['changed'], "{$is} changes something.");
                $assertUnseen($is, $answer['text']);
                $this->assertSameAnswer($missing, $answer, "{$is} is answered differently than one that doesn't exist.");
            }
        }
    }

    /** Not every app has a page for it, or has migrated yet. */
    private function hasInvoices(): bool
    {
        return Router::has(self::NAME.'invoices.index') && Readiness::hasInvoices();
    }

    /** Not every app has a page for it. */
    private function hasPlans(): bool
    {
        return Router::has(self::NAME.'plan.show');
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

            return ['text' => preg_replace('#/\w+(?=/edit\b)#', '/{id}', $answer['text'])] + $answer;
        };
        $answers = array_map(fn (Workspace $to): array => $create([...$values, 'workspace_id' => $to->id]), [$theirs['workspace'], $ours['ghost']]);
        $this->assertSameAnswer($answers[1], $answers[0], "A new one of {$is}, into a workspace they don't belong to, isn't answered as for one that doesn't exist.");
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
                $this->assertSameAnswer($free, $taken, "The field \"{$field}\" in {$area}.{$route} of {$is}, tells what another workspace has from what nobody has.");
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
            $this->assertSameAnswer($answers[1], $answers[0], "The field \"{$field->name}\" of {$is}, tells one of another workspace from one that doesn't exist.");
        }
    }

    /**
     * Whatever else a tool takes, for who may use it: the id of something in
     * another workspace, and a text of it.
     *
     * @param  Ask  $ask
     * @param  string  $listed  the tools as this person gets them
     * @param  Side  $ours
     * @param  Side  $theirs
     * @param  Closure(string, string): void  $assertUnseen
     */
    private function assertArguments(string $is, ?Authenticatable $user, array $ask, string $listed, array $ours, array $theirs, Closure $assertUnseen): void
    {
        ['name' => $name, 'of' => $of, 'which' => $which] = $ask;
        $tool = (string) ($ask['tool'] ?? '');
        $type = (string) ($ask['type'] ?? $of);
        $arguments = function (array $data): array {
            /** @var array<string, mixed> */
            return (array) data_get($data, 'params.arguments');
        };
        $own = $arguments($ask['data']($ours['ids'][$of][$which]));
        $schema = $this->schema($listed, $tool);

        $unsent = array_filter(array_keys(array_diff_key($schema, $own)), fn (string $argument): bool => ! Str::is($this->covered, "{$name}.{$argument}"));
        Assert::assertSame([], array_values($unsent), "The tool \"{$tool}\" takes what the test doesn't send: ".implode(', ', $unsent).". Give it in the input of panel(), as \"{$name}\", or write a test for it and name it in covered, as \"{$name}.the_argument\".");
        $send = function (string $argument, mixed $value) use ($user, $ask, $own, $tool, $ours, $theirs, $of, $which): array {
            $data = [self::READ_ONLY => $ask['lists'] ?? false] + $this->message($tool, [...$own, $argument => $value]);

            return $this->attempt($user, ['data' => fn (): array => $data] + $ask, $ours['ids'][$of][$which], [$theirs['workspace']]);
        };
        $foreign = $arguments($this->call($tool, $type, $theirs['ids'][$of][$which], $theirs, isGone: false));
        $gone = $arguments($this->call($tool, $type, $ours['gone'][$of], $ours, isGone: true));
        $texts = $this->stored($type, $theirs['ids'][$type][Isolation::LIVE], $theirs['marker']);
        foreach ($own as $argument => $value) {
            $where = "The argument \"{$argument}\" of {$is}";
            if ($value !== ($foreign[$argument] ?? null) && $this->areIds($value, $ours) && $this->areIds($foreign[$argument] ?? null, $theirs)) {
                $add = fn (mixed $id): mixed => is_array($value) ? [...$value, ...(array) $id] : $id;
                [$answer, $missing] = array_map(fn (mixed $id): array => $send($argument, $add($id)), [$foreign[$argument], $gone[$argument] ?? null]);
                $assertUnseen($where, $answer['text']);
                Assert::assertFalse($answer['changed'], "{$where}, changes another workspace.");
                $this->assertSameAnswer(['text' => $this->withoutNumbers($missing['text'])] + $missing, ['text' => $this->withoutNumbers($answer['text'])] + $answer, "{$where}, tells one of another workspace from one that doesn't exist.");
            } elseif (is_string($value) && ! isset($schema[$argument]['enum'])) {
                foreach ($texts as $column => $text) {
                    [$taken, $free] = array_map(function (string $text) use ($send, $argument): array {
                        $answer = $send($argument, $text);

                        return ['text' => $this->withoutNumbers(str_ireplace($text, '{text}', $answer['text']))] + $answer;
                    }, [$text, $this->unknown($text, $theirs['marker'])]);
                    $this->assertSameAnswer($free, $taken, "{$where}, tells what another workspace has from what nobody has.");
                    $column === $argument && ($this->ran[$name] ?? false) && $this->ran("{$name}.{$argument}", $free['outcome']);
                }
            }
        }
    }

    /**
     * Whether this is an id of something in this workspace, or a list of them.
     *
     * @param  Side  $side
     */
    private function areIds(mixed $value, array $side): bool
    {
        return ! in_array($value, [null, []], true) && array_all((array) $value, fn (mixed $id): bool => in_array($id, array_merge(...array_values($side['ids'])), true));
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
        $texts = array_intersect_key($this->stored((string) $this->typeOf($class), $id, $marker), $values + $fields);

        return array_map(fn (string $text): array => [$text, $this->unknown($text, $marker)], $texts);
    }

    /** @return array<string, string> what is stored of an entity with the marker in it, by column */
    private function stored(string $type, int|string $id, string $marker): array
    {
        $model = new (Saas::entities()[$type]->model);
        /** @var array<string, mixed> $stored */
        $stored = (array) $model->newQueryWithoutScopes()->toBase()->where($model->getKeyName(), $id)->first();

        return array_filter($stored, fn (mixed $text): bool => is_string($text) && stripos($text, $marker) !== false);
    }

    /** One like it that nobody has. */
    private function unknown(string $text, string $marker): string
    {
        return str_ireplace($marker, strrev($marker), $text);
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
        $reads = array_map($this->url(...), ['the first page' => 'dashboard', 'the workspaces' => 'workspaces.index', 'the usage' => 'usage', ...($this->hasPlans() ? ['the plan' => 'plan.show'] : []), ...($this->hasInvoices() ? ['the invoices' => 'invoices.index'] : [])]);
        if ($this->hasPlans()) {
            $this->url('plan.change', ['what' => 'start']); // assertPlans()
            $this->url('plan.details'); // And this.
            $this->url('plan.impact', ['what' => 'start']);
        }
        if ($this->hasInvoices()) {
            array_map(fn (string $route): string => $this->url($route, ['invoice' => 0]), ['invoices.show', 'invoices.print', 'invoices.proof', 'invoices.send', ...array_filter(['invoices.pay', 'invoices.back'], fn (string $route): bool => Router::has(self::NAME.$route))]); // assertInvoices()
        }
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
            $key = $this->typeOf($class);
            if ($key === null || ! is_subclass_of($class, CustomerResource::class)) {
                continue;
            }
            Assert::assertArrayHasKey($key, $this->input, "The panel has a resource for \"{$key}\", so panel() needs its input: valid values for a new one.");
            $resources[] = [$key, $class];
            $area = str_replace('/', '.', $class::path());
            $reads += $this->reads($key, $class, $area, $theirs);
            $asks = [...$asks, ...$this->records($key, $class, $area)];
        }

        return [$reads, [...$asks, ...$this->toolsAndLinks($ours, $theirs)], $resources];
    }

    /**
     * @param  Side  $ours
     * @param  Side  $theirs
     * @return list<Ask>
     */
    private function toolsAndLinks(array $ours, array $theirs): array
    {
        $asks = [];
        $this->hasAiAccess() && $this->url('ai.mcp'); // Without tools there is nothing to ask it.
        foreach ($this->tools() as $name => $class) {
            $key = $this->typeOf($class::resource());
            if ($key === null) { // Not an entity, so there is none to ask about.
                $this->ran("tools.{$name}", 'unknown');

                continue;
            }
            $ability = $class::ability();
            $reads = in_array($ability, [EntityAbility::View, EntityAbility::Export], true);
            $of = $ability === EntityAbility::Create ? 'workspaces' : $key;
            foreach ($ability === EntityAbility::Create ? [Isolation::LIVE] : [Isolation::LIVE, Isolation::OFF] as $which) {
                $asks[] = [
                    'name' => "tools.{$name}", 'tool' => $name, 'type' => $key, 'lists' => $reads, 'always' => false,
                    'data' => fn (int|string $id): array => [self::READ_ONLY => $reads]
                        + $this->call($name, $key, $id, in_array($id, $theirs['ids'][$of], true) ? $theirs : $ours, isGone: $id === $ours['gone'][$of]),
                ] + $this->ask('ai.mcp', 'POST', $of, $ability, which: $which);
            }
        }
        foreach ($this->links() as [$name, $methods, $class, $ability]) {
            $key = (string) $this->typeOf($class);
            foreach ($methods as $i => $method) {
                // Nobody has a link without being someone: a guest follows one that was made for nobody.
                $asks[] = ['name' => $i === 0 ? $name : "{$name}.".strtolower($method), 'always' => false, 'url' => fn (int|string $id, ?Authenticatable $user): string => $this->linkTo($name, $class, $id, $user ?? new GenericUser(['id' => 0]))]
                    + $this->ask($name, $method, $key, $ability, $method === 'GET' ? [] : $this->values($name));
            }
        }

        return $asks;
    }

    /** Not every app asks for it, and the config can turn it off. */
    private function hasAiAccess(): bool
    {
        return Router::has(self::NAME.'ai.mcp');
    }

    /** @return array<string, class-string<CustomerTool>> by name */
    private function tools(): array
    {
        $tools = [];
        foreach ($this->hasAiAccess() ? app(Panel::class)->getTools() : [] as $class) {
            $tool = app()->make($class);
            assert($tool instanceof CustomerTool); // Or the app doesn't start.
            $tools[$tool->name()] = $tool::class;
        }

        return $tools;
    }

    /**
     * What a tool is sent: the id as "id", its workspace as "workspace_id",
     * and what is valid for a new one, unless the test gives something of its
     * own. For an id of nothing the workspace is one that is gone.
     *
     * @param  Side  $side
     * @return array<string, mixed>
     */
    private function call(string $tool, string $type, int|string $id, array $side, bool $isGone): array
    {
        $other = fn (string $type): int|string => $isGone ? $side['gone'][$type] : $side['ids'][$type][Isolation::LIVE];

        return $this->message($tool, isset($this->input["tools.{$tool}"]) ? $this->input["tools.{$tool}"]($id, $other) : ['id' => $id, 'workspace_id' => $other('workspaces'), ...$this->values($type)]);
    }

    /**
     * @param  array<string, mixed>  $arguments
     * @return array<string, mixed>
     */
    private function message(string $tool, array $arguments): array
    {
        return ['jsonrpc' => '2.0', 'id' => 1, 'method' => 'tools/call', 'params' => ['name' => $tool, 'arguments' => $arguments]];
    }

    /** All pages of the list of tools this person's AI agent gets, one a line. */
    private function listed(?Authenticatable $user): string
    {
        $pages = [];
        $cursor = null;
        do {
            $answer = $this->send($user, 'POST', $this->url('ai.mcp'), [self::READ_ONLY => false, 'jsonrpc' => '2.0', 'id' => 1, 'method' => 'tools/list', 'params' => array_filter(['cursor' => $cursor])])[1];
            $pages[] = $page = substr($answer, (int) strpos($answer, '{'));
            $cursor = data_get(json_decode($page, true), 'result.nextCursor');
        } while (is_string($cursor));

        return implode("\n", $pages);
    }

    /** @return array<string, array<string, mixed>> the arguments a tool names, with what it says of each */
    private function schema(string $listed, string $tool): array
    {
        foreach (explode("\n", $listed) as $page) {
            foreach ((array) data_get(json_decode($page, true), 'result.tools') as $one) {
                if (data_get($one, 'name') === $tool) {
                    /** @var array<string, array<string, mixed>> */
                    return (array) data_get($one, 'inputSchema.properties');
                }
            }
        }

        return [];
    }

    /** @return list<array{string, list<string>, class-string<CustomerResource>, EntityAbility}> the routes for links to an entity: the name, the methods, and what it asks */
    private function links(): array
    {
        $links = [];
        foreach (Router::getRoutes()->getRoutes() as $route) {
            $guard = array_find($route->gatherMiddleware(), fn (mixed $middleware): bool => is_string($middleware) && str_starts_with($middleware, CustomerLink::class.':'));
            if (! is_string($guard)) {
                continue;
            }
            /** @var class-string<CustomerResource> $class */
            [$class, $ability] = explode(',', Str::after($guard, ':'));
            if ($this->typeOf($class) !== null) { // Any other needs a test of its own: assertNothingForgotten().
                $links[] = [substr((string) $route->getName(), strlen(self::NAME)), array_values(array_diff($route->methods(), ['HEAD'])), $class, EntityAbility::from($ability)];
            }
        }

        return $links;
    }

    /** @param  class-string<CustomerResource>  $class */
    private function linkTo(string $route, string $class, int|string $id, Authenticatable $person): string
    {
        $model = $class::model();
        $record = new $model;

        return CustomerLink::to($route, $record->forceFill([$record->getKeyName() => $id]), $person);
    }

    /** @param  class-string<resource>  $class */
    private function typeOf(string $class): ?string
    {
        return array_find_key(Saas::entities(), fn (Entity $entity): bool => $entity->model === $class::model());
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
        return isset($this->input[$key]) ? $this->input[$key](0) : [];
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
     * @param  array{method: string, url: Closure(int|string, Authenticatable|null): string, data: Closure(int|string): array<mixed>}  $ask
     * @param  list<Workspace>  $watched
     * @return array{outcome: string, text: string, changed: bool}
     */
    private function attempt(?Authenticatable $user, array $ask, int|string $id, array $watched): array
    {
        DB::beginTransaction();
        try {
            $changed = $watched === [] ? fn (): bool => false : ($this->watch)($watched);
            [$outcome, $text] = $this->send($user, $ask['method'], $url = $ask['url']($id, $user), $ask['data']($id));
            preg_match_all('#(?<=/)\d+\b#', $url, $ids); // What was asked for can be in the answer.

            return ['outcome' => $outcome, 'text' => (string) preg_replace('#(?<=/)('.implode('|', array_map(preg_quote(...), [(string) $id, ...$ids[0]])).')\b#', '{id}', $text), 'changed' => $changed()];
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
        $readOnly = isset($data[self::READ_ONLY]) ? $data[self::READ_ONLY] === true : null;
        unset($data[self::READ_ONLY]);
        if ($user !== null && $readOnly === null) {
            app('auth')->guard(Account::guard())->setUser($user);
            app('auth')->shouldUse(Account::guard());
        }
        $home = route(self::NAME.'dashboard');
        /** @var Response $response */
        $response = app(Kernel::class)->handle($readOnly === null ? Request::create($url, $method, $data, server: [
            'HTTP_REFERER' => $home, 'HTTP_X_INERTIA' => 'true', 'HTTP_X_INERTIA_VERSION' => Inertia::getVersion(), // A page as data only.
        ]) : Request::create($url, $method, server: [
            'HTTP_AUTHORIZATION' => 'Bearer '.$this->tokens[(int) $readOnly], 'CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json, text/event-stream',
        ], content: json_encode($data, JSON_THROW_ON_ERROR)));

        $session = app('session.store');
        $errors = $session->get('errors');
        $said = json_encode([$response->getStatusCode(), $session->get('success'), $session->get('error'), $errors instanceof ViewErrorBag ? $errors->getBag('default')->toArray() : null], JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
        ob_start();
        $response instanceof StreamedResponse ? $response->sendContent() : print $response->getContent();
        $body = (string) ob_get_clean();
        $to = $response->headers->get('Location') ?? $response->headers->get('X-Inertia-Location');
        $outcome = match (true) {
            $response->isServerError() => throw ($response instanceof LaravelResponse ? $response->exception : null) ?? new RuntimeException("{$method} {$url} failed: {$said}"),
            $response->getStatusCode() === 401 || ($to !== null && ! str_starts_with($to, $home)) => 'away',
            $readOnly !== null => data_get(json_decode($body, true), 'result.isError') === false ? 'ok' : 'refused',
            $session->has('errors') => 'invalid',
            $session->has('error') || $response->isClientError() => 'refused',
            default => 'ok',
        };

        // The token of the session, the nonce of the page, the id of a message and the end of a signed link are others every time.
        return [$outcome, $said."\n".preg_replace('/\b(expires=\d+|\w{40}|[0-9a-f]{64}|[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})\b/', '', $body)];
    }
}
