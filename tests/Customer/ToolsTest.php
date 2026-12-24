<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\LazyCollection;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\ResponseFactory;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Sunrice\Account\Profiles\Actions\AnonymizeAccount;
use Sunrice\Admin\Actions\Ai\CreateAiToken;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Admin\Ai\AiToken;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Tables\ActionFailed;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Role;
use Workbench\App\Customer\SiteResource;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/** Has some that nobody may change. */
final class SitesWithAnArchive extends CustomerResource
{
    protected static string $model = Site::class;

    protected static function allowed(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
    {
        return $record === null || $record->getAttribute('name') !== 'Archived';
    }

    public static function form(Form $form): Form
    {
        return $form;
    }

    public static function table(Table $table): Table
    {
        return $table;
    }
}

/** Tools that do what they shouldn't. */
#[IsReadOnly]
final class CarelessReader extends CustomerTool
{
    public static Closure $do;

    protected string $name = 'careless_reader';

    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::View;
    }

    protected function run(Request $request): Response|ResponseFactory
    {
        $answer = (self::$do)();

        return $answer instanceof Response || $answer instanceof ResponseFactory ? $answer : $this->json($answer);
    }
}
final class CarelessWriter extends CustomerTool
{
    public static Closure $do;

    public static EntityAbility $ability = EntityAbility::Update;

    /** @var class-string<CustomerResource> */
    public static string $resource = SiteResource::class;

    protected string $name = 'careless_writer';

    public static function resource(): string
    {
        return self::$resource;
    }

    public static function ability(): EntityAbility
    {
        return self::$ability;
    }

    public function shouldRegister(): bool
    {
        return true; // Also to a read-only token.
    }

    protected function run(Request $request): Response|ResponseFactory
    {
        $answer = (self::$do)($this->find($request->get('id')), $this->records(fn (Builder $sites) => $sites->orderBy('id')), $this->find(...), $this->records(...));

        return $answer instanceof Response || $answer instanceof ResponseFactory ? $answer : $this->json($answer);
    }
}
final class PanelWithCarelessTools extends CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->resources(SiteResource::class)->aiAccess()->tools(CarelessReader::class, CarelessWriter::class);
    }
}

beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => null, 'sites' => null]]);
    [$this->olga, $this->adi, $this->mia, $this->ben] = [user('Olga'), user('Adi'), user('Mia'), user('Ben')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->garage = workspaces()->create($this->ben, 'Garage');
    $this->adiRow = admit($this->adi, $this->bakery, Role::Admin);
    $this->miaRow = admit($this->mia, $this->bakery);
    [$this->one, $this->theirs] = DB::transaction(fn () => [site('One', $this->bakery), site('Theirs', $this->garage)]);

    /** As its page makes one. */
    $this->token = function (User $user, bool $readOnly = false): string {
        $this->actingAs($user, 'account')->post('/app/ai/tokens', ['name' => 'Bakery bot', 'read_only' => $readOnly])->assertSessionHasNoErrors();

        return session('sunrice.ai.customer.created')['token'];
    };
    $this->mcp = function (string $token, string $method, array $params = [], string $at = '/app/mcp') {
        auth()->forgetGuards();

        return $this->flushSession()->withToken($token)->postJson($at, ['jsonrpc' => '2.0', 'id' => 1, 'method' => $method, 'params' => $params]);
    };
    /** What a tool says, or the refusal before it: [whether it was done, the text]. */
    $this->call = function (string $token, string $tool, array $arguments = []): array {
        $answer = ($this->mcp)($token, 'tools/call', ['name' => $tool, 'arguments' => $arguments]);

        return $answer->status() === 200 ? [$answer->json('result.isError') === false, $answer->json('result.content.0.text') ?? $answer->json('error.message')] : [false, $answer->status()];
    };
    $this->listed = fn (string $token): array => array_column(json_decode(($this->call)($token, 'list_sites')[1], true), 'name');
});

it('does what the person may do in the panel, and nothing else', function () {
    [$olga, $adi, $mia] = array_map($this->token, [$this->olga, $this->adi, $this->mia]);
    expect(($this->listed)($mia))->toBe(['One'])
        ->and(($this->call)($mia, 'rename_site', ['id' => $this->one->id, 'name' => 'By Mia']))->toBe([true, '{"name":"By Mia"}'])
        ->and(($this->call)($mia, 'create_site', ['name' => 'Two']))->toBe([false, 'You may not do this.'])
        ->and(($this->call)($mia, 'delete_site', ['id' => $this->one->id]))->toBe([false, 'You may not do this.'])
        ->and(($this->call)($adi, 'create_site', ['name' => 'Two'])[0])->toBeTrue()
        ->and(($this->call)($olga, 'delete_site', ['id' => $this->one->id]))->toBe([true, '{"trashed":true}'])
        ->and(($this->listed)($adi))->toBe(['Two']);
});

