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
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use JsonSerializable;
use PHPUnit\Framework\Assert;
use Spatie\Permission\Models\Role as StaffRole;
use Sunrice\Admin\Actions\Permissions\SyncPermissions;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\InvoiceDetails;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\EntityAbility;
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
 *         ->action('new site', EntityAbility::Create, fn (?User $user, Workspace $workspace) => $sites->create($user, $workspace, 'x'), of: 'sites')
 *         ->entityAction('delete a site', 'sites', EntityAbility::Delete, fn (?User $user, int|string $id) => $sites->delete($user, $id))
 *         ->assertIsolated();
 *
 * Put the marker given as the name in every text of the entity. An entity
 * type of the app that isn't named fails, and so does an action() without an
 * ability. Its people have room for all of it: no limits, or for an owner one
 * so high that it is found wherever it is shown. It needs multi-tenant and
 * leaves no rows behind.
 *
 * @api
 */
final class Isolation
{
    /** @internal Which one of an entity: in use, switched off by a customer, in the trash. */
    public const LIVE = 0;

    /** @internal */
    public const OFF = 1;

    /** @internal */
    public const TRASHED = 2;

    /** @var array<string, Closure> */
    private array $entities = [];

    /** @var array<string, Closure> */
    private array $reads = [];

    /** @var array<string, array{string, Closure}> */
    private array $finds = [];

    /** @var array<string, array{Ability|EntityAbility|null, Closure, string|null, int|null}> with the type, and which one of it */
    private array $actions = [];

    private ?PanelIsolation $panel = null;

    /** @var array{list<string>, list<string>}|null the parts of the panel, and the people, of only() */
    private ?array $only = null;

    /** @var array<string, list<string>> what was stored of the workspaces with these ids */
    private array $stored = [];

    /** Of all the people it makes up, who never sign in with it: making one is slow on purpose. */
    private ?string $password = null;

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

    /**
     * @param  Closure(Authenticatable|null, Workspace): mixed  $action  does it in this workspace, with valid input
     * @param  string|null  $of  the key of the entity type, for an EntityAbility
     */
    public function action(string $name, Ability|EntityAbility|null $ability, Closure $action, ?string $of = null): self
    {
        $this->actions[$name] = [$ability, $action, $of, null];

        return $this;
    }

    /**
     * @param  string  $of  the key of the entity type
     * @param  Closure(Authenticatable|null, int|string): mixed  $action  does it with the one that has this id, with valid input
     * @param  bool  $trashed  give it one from the trash, to restore or delete for good
     */
    public function entityAction(string $name, string $of, ?EntityAbility $ability, Closure $action, bool $trashed = false): self
    {
        $this->actions[$name] = [$ability, $action, $of, $trashed ? self::TRASHED : self::LIVE];

        return $this;
    }