it('answers the same about what is someone else\'s as about what does not exist', function () {
    $olga = ($this->token)($this->olga);
    foreach (['rename_site', 'delete_site'] as $tool) {
        foreach ([$this->theirs->id, 999, null, ['x']] as $id) {
            expect(($this->call)($olga, $tool, ['id' => $id, 'name' => 'Mine']))->toBe([false, 'Not found.']);
        }
    }
    foreach ([$this->garage->id, 999] as $id) {
        expect(($this->call)($olga, 'create_site', ['name' => 'Two', 'workspace_id' => $id]))->toBe([false, 'Not found.']);
    }
    expect(Site::query()->pluck('name')->all())->toBe(['One', 'Theirs']);
});

it('goes by the role in the workspace of the record, and is checked where it is saved', function () {
    admit($this->adi, $this->garage); // An admin in the one, a member in the other.
    $adi = ($this->token)($this->adi);
    expect(($this->listed)($adi))->toBe(['One', 'Theirs'])
        ->and(($this->call)($adi, 'delete_site', ['id' => $this->theirs->id]))->toBe([false, 'You may not do this.'])
        ->and(($this->call)($adi, 'create_site', ['name' => 'Two', 'workspace_id' => $this->garage->id]))->toBe([false, 'You may not do this.'])
        ->and(($this->call)($adi, 'create_site', ['name' => 'Two', 'workspace_id' => $this->bakery->id])[0])->toBeTrue();

    workspaces()->create($this->adi, 'Garden');
    expect(($this->call)($adi, 'create_site', ['name' => 'Three'])[1])->toContain('Bakery')->toContain('Garden')->not->toContain('Garage');
});

it('leaves a line in the activity log for what it did, and none for what was refused', function () {
    $olga = ($this->token)($this->olga);
    Activity::query()->delete();
    ($this->call)($olga, 'list_sites');
    ($this->call)($olga, 'delete_site', ['id' => $this->theirs->id]);
    workspaces()->create($this->olga, 'Garden');
    expect(($this->call)($olga, 'create_site', ['name' => 'Two'])[1])->toStartWith('Choose a workspace_id');
    expect(Activity::query()->count())->toBe(0);
    ($this->call)($olga, 'rename_site', ['id' => $this->one->id, 'name' => 'New']);
    ($this->call)($olga, 'create_site', ['name' => 'Two', 'workspace_id' => $this->bakery->id]);
    expect(Activity::query()->orderBy('id')->get()->map->only('action', 'subject_type', 'subject_id', 'subject_label', 'source', 'via')->all())->toBe([
        ['action' => 'rename_site', 'subject_type' => 'sites', 'subject_id' => (string) $this->one->id, 'subject_label' => 'New', 'source' => 'ai', 'via' => 'Bakery bot'],
        ['action' => 'create_site', 'subject_type' => 'sites', 'subject_id' => null, 'subject_label' => null, 'source' => 'ai', 'via' => 'Bakery bot'],
    ]);
});

it('keeps to the limit, the state and the rules of the resource', function () {
    [$olga, $adi] = array_map($this->token, [$this->olga, $this->adi]);
    settings(['freeLimits' => ['sites' => 1]]);
    expect(($this->call)($olga, 'create_site', ['name' => 'Two']))->toBe([false, 'There is no room for more. Sites: 1 of 1.'])
        ->and(($this->call)($adi, 'create_site', ['name' => 'Two']))->toBe([false, 'This workspace cannot take more sites. Ask its owner.']);

    settings(['freeLimits' => ['sites' => null]]);
    ($this->call)($olga, 'create_site', ['name' => 'Two']);
    foreach (['rename_site', 'create_site'] as $tool) {
        expect(($this->call)($olga, $tool, ['id' => $this->one->id, 'name' => 'Two']))->toBe([false, 'You already have one with this name.']);
    }

    inactive($this->one, 'choice');
    expect(($this->call)($olga, 'rename_site', ['id' => $this->one->id, 'name' => 'Off']))->toBe([false, 'You may not do this.']);
});

describe('a token', function () {
    it('loses at once what its person loses', function (Closure $lose, array $left) {
        $token = ($this->token)($this->adi);
        expect(($this->call)($token, 'create_site', ['name' => 'Before'])[0])->toBeTrue();
        $lose->call($this, $this);
        expect(array_map(fn (string $tool): mixed => ($this->call)($token, $tool, ['id' => $this->one->id, 'name' => 'After'])[1], ['list_sites', 'rename_site', 'create_site']))->toBe($left)
            ->and(Site::query()->where('name', 'After')->exists())->toBeFalse();
    })->with([
        'their membership' => [fn ($test) => workspaces()->remove($test->olga, $test->bakery, $test->adiRow), ['You may not do this.', 'You may not do this.', 'You may not do this.']],
        'their account, for now' => [fn ($test) => app(AccountGuard::class)->lock($test->adi), [401, 401, 401]],
        'their verified address' => [fn ($test) => $test->adi->update(['email' => 'other@example.com']), [401, 401, 401]],
        'their account' => [fn ($test) => $test->adi->delete(), [401, 401, 401]],
        'their personal data' => [fn ($test) => app(AnonymizeAccount::class)->handle($test->adi), [401, 401, 401]],
        'it' => [fn ($test) => AiToken::query()->delete(), [401, 401, 401]],
        'the mode' => [fn ($test) => $test->deploy(multiTenant: false), [404, 404, 404]],
    ]);

    it('has the new role in the same moment', function () {
        $token = ($this->token)($this->adi);
        workspaces()->changeRole($this->olga, $this->bakery, $this->adiRow, Role::Member);
        expect(($this->call)($token, 'create_site', ['name' => 'Two']))->toBe([false, 'You may not do this.'])
            ->and(($this->call)($token, 'rename_site', ['id' => $this->one->id, 'name' => 'New'])[0])->toBeTrue();
    });

    it('that may do everything sees every tool, and what to send it', function () {
        $tools = ($this->mcp)(($this->token)($this->mia), 'tools/list')->json('result.tools');
        expect(array_map(fn (array $tool): array => array_keys($tool['inputSchema']['properties'] ?? []), array_column($tools, null, 'name')))
            ->toBe(['list_sites' => [], 'create_site' => ['name', 'workspace_id'], 'rename_site' => ['id', 'name'], 'delete_site' => ['id']]);
    });

    it('that is read-only sees and runs what reads, and changes nothing', function () {
        $token = ($this->token)($this->olga, readOnly: true);
        expect(array_column(($this->mcp)($token, 'tools/list')->json('result.tools'), 'name'))->toBe(['list_sites'])
            ->and(($this->listed)($token))->toBe(['One']);
        foreach (['create_site', 'rename_site', 'delete_site'] as $tool) {
            expect(($this->call)($token, $tool, ['id' => $this->one->id, 'name' => 'New'])[0])->toBeFalse();
        }
        expect(Site::query()->pluck('name')->all())->toBe(['One', 'Theirs']);
    });

    it('works at its own panel only', function () {
        $sari = staff('Sari', 'sunrice.ai.connect')->assignRole('super-admin');
        workspaces()->create($sari, 'Shop');
        $staff = app(CreateAiToken::class)->handle($sari, 'Staff')[1];
        $customer = ($this->token)($sari);

        expect(($this->mcp)($staff, 'tools/list')->status())->toBe(401)
            ->and(($this->mcp)($customer, 'tools/list', at: '/mcp')->status())->toBe(401)
            ->and(($this->mcp)($customer, 'tools/list')->status())->toBe(200)
            ->and(($this->listed)($customer))->toBe([]) // A super admin is a customer like any other here.
            ->and(($this->call)($customer, 'rename_site', ['id' => $this->one->id, 'name' => 'New']))->toBe([false, 'Not found.']);
    });

    it('is on the page of its own person only, who alone can end it there', function () {
        $token = ($this->token)($this->olga);
        $id = AiToken::query()->sole()->id;
        $this->flushSession()->actingAs($this->adi, 'account')->get('/app/ai')->assertOk()->assertDontSee('Bakery bot');
        $this->delete("/app/ai/tokens/{$id}")->assertNotFound();
        expect(($this->mcp)($token, 'tools/list')->status())->toBe(200);
        $this->actingAs($this->olga, 'account')->delete("/app/ai/tokens/{$id}")->assertRedirect();
        expect(($this->mcp)($token, 'tools/list')->status())->toBe(401);
    });

    it('is never in the activity log', function () {
        $token = ($this->token)($this->mia);
        ($this->call)($token, 'create_site', ['name' => 'Two']);
        ($this->mcp)('sra_'.str_repeat('x', 40), 'tools/list');
        expect(Activity::query()->count())->toBeGreaterThan(0)->and(Activity::query()->get()->toJson())->not->toContain(substr($token, 4))->not->toContain('xxxx');
    });
});