    /**
     * Asks every page of the customer panel over HTTP too, each as everyone:
     * with the ids of another workspace in the address, in what is sent, in
     * bulk actions, filters and searches, and for the trash. A route of the
     * panel that isn't about an entity needs a test of its own: name it in
     * $covered then, or this fails.
     *
     *     ->panel(input: ['sites' => fn () => ['name' => Str::random()]], covered: ['reports.*'])
     *
     * Tools for AI agents and links (CustomerLink) are asked too, a link with
     * every method of its route. A tool gets the id as "id", its workspace as
     * "workspace_id", and the input for a new one. If it takes anything else,
     * give that by the name of the tool, and this fails when something is left
     * out. For a link, give what its form sends:
     *
     *     'tools.copy_site' => fn (int|string $id) => ['id' => $id, 'from' => $id, 'title' => Str::random()],
     *     'tools.file_note' => fn (int|string $id, Closure $other) => ['id' => $id, 'folder' => $other('folders')],
     *     'sites.upload' => fn () => ['text' => 'A backup'],
     *
     * The id is of one in the same workspace as what $other gives: the key of
     * another entity type. Each id is then replaced by one of another
     * workspace, and each text by one that another workspace has.
     *
     * What never ran proves nothing, so this fails for an entity without valid
     * input, and for whatever is refused to everyone who may do it. An action
     * is asked about one in use and one that is switched off, or about one in
     * the trash if it is for that; what its form needs goes in $input as well.
     * The message has the name to put in $covered when it can't run here.
     *
     * Every answer is searched for the marker. Pages, the list of tools, and
     * tools and links that only read, are asked again when there is one more
     * workspace, and have to answer the same, in any order: so a count or an
     * id is found there. What this can't see:
     *
     * - a count or an id of another workspace, in the answer of what writes
     * - of what the owner of a workspace may have, whether a feature is on or
     *   off, how many they have in use, and when their plan ends. The name of
     *   their plan, their limits, the number, amount and billing details of
     *   their invoice, and the proof of their payment are searched for in
     *   every answer to others
     * - what is in $covered, and that is every resource that is no entity,
     *   with its tools and links
     * - a route of the app that isn't in the panel, such as a download
     * - a change in another table of the app: it watches the workspaces, their
     *   people, the plans and invoices of their owners and the entities
     * - an action that forgot its ability: that is Sunrice Admin's "update",
     *   and it is tested as if that was meant. So is a tool or link with the
     *   wrong one
     * - what an action only does for one that staff or a limit switched off
     * - what a field tells whose text the marker isn't in
     * - what an argument of a tool tells when it is inside another one, isn't
     *   in the schema(), or doesn't take a text such as the one of the entity
     * - what the form of a link or an action tells of such a text
     *
     * @param  array<string, (Closure(): array<string, mixed>)|(Closure(int|string): array<string, mixed>)|(Closure(int|string, Closure(string): (int|string)): array<string, mixed>)>  $input  valid values for a new one, by entity type, and what a tool or link gets, by name
     * @param  list<string>  $covered
     */
    public function panel(array $input = [], array $covered = []): self
    {
        $this->panel = new PanelIsolation($input, $covered, $this->watch(...));

        return $this;
    }

    /**
     * Looks at these parts of the panel alone, as these people, and at nothing
     * outside the panel. For the tests of this test: an example of one leak
     * doesn't have to walk past everything else. It proves nothing of an app.
     *
     * @internal
     *
     * @param  list<string>  $parts  by the names in the messages, such as "sites.edit" or "tools.*"
     * @param  list<string>  $who  such as "the owner"
     */
    public function only(array $parts, array $who = ['the owner']): self
    {
        $this->only = [$parts, $who];

        return $this;
    }

    public function assertIsolated(): void
    {
        Assert::assertTrue(Saas::multiTenant(), 'Isolation is tested in multi-tenant.');
        Assert::assertSame([], array_values(array_diff(array_keys(Saas::entities()), array_keys($this->entities))), 'These entity types have no case in the isolation test.');
        foreach ($this->actions as $name => [$ability, , $of]) {
            Assert::assertNotNull($ability, "The action \"{$name}\" names no ability.");
            Assert::assertSame($ability instanceof EntityAbility, isset($this->entities[$of]), "The action \"{$name}\" needs an entity type with an EntityAbility, and only then.");
        }

        $clock = Date::getTestNow();
        Date::setTestNow($clock ?? Date::now()); // An answer with the time in it is the same when it is asked again.
        // An app with plans or billing off has routes for them that answer nobody. With them on they have to be right too.
        app()->instance(PlanSettings::class, (new PlanSettings)->fill(['plans' => true, 'trials' => true]));
        // What is uploaded is no row that is rolled back.
        $disk = config()->string('sunrice-saas.proofs.disk');
        $files = Storage::disk($disk);
        Storage::set($disk, Storage::build(['driver' => 'local', 'root' => $folder = storage_path('framework/testing/'.Str::random())]));
        DB::beginTransaction();
        try {
            $ours = $this->quietly(fn (): array => $this->workspace('ours'));
            $actors = $this->quietly(fn (): array => $this->actors($ours));
            $before = $this->only === null ? array_map(fn (array $actor): array => $this->readAll($actor[0]), $actors) : [];

            $theirs = $this->quietly(fn (): array => $this->workspace('theirs'));
            $actors['the owner of another workspace'] = [$theirs['people']['owner'], null];

            foreach ($this->only === null ? $actors : [] as $who => [$user, $role]) {
                $this->assertReads($who, $user, $role, $before[$who] ?? null, $ours, $theirs);
                $this->assertFinds($who, $user, $role, $ours, $theirs);
                $this->assertActions($who, $user, $role, $ours, $theirs);
            }
            $this->panel?->assert($actors, $ours, $theirs, fn (): array => $this->quietly(fn (): array => $this->workspace('more')), $this->only);
        } finally {
            DB::rollBack();
            Storage::set($disk, $files);
            File::deleteDirectory($folder);
            $this->stored = [];
            Date::setTestNow($clock);
            app()->forgetInstance(PlanSettings::class);
            app()->forgetInstance(BillingSettings::class);
        }
    }

    /**
     * Without the mails to the people it makes up: nobody asked for those.
     *
     * @template T
     *
     * @param  Closure(): T  $make
     * @return T
     */
    private function quietly(Closure $make): mixed
    {
        $notifications = Notification::getFacadeRoot();
        Notification::fake();
        try {
            return $make();
        } finally {
            Notification::swap($notifications);
        }
    }

    /**
     * A workspace with an owner who has a plan and an invoice, an admin, a member and an open
     * invitation, and of each entity one in use, one switched off and one in the trash, if
     * it has that: LIVE, OFF and TRASHED. "gone" are ids that
     * existed and don't any more. "tokens" are of an invitation for an address
     * that nobody here has. "limit" is what the owner may have of everything,
     * and what they have to pay. "invoice" is its id, null without its table. A
     * proof was sent for it, a PDF with the marker in it.
     *
     * @return array{marker: string, limit: int, invoice: int|null, workspace: Workspace, people: array<string, Model&Authenticatable>, ids: array<string, list<int|string>>, gone: array<string, int|string>, ghost: Workspace, tokens: array{open: string, revoked: string}}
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
        $workspaces->accept($people['admin'], $workspaces->invite($people['owner'], $workspace, "private-{$marker}-admin@example.com", Role::Admin)->plainToken ?? '');
        $workspaces->accept($people['member'], $workspaces->invite($people['owner'], $workspace, "{$marker}-member@example.com")->plainToken ?? '');
        $revoked = $workspaces->invite($people['owner'], $workspace, "private-{$marker}-invited@example.com");
        $open = $workspaces->invite($people['owner'], $workspace, "private-{$marker}-invited@example.com"); // Instead of the one before.

        // Past what anything else counts to, a moment too. Ends in nines, so that what is left of it begins the same.
        $limit = random_int(2_000_000_000, 9_999_999_999) * 1000 + 999;
        DB::table('saas_overrides')->where('user_id', $people['owner']->getKey())->update(['value' => $limit]);
        $plan = (new Product)->forceFill(['name' => "plan-{$marker}", 'includes' => array_fill_keys(Allowance::limits(), $limit)]);
        $plan->save();
        Subscriptions::start($people['owner']->getKey(), $plan, Interval::Month);
        $invoice = Readiness::hasInvoices() ? $this->invoice($people['owner'], $plan, $marker, $limit) : null;

        $ghost = $workspaces->create($people['owner'], "Gone {$marker}");
        $ids = ['workspaces' => [$workspace->id], 'members' => [$this->rowOf($people['member'], $workspace)]];
        $gone = ['workspaces' => $ghost->id, 'members' => $revoked->id];
        foreach ($this->entities as $key => $create) {
            $off = $create($workspace, "{$marker}-{$key}");
            Assert::assertInstanceOf(Model::class, $off);
            $ids[$key] = [$this->key($create($workspace, "{$marker}-{$key}")), $this->key($off)];
            $off->newQueryWithoutScopes()->whereKey($off->getKey())->toBase()->update(['inactive_reason' => InactiveReason::Choice->value]);
            $extra = $create($workspace, "{$marker}-{$key}");
            Assert::assertInstanceOf(Model::class, $extra);
            if (in_array(SoftDeletes::class, class_uses_recursive($extra), true)) {
                $extra->delete();
                $ids[$key][] = $this->key($extra);
                $extra = $create($workspace, "{$marker}-{$key}");
                Assert::assertInstanceOf(Model::class, $extra);
            }
            $gone[$key] = $this->key($extra);
            $extra->forceDelete();
        }
        $ghost->delete();

        return ['marker' => $marker, 'limit' => $limit, 'invoice' => $invoice, 'workspace' => $workspace, 'people' => $people, 'ids' => $ids, 'gone' => $gone, 'ghost' => $ghost, 'tokens' => ['open' => (string) $open->plainToken, 'revoked' => (string) $revoked->plainToken]];
    }

    /** With the marker in its number and in whom it is made out to. */
    private function invoice(Model $owner, Product $plan, string $marker, int $amount): int
    {
        app()->instance(BillingSettings::class, (new BillingSettings)->fill([
            'billing' => true, 'bankTransfer' => true, 'bankName' => 'Isolation', 'bankNumber' => '0', 'bankHolder' => 'Isolation', 'taxRate' => 0, 'numberFormat' => "billing-{$marker}-{number}", 'sellerName' => 'Isolation', 'sellerAddress' => 'Isolation', 'sellerTaxNumber' => '0', 'sellerEmail' => 'isolation@example.com',
        ]));
        $plan->forceFill(['monthly_price' => $amount])->save();
        $details = array_fill_keys(['name', 'address', 'tax_number'], "billing-{$marker}");
        $invoice = Invoices::issue($owner->getKey(), $plan->id, Interval::Month, $details);
        InvoiceDetails::save($owner->getKey(), $details);
        Transfers::begin($invoice);
        Transfers::submit($invoice, UploadedFile::fake()->createWithContent('proof.pdf', "%PDF-1.4\nbilling-{$marker}"));
        app(BillingSettings::class)->numberFormat = 'ISOLATION-{number}'; // For what the others make.
        $plan->forceFill(['monthly_price' => null])->save(); // With a price everybody would see it for sale.

        return $invoice->id;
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
            $workspaces->accept($user, $member->plainToken ?? '');

            return [$user, $member->id];
        };