it('does nothing until the app is set up', function () {
    $token = ($this->token)($this->olga);
    DB::table('saas_members')->delete();
    DB::table('sites')->update(['workspace_id' => null]);
    DB::table('saas_workspaces')->delete();
    expect(($this->call)($token, 'list_sites'))->toBe([false, 'We are still setting this up. Please come back later.']);
});

describe('a careless tool', function () {
    beforeEach(function () {
        $this->customerPanel = PanelWithCarelessTools::class;
        $this->deploy(multiTenant: true);
        CarelessWriter::$ability = EntityAbility::Update;
        CarelessWriter::$resource = SiteResource::class;
        [$this->full, $this->readOnly] = [($this->token)($this->olga), ($this->token)($this->olga, readOnly: true)];
    });

    it('that says it only reads changes nothing, with any token', function () {
        CarelessReader::$do = fn () => [Site::query()->update(['name' => 'Changed']), Site::query()->where('name', 'Changed')->count()];
        foreach ([$this->full, $this->readOnly] as $token) {
            expect(($this->call)($token, 'careless_reader'))->toBe([true, '[2,2]'])->and(Site::query()->pluck('name')->all())->toBe(['One', 'Theirs']);
        }
    });

    it('that says it only reads changes nothing with what it answers either', function (Closure $answer) {
        CarelessReader::$do = fn () => $answer(LazyCollection::make(function () {
            Site::query()->update(['name' => 'Changed']);
            yield Site::query()->where('name', 'Changed')->count();
        }));
        expect(($this->mcp)($this->full, 'tools/call', ['name' => 'careless_reader'])->assertOk()->getContent())->toContain('"rows":[2]')
            ->and(Site::query()->pluck('name')->all())->toBe(['One', 'Theirs']);
    })->with([
        'as data' => fn (LazyCollection $rows) => Response::structured(['rows' => $rows]),
        'beside it' => fn (LazyCollection $rows) => Response::make(Response::text('Done'))->withMeta('rows', $rows),
    ]);

    it('gives its data as it is', function () {
        CarelessReader::$do = fn () => Response::structured(['none' => (object) [], 'list' => [], 'name' => 'Café']);
        expect(($this->mcp)($this->full, 'tools/call', ['name' => 'careless_reader'])->getContent())
            ->toContain('"structuredContent":{"none":{},"list":[],"name":"Café"}');
    });

    it('that ends the transaction it runs in fails, and the next one works', function (string $token, string $tool, Closure $do) {
        Exceptions::fake();
        CarelessReader::$do = CarelessWriter::$do = $do;
        $level = DB::transactionLevel();
        expect(($this->mcp)($this->{$token}, 'tools/call', ['name' => $tool, 'arguments' => ['id' => $this->one->id]])->getContent())->toContain('"isError":true')
            ->and(DB::transactionLevel())->toBe($level)
            ->and(Activity::query()->where('subject_label', 'Changed')->exists())->toBeFalse();
        Exceptions::assertReported(fn (LogicException $e): bool => str_contains($e->getMessage(), "The tool {$tool} ended the transaction it runs in"));

        CarelessReader::$do = fn () => 'fine';
        expect(($this->call)($this->full, 'careless_reader'))->toBe([true, '"fine"']);
    })->with([
        'one that reads' => ['readOnly', 'careless_reader'],
        'one that writes' => ['full', 'careless_writer'],
    ])->with([
        'with a commit' => function () {
            Site::query()->update(['name' => 'Changed']);
            DB::commit();
        },
        'by leaving one open' => function () {
            DB::beginTransaction();
            Site::query()->update(['name' => 'Changed']);
        },
    ]);

    it('that answers with an error leaves nothing behind, and nothing says it was done', function (Closure $error) {
        Activity::query()->delete();
        CarelessWriter::$do = function (Site $site) use ($error) {
            $site->update(['name' => 'Changed']);

            return $error();
        };
        expect(($this->call)($this->full, 'careless_writer', ['id' => $this->one->id]))->toBe([false, 'Not today.'])
            ->and($this->one->fresh()->name)->toBe('One')->and(Activity::query()->count())->toBe(0);
    })->with([
        'alone' => fn () => Response::error('Not today.'),
        'with data' => fn () => Response::make(Response::error('Not today.'))->withStructuredContent(['why' => 'Closed']),
    ]);

    it('that offers itself to a read-only token is refused', function () {
        CarelessWriter::$do = fn (Site $site) => $site->update(['name' => 'Changed']);
        expect(($this->call)($this->readOnly, 'careless_writer', ['id' => $this->one->id]))->toBe([false, 'You may not do this.'])
            ->and(($this->call)($this->full, 'careless_writer', ['id' => $this->one->id])[0])->toBeTrue();
    });

    it('that takes all records gets only those it may do this with', function () {
        $two = DB::transaction(fn () => site('Two', $this->bakery));
        $off = DB::transaction(fn () => site('Off', $this->bakery));
        inactive($off, 'choice');
        CarelessWriter::$do = fn (Site $site, $records) => $records->pluck('name');
        settings(['freeLimits' => ['sites' => null]]);
        expect(($this->call)($this->full, 'careless_writer', ['id' => $two->id]))->toBe([true, '["One","Two"]']);

        admit($this->olga, $this->garage); // As a member, who sees and edits there, and deletes nothing.
        expect(($this->call)($this->full, 'careless_writer', ['id' => $two->id]))->toBe([true, '["One","Theirs","Two"]']);
        CarelessWriter::$ability = EntityAbility::Delete;
        expect(($this->call)($this->full, 'careless_writer', ['id' => $two->id]))->toBe([true, '["One","Two","Off"]']);
    });

    it('that takes all records gets them by id, whatever the database does', function () {
        DB::transaction(fn () => site('Two', $this->bakery));
        admit($this->olga, $this->garage);
        CarelessWriter::$do = fn (Site $site, $records, $find, Closure $all) => $all()->pluck('name');
        expect(($this->call)($this->full, 'careless_writer', ['id' => $this->one->id]))->toBe([true, '["One","Theirs","Two"]']);
        CarelessWriter::$do = fn (Site $site, $records, $find, Closure $all) => $all(fn (Builder $sites) => $sites->orderByDesc('inactive_reason')->limit(2))->pluck('name');
        expect(($this->call)($this->full, 'careless_writer', ['id' => $this->one->id]))->toBe([true, '["One","Theirs"]']);
    });

    it('that takes all records gets none that the resource refuses', function () {
        CarelessWriter::$resource = SitesWithAnArchive::class;
        DB::transaction(fn () => site('Archived', $this->bakery));
        CarelessWriter::$do = fn (Site $site, $records) => $records->pluck('name');
        expect(($this->call)($this->full, 'careless_writer', ['id' => $this->one->id]))->toBe([true, '["One"]']);
    });

    it('that takes one the resource hides from them finds nothing', function () {
        CarelessWriter::$resource = SitesWithAnArchive::class;
        $archived = DB::transaction(fn () => site('Archived', $this->bakery));
        CarelessWriter::$do = fn (Site $site) => $site->name;
        expect(($this->call)($this->full, 'careless_writer', ['id' => $archived->id]))->toBe([false, 'Not found.'])
            ->and(($this->call)($this->full, 'careless_writer', ['id' => $this->one->id]))->toBe([true, '"One"']);
    });

    it('that finds the same one twice, as in a second try, did one thing', function () {
        Activity::query()->delete();
        CarelessWriter::$do = fn (Site $site, $records, Closure $find) => $find($site->id)->update(['name' => 'Changed']);
        expect(($this->call)($this->full, 'careless_writer', ['id' => $this->one->id])[0])->toBeTrue()
            ->and(Activity::query()->pluck('subject_label')->all())->toBe(['Changed']);
    });

    it('that is refused half way leaves nothing behind', function () {
        CarelessWriter::$do = function (Site $site): never {
            $site->update(['name' => 'Changed']);
            throw new ActionFailed('Not today.');
        };
        expect(($this->call)($this->full, 'careless_writer', ['id' => $this->one->id]))->toBe([false, 'Not today.'])
            ->and($this->one->fresh()->name)->toBe('One');
    });

    it('that fails says nothing of why', function () {
        Exceptions::fake();
        CarelessWriter::$do = fn () => throw new RuntimeException('Garage has the site Theirs');
        expect(($this->mcp)($this->full, 'tools/call', ['name' => 'careless_writer', 'arguments' => ['id' => $this->one->id]])->getContent())->not->toContain('Garage');
        Exceptions::assertReported(RuntimeException::class);
    });
});