        [$former, $row] = $join('Former member');
        $workspaces->remove($people['owner'], $workspace, $row);

        // Hands the workspace over and is removed by the new owner, who gives it back.
        [$formerOwner, $row] = $join('Former owner');
        $workspaces->offer($people['owner'], $workspace, $row);
        $workspaces->takeOver($formerOwner, $workspace);
        $workspaces->offer($formerOwner, $workspace, $this->rowOf($people['owner'], $workspace));
        $workspaces->takeOver($people['owner'], $workspace);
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

    /**
     * @internal What is of the owner alone, in what anybody else reads.
     *
     * @param  array{marker: string, limit: int}  $side
     */
    public static function assertNothingOfOwner(array $side, string $text, string $is): void
    {
        Assert::assertStringNotContainsStringIgnoringCase("plan-{$side['marker']}", $text, "{$is} shows the plan of the owner.");
        Assert::assertStringNotContainsStringIgnoringCase("billing-{$side['marker']}", $text, "{$is} shows an invoice or the billing details of the owner.");
        self::assertNoLimit($side['limit'], $text, "{$is} shows a limit of the owner, or what they pay.");
    }

    /** @internal Not the limit, nor what is left of it, however the thousands are written: with anything between them, or its code in JSON. */
    public static function assertNoLimit(int $limit, string $text, string $message): void
    {
        $groups = explode(',', number_format(intdiv($limit, 1000)));
        Assert::assertDoesNotMatchRegularExpression('/'.implode('(\\\\u\w{4}|\D{1,6})?', $groups).'/', $text, $message);
    }

    /** @return array<string, array{int, string}> */
    private function readAll(?Authenticatable $user): array
    {
        $reads = $this->reads;
        foreach (array_intersect_key(Saas::entities(), $this->entities) as $key => $entity) {
            $reads["{$key}, trash included"] = fn (?Authenticatable $user): mixed => $this->accessible($entity->model, $user)->withoutGlobalScopes()->get();
        }

        return array_map(fn (Closure $read): array => $this->ask(fn (): mixed => $read($user)), $reads);
    }

    /**
     * @param  array<string, array{int, string}>|null  $before  what they read when the other workspace wasn't there
     * @param  array{marker: string, limit: int}  $ours
     * @param  array{marker: string, limit: int}  $theirs
     */
    private function assertReads(string $who, ?Authenticatable $user, ?Role $role, ?array $before, array $ours, array $theirs): void
    {
        foreach ($this->readAll($user) as $name => $answer) {
            $is = "\"{$name}\", read by {$who},";
            if ($who !== 'the owner of another workspace') {
                Assert::assertStringNotContainsString($theirs['marker'], $answer[1], "{$is} shows another workspace.");
                self::assertNoLimit($theirs['limit'], $answer[1], "{$is} shows a limit of someone they have nothing to do with.");
                Assert::assertSame($before[$name] ?? null, $answer, "{$is} changes with what is in another workspace.");
            }
            if ($role === null) {
                Assert::assertStringNotContainsString($ours['marker'], $answer[1], "{$is} shows a workspace they don't belong to.");
            } elseif (! in_array($role, Ability::SeeContacts->roles(), true)) {
                Assert::assertStringNotContainsString("private-{$ours['marker']}", $answer[1], "{$is} shows an email address or invitation.");
            }
            if ($role !== Role::Owner) {
                self::assertNothingOfOwner($ours, $answer[1], $is);
            }
            foreach (array_keys($this->entities) as $key) {
                if ($role !== null && ! $this->sees($role, $key)) {
                    Assert::assertStringNotContainsString("{$ours['marker']}-{$key}", $answer[1], "{$is} shows an entity type that isn't for them.");
                }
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
        foreach (array_intersect_key(Saas::entities(), $this->entities) as $key => $entity) {
            $finds["{$key} by id"] = [$key, fn (?Authenticatable $user, int|string $id): mixed => $this->accessible($entity->model, $user)->findOrFail($id)];
        }

        foreach ($finds as $name => [$of, $find]) {
            $open = fn (int|string $id): array => $this->ask(fn (): mixed => $find($user, $id), $id);
            $missing = $open($ours['gone'][$of]);
            $sees = $role !== null && $this->sees($role, $of);
            if ($sees) {
                Assert::assertSame(200, $open($ours['ids'][$of][0])[0], "\"{$name}\" doesn't open for {$who}, who belongs there.");
            }
            $foreign = match (true) {
                $sees => $theirs['ids'][$of],
                $who === 'the owner of another workspace' => $ours['ids'][$of],
                default => [...$ours['ids'][$of], ...$theirs['ids'][$of]],
            };
            foreach ($foreign as $id) {
                Assert::assertSame($missing, $open($id), "\"{$name}\", opened by {$who}, answers differently for one they may not see than for one that doesn't exist.");
            }
        }
    }

    /**
     * @param  array{workspace: Workspace, ids: array<string, list<int|string>>, gone: array<string, int|string>, ghost: Workspace}  $ours
     * @param  array{workspace: Workspace, ids: array<string, list<int|string>>, gone: array<string, int|string>, ghost: Workspace}  $theirs
     */
    private function assertActions(string $who, ?Authenticatable $user, ?Role $role, array $ours, array $theirs): void
    {
        foreach ($this->actions as $name => [$ability, $action, $of, $which]) {
            $is = "\"{$name}\", done by {$who}";
            if ($which !== null) {
                Assert::assertArrayHasKey($which, $ours['ids'][$of], "\"{$name}\" is about the trash, which \"{$of}\" doesn't have.");
            }
            $do = fn (Workspace|int|string $target, Workspace ...$watched): array => $this->attempt($action, $user, $target, array_values($watched));
            $both = [$ours['workspace'], $theirs['workspace']];
            $sees = $role !== null && ($which === null || $this->sees($role, (string) $of));

            [$missing] = $do($which === null ? $ours['ghost'] : $ours['gone'][$of]);
            $others = $who === 'the owner of another workspace' ? [$ours] : ($sees ? [$theirs] : [$theirs, $ours]);
            foreach ($others as $side) {
                [$answer, $changed] = $do($which === null ? $side['workspace'] : $side['ids'][$of][$which], ...$both);
                Assert::assertFalse($changed, "{$is}, changes a workspace they don't belong to.");
                Assert::assertSame(404, $answer[0], "{$is} in a workspace they don't belong to, isn't \"not found\".");
                Assert::assertSame($missing, $answer, "{$is}, answers differently for what they may not see than for what doesn't exist.");
            }
            if (! $sees || $ability === null) {
                continue;
            }

            $own = $which === null ? $ours['workspace'] : $ours['ids'][$of][$which];
            if (in_array($role, $ability instanceof Ability ? $ability->roles() : Saas::entities()[$of]->roles($ability), true)) {
                [$answer, $changed] = $do($own, $theirs['workspace']);
                Assert::assertSame(200, $answer[0], "{$is}, who may do it, is refused: {$answer[1]}");
                Assert::assertFalse($changed, "{$is}, changes another workspace too.");
            } else {
                [$answer, $changed] = $do($own, ...$both);
                Assert::assertFalse($changed, "{$is}, who may not do it, changes something.");
                Assert::assertSame(403, $answer[0], "{$is}, who may not do it, isn't refused.");
            }
        }
    }

    /** Whether this role sees entities of this type ("workspaces" everyone does). */
    private function sees(Role $role, string $of): bool
    {
        $entity = Saas::entities()[$of] ?? null;

        return $entity === null || in_array($role, $entity->roles(EntityAbility::View), true);
    }

    /**
     * Does it, looks at whether these workspaces changed, and undoes it.
     *
     * @param  list<Workspace>  $watched
     * @return array{array{int, string}, bool}
     */
    private function attempt(Closure $action, ?Authenticatable $user, Workspace|int|string $target, array $watched): array
    {
        DB::beginTransaction();
        try {
            $changed = $this->watch($watched);
            $answer = $this->ask(fn (): mixed => $action($user, is_object($target) ? clone $target : $target), is_object($target) ? $target->id : $target);

            return [$answer, $changed()];
        } finally {
            DB::rollBack();
        }
    }

    /**
     * To ask afterwards whether anything of these workspaces is not as it was.
     * What is tried is always undone, so how it was is read once.
     *
     * @param  list<Workspace>  $workspaces
     * @return Closure(): bool
     */
    private function watch(array $workspaces): Closure
    {
        $before = $this->stored[implode(',', array_map(fn (Workspace $workspace): int => $workspace->id, $workspaces))] ??= $this->rows($workspaces);

        return fn (): bool => $this->rows($workspaces) !== $before;
    }

    /**
     * @param  list<Workspace>  $workspaces
     * @return list<string> all that is stored of them
     */
    private function rows(array $workspaces): array
    {
        $ids = array_map(fn (Workspace $workspace): int => $workspace->id, $workspaces);
        $owners = DB::table('saas_workspaces')->whereIn('id', $ids)->select('owner_id');
        $queries = [DB::table('saas_workspaces')->whereIn('id', $ids)->orderBy('id'), DB::table('saas_members')->whereIn('workspace_id', $ids)->orderBy('id'),
            DB::table('saas_subscriptions')->whereIn('user_id', $owners)->orderBy('id')];
        if (Readiness::hasInvoices()) {
            $invoices = DB::table('saas_invoices')->whereIn('user_id', $owners->clone())->orderBy('id');
            array_push($queries, $invoices, DB::table('saas_payments')->whereIn('invoice_id', $invoices->clone()->reorder()->select('id'))->orderBy('id'));
        }
        if (Readiness::hasInvoiceDetails()) {
            $queries[] = DB::table('saas_invoice_details')->whereIn('user_id', $owners->clone())->orderBy('user_id');
        }
        foreach (Saas::entities() as $entity) {
            $model = new $entity->model;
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
            'name' => $name, 'email' => $email ?? Str::lower(Str::random(16)).'@example.com', 'password' => $this->password ??= Hash::make(Str::random(20)), 'email_verified_at' => now(),
        ]);
        Assert::assertInstanceOf(Authenticatable::class, $user);
        foreach (Allowance::limits() as $key) {
            DB::table('saas_overrides')->insert(['user_id' => $user->getKey(), 'key' => $key, 'value' => null, 'reason' => 'Isolation test']);
        }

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
