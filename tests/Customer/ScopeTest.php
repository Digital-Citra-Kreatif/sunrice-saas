<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Queue;
use Sunrice\Admin\Panels;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Tables\Table;
use Sunrice\Saas\Customer\Reach;
use Sunrice\Saas\CustomerResource;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\Customer\InCustomerPanel;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Limits\ActivationChanged;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Workspaces\Ability;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Workbench\App\Customer\NoteResource;
use Workbench\App\Customer\SiteResource;
use Workbench\App\Models\Document;
use Workbench\App\Models\Note;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/** Somebody's notes, whatever they are about. */
final class NotesOfAnything extends CustomerResource
{
    protected static string $model = Note::class;

    protected static function scope(Builder $query, Authenticatable $user): void
    {
        $query->where('user_id', $user->getAuthIdentifier());
    }

    protected static function allowed(Authenticatable $user, EntityAbility $ability, ?Model $record): bool
    {
        return true;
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

/** Notes what somebody sees at the moment it runs. */
final class LooksAround implements ShouldQueue
{
    use Queueable;

    /** @var list<string> */
    public static array $seen = [];

    public function __construct(private readonly int $user) {}

    public function handle(): void
    {
        self::$seen = Site::query()->accessibleTo(User::query()->find($this->user))->pluck('name')->all();
    }
}

beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => null, 'sites' => null, 'documents' => null]]);
    Saas::entity('documents', Document::class, 'Documents');
    [$this->olga, $this->adi, $this->mia] = [user('Olga'), user('Adi'), user('Mia')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->garage = workspaces()->create($this->olga, 'Garage');
    $this->adiRow = admit($this->adi, $this->bakery, Role::Admin);
    foreach ([$this->bakery, $this->garage] as $workspace) {
        admit($this->mia, $workspace);
    }
    // "Shared" is a name in both. The trash has one of each.
    [$this->one, $this->two, $this->old, $this->shared, $this->car, $this->gone] = DB::transaction(fn (): array => [
        site('One', $this->bakery), site('Shared', $this->bakery), site('Old', $this->bakery), site('Shared', $this->garage), site('Car', $this->garage), site('Gone', $this->garage),
    ]);
    $this->old->delete();
    $this->gone->delete();
    [$this->recipe, $this->manual] = DB::transaction(fn (): array => [Document::query()->create(['name' => 'Recipe', 'workspace_id' => $this->bakery->id]), Document::query()->create(['name' => 'Manual', 'workspace_id' => $this->garage->id])]);

    $this->in = fn (Closure $do, ?array $things = null) => Saas::only($this->bakery, $things, $do);
    $this->names = fn ($query): array => $query->orderBy('id')->pluck('name')->all();
    $this->sites = fn ($user = null): array => ($this->names)(Site::query()->accessibleTo($user ?? $this->olga));
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
    $this->queries = function (Closure $do): int {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $do();
        DB::disableQueryLog();

        return count(DB::getQueryLog());
    };
    /** What a tool of the customer panel answers: [whether it was done, the text]. */
    $this->tool = function (string $tool, array $arguments = [], $user = null): array {
        $this->tokens[$id = ($user ?? $this->olga)->id] ??= (function () use ($user): string {
            ($this->as)($user ?? $this->olga)->post('/app/ai/tokens', ['name' => 'Bot', 'read_only' => false])->assertSessionHasNoErrors();

            return session('sunrice.ai.customer.created')['token'];
        })();
        auth()->forgetGuards();
        $answer = $this->flushSession()->withToken($this->tokens[$id])->postJson('/app/mcp', ['jsonrpc' => '2.0', 'id' => 1, 'method' => 'tools/call', 'params' => ['name' => $tool, 'arguments' => $arguments]]);

        return [$answer->json('result.isError') === false, $answer->json('result.content.0.text')];
    };
    $this->tokens = [];
});

/** What it throws, or null. */
function thrown(Closure $do): ?string
{
    try {
        $do();
    } catch (Throwable $e) {
        return $e::class;
    }

    return null;
}

describe('in one workspace', function () {
    it('there is nothing of another one to read', function (string $who, array $abilities) {
        $user = $this->{$who};
        ($this->in)(function () use ($user, $abilities) {
            expect(($this->sites)($user))->toBe(['One', 'Shared'])
                ->and(Site::query()->accessibleTo($user)->withTrashed()->orWhereNotNull('sites.id')->count())->toBe(3)
                ->and(Site::query()->accessibleTo($user)->find($this->car->id))->toBeNull()
                ->and(Site::query()->whereKey($this->car->id)->accessibleTo($user)->exists())->toBeFalse()
                ->and(($this->names)(Document::query()->accessibleTo($user)))->toBe(['Recipe'])
                ->and(($this->names)(Workspace::query()->accessibleTo($user)))->toBe(['Bakery'])
                ->and(Member::query()->accessibleTo($user)->distinct()->pluck('workspace_id')->all())->toBe([$this->bakery->id])
                ->and($this->garage->roleOf($user))->toBeNull()
                ->and($this->bakery->roleOf($user))->not->toBeNull()
                ->and($this->garage->allows($user, Ability::View))->toBeFalse();
            foreach (EntityAbility::cases() as $ability) {
                expect($this->car->allows($user, $ability))->toBeFalse()
                    ->and($this->garage->allowsEntity($user, 'sites', $ability))->toBeFalse()
                    ->and($this->one->allows($user, $ability))->toBe(in_array($ability->value, $abilities, true));
            }
        });
        expect(($this->sites)($user))->toBe(['One', 'Shared', 'Shared', 'Car']);
    })->with([
        'the owner of both' => ['olga', ['view', 'update', 'create', 'delete', 'export', 'force_delete', 'move']],
        'a member of both' => ['mia', ['view', 'update']],
    ]);

    it('nobody gets more than they have', function () {
        $ben = user('Ben');
        ($this->in)(fn () => expect(($this->sites)($ben))->toBe([])->and($this->bakery->roleOf($ben))->toBeNull()
            ->and(($this->sites)($this->adi))->toBe(['One', 'Shared'])->and($this->one->allows($this->adi, EntityAbility::ForceDelete))->toBeFalse());
        Saas::only($this->garage, null, fn () => expect(($this->sites)($this->adi))->toBe([]));
        workspaces()->remove($this->olga, $this->bakery, $this->adiRow);
        ($this->in)(fn () => expect(($this->sites)($this->adi))->toBe([]));
    });

    it('the newest 5 are 5 of it, and it takes as many queries as without', function () {
        DB::transaction(function () {
            foreach (range(1, 6) as $i) {
                site("Bread {$i}", $this->bakery);
            }
            foreach (range(1, 6) as $i) {
                site("Tyre {$i}", $this->garage);
            }
        });
        ($this->as)($this->olga);
        $newest = fn (): array => SiteResource::query()->latest('id')->limit(5)->get()->filter(fn (Site $site): bool => SiteResource::can($this->olga, 'view', $site))->pluck('name')->all();
        expect(($this->in)($newest))->toBe(['Bread 6', 'Bread 5', 'Bread 4', 'Bread 3', 'Bread 2'])
            ->and($newest())->toBe(['Tyre 6', 'Tyre 5', 'Tyre 4', 'Tyre 3', 'Tyre 2'])
            ->and(($this->queries)(fn () => ($this->in)($newest)))->toBe(($this->queries)($newest));

        $page = fn () => $this->get('/app/sites')->assertOk();
        $page();
        expect(($this->queries)(fn () => ($this->in)($page)))->toBe(($this->queries)($page));
    });

    it('a tool finds, changes and makes nothing of another one', function () {
        foreach ([$this->olga, $this->mia] as $user) {
            ($this->in)(function () use ($user) {
                expect(($this->tool)('list_sites', user: $user)[1])->toContain('"One"')->not->toContain('Car');
                foreach ([$this->car->id, 999] as $id) {
                    expect(($this->tool)('rename_site', ['id' => $id, 'name' => 'New'], $user))->toBe([false, 'Not found.']);
                }
            });
        }
        ($this->in)(function () {
            expect(($this->tool)('delete_site', ['id' => $this->car->id]))->toBe([false, 'Not found.'])
                ->and(($this->tool)('create_site', ['name' => 'New', 'workspace_id' => $this->garage->id]))->toBe([false, 'Not found.'])
                ->and(($this->tool)('create_site', ['name' => 'New', 'workspace_id' => 999]))->toBe([false, 'Not found.'])
                ->and(Site::query()->where('name', 'New')->exists())->toBeFalse()
                // Not asked which, since there is one. And that the name is taken elsewhere is not told.
                ->and(($this->tool)('create_site', ['name' => 'Car'])[0])->toBeTrue()
                ->and(($this->tool)('create_site', ['name' => 'Shared']))->toBe([false, 'You already have one with this name.'])
                ->and(($this->tool)('rename_site', ['id' => $this->one->id, 'name' => 'First'])[0])->toBeTrue()
                ->and(($this->tool)('delete_site', ['id' => $this->two->id])[0])->toBeTrue();
        });
        expect(($this->tool)('create_site', ['name' => 'New'])[1])->toContain('Bakery')->toContain('Garage')
            ->and(($this->sites)())->toBe(['First', 'Shared', 'Car', 'Car'])
            ->and(Site::query()->where('name', 'Car')->pluck('workspace_id')->all())->toBe([$this->garage->id, $this->bakery->id]);
    });

    it('a page shows and changes nothing of another one', function () {
        ($this->as)($this->olga);
        ($this->in)(function () {
            $listed = fn (string $query = ''): array => array_column($this->get("/app/sites{$query}")->assertOk()->viewData('page')['props']['rows']['data'], 'id');
            expect($listed())->toEqualCanonicalizing([$this->one->id, $this->two->id])
                ->and($listed("?filters[workspace_id][]={$this->garage->id}"))->not->toContain($this->car->id)
                ->and($this->get('/app/sites/export')->assertOk()->streamedContent())->toContain('One')->not->toContain('Car');
            $this->get("/app/sites/{$this->car->id}/edit")->assertNotFound();
            $this->put("/app/sites/{$this->car->id}", ['name' => 'New'])->assertNotFound();
            $this->delete("/app/sites/{$this->car->id}")->assertNotFound();
            $this->post('/app/sites', ['name' => 'New', 'workspace_id' => $this->garage->id])->assertSessionHasNoErrors();
            foreach (['workspaces', 'usage'] as $page) {
                $this->get("/app/{$page}/{$this->garage->id}")->assertNotFound();
            }
            $this->get("/app/workspaces/{$this->bakery->id}")->assertOk()->assertSee('Mia');
            $home = $this->get('/app')->assertOk()->assertSee('Bakery')->assertDontSee('Garage')->viewData('page')['props'];
            expect($home['creating'])->toBe(['may' => false, 'why' => 'New workspaces cannot be made at the moment.']);
        });
        expect(Site::query()->where('name', 'New')->sole()->workspace_id)->toBe($this->bakery->id)->and($this->car->fresh()->name)->toBe('Car');
    });

    it('what is about a person and all they own is not there', function () {
        rules(['plans' => true]);
        billing();
        plan($this->olga, ['sites' => 5]);
        $invoice = invoice($this->olga);
        ($this->as)($this->olga);
        $pages = ['/app/usage', '/app/plan', "/app/invoices/{$invoice->id}", "/app/invoices/{$invoice->id}/print"];
        ($this->in)(function () use ($pages, $invoice) {
            foreach ($pages as $page) {
                $this->get($page)->assertNotFound();
            }
            $this->post('/app/plan/cancel', ['version' => ''])->assertNotFound();
            $this->get('/app/invoices')->assertDontSee($invoice->number);
        });
        foreach ($pages as $page) {
            $this->get($page)->assertOk();
        }
    });

    it('nothing is moved out or in, copied out, or brought back elsewhere', function (bool $panel) {
        ($this->as)($this->olga);
        auth()->shouldUse('account');
        $within = fn (Closure $do) => $panel ? Panels::run('customer', fn () => InCustomerPanel::during($do)) : $do();
        $save = fn (Closure $change) => thrown(fn () => ($this->in)(fn () => $within(fn () => DB::transaction($change))));
        foreach ([
            fn () => $this->one->fresh()->update(['workspace_id' => $this->garage->id]),
            fn () => $this->car->fresh()->update(['workspace_id' => $this->bakery->id]),
            fn () => $this->car->fresh()->update(['workspace_id' => $this->bakery->id, 'deleted_at' => now()]),
            fn () => $this->car->fresh()->forceFill(['deleted_at' => now()])->save(),
            fn () => site('New', $this->garage),
            fn () => Site::query()->create(['name' => 'New', 'workspace_id' => null]),
            fn () => Site::query()->create(['name' => 'New', 'workspace_id' => $this->garage->id, 'deleted_at' => now()]),
            fn () => tap($this->car->replicate())->saveQuietly(),
            fn () => Site::withTrashed()->find($this->gone->id)->restore(),
        ] as $i => $change) {
            expect($save($change))->toBe(ModelNotFoundException::class, "{$i}");
        }
        expect($save(fn () => Site::withTrashed()->find($this->old->id)->restore()))->toBeNull()
            ->and($save(fn () => site('New', $this->bakery)))->toBeNull()
            ->and($save(fn () => $this->one->fresh()->forceFill(['deleted_at' => now()])->save()))->toBeNull()
            ->and(($this->sites)())->toBe(['Shared', 'Old', 'Shared', 'Car', 'New']);
    })->with(['on the customer panel' => true, 'in a job or another panel' => false]);

    it('a workspace and its people are changed as their role allows, and no other ones', function () {
        Notification::fake();
        ($this->in)(function () {
            workspaces()->rename($this->olga, $this->bakery, 'Patisserie');
            $sent = workspaces()->invite($this->adi, $this->bakery, 'new@example.com');
            workspaces()->remove($this->adi, $this->bakery, $sent->id);
            $row = Member::query()->where('workspace_id', $this->garage->id)->sole()->id;
            foreach ([
                fn () => workspaces()->rename($this->olga, $this->garage, 'New'),
                fn () => workspaces()->invite($this->olga, $this->garage, 'new@example.com'),
                fn () => workspaces()->changeRole($this->olga, $this->garage, $row, Role::Admin),
                fn () => workspaces()->remove($this->olga, $this->garage, $row),
                fn () => workspaces()->offer($this->olga, $this->garage, $row),
                fn () => workspaces()->withdrawOffer($this->olga, $this->garage),
                fn () => workspaces()->leave($this->mia, $this->garage),
                fn () => workspaces()->delete($this->olga, $this->garage),
                fn () => app(Activation::class)->switchOff($this->olga, $this->garage),
                fn () => app(Activation::class)->switchOff($this->olga, $this->car),
            ] as $i => $change) {
                expect(thrown($change))->toBe(ModelNotFoundException::class, "{$i}");
            }
            // A new one would be outside it.
            expect(thrown(fn () => workspaces()->create($this->olga, 'New')))->toBe(AuthorizationException::class);
        });
        expect(Workspace::query()->orderBy('id')->pluck('name')->all())->toBe(['Patisserie', 'Garage'])
            ->and($this->garage->members()->count())->toBe(1)->and($this->garage->fresh()->isActive())->toBeTrue();
    });

    it('an invitation is not there, nor is an offer of another one', function () {
        Notification::fake();
        $invitation = workspaces()->invite($this->olga, $this->garage, $this->adi->email);
        $row = $this->garage->members()->where('user_id', $this->mia->id)->sole()->id;
        workspaces()->offer($this->olga, $this->garage, $row);
        ($this->in)(function () use ($invitation) {
            expect(thrown(fn () => workspaces()->accept($this->adi, $invitation->plainToken)))->toBe(ModelNotFoundException::class)
                ->and(thrown(fn () => workspaces()->takeOver($this->mia, $this->garage)))->toBe(ModelNotFoundException::class);
            ($this->as)($this->adi)->get("/app/invitations/{$invitation->plainToken}")->assertNotFound()->assertDontSee('Garage');
        });
        workspaces()->accept($this->adi, $invitation->plainToken);
        workspaces()->takeOver($this->mia, $this->garage);
        expect($this->garage->roleOf($this->mia))->toBe(Role::Owner);
    });

    it('limits count all the owner has, and nobody hears how many that is', function () {
        settings(['freeLimits' => ['workspaces' => null, 'sites' => 5, 'documents' => null]]);
        ($this->in)(function () {
            expect(Saas::for($this->olga)->used('sites'))->toBe(4)->and(Saas::for($this->olga)->remaining('sites'))->toBe(1)
                ->and(($this->tool)('create_site', ['name' => 'Five'])[0])->toBeTrue()
                ->and(($this->tool)('create_site', ['name' => 'Six']))->toBe([false, 'There is no room for more sites.']);

            settings(['freeLimits' => ['workspaces' => null, 'sites' => 4, 'documents' => null]]);
            inactive($this->one, 'choice');
            expect(fn () => app(Activation::class)->switchOn($this->olga, $this->one))->toThrow(LimitReached::class, 'There is no room for more sites.');
        });
        expect(($this->tool)('create_site', ['name' => 'Six', 'workspace_id' => $this->bakery->id]))->toBe([false, 'There is no room for more. Sites: 5 of 4.']);
    });

    it('the place that comes free is still for what waits elsewhere', function () {
        inactive($this->car, 'limit');
        settings(['freeLimits' => ['workspaces' => null, 'sites' => 3, 'documents' => null]]);
        $told = [];
        Event::listen(ActivationChanged::class, function (ActivationChanged $event) use (&$told): void {
            $event->model->update(['name' => 'Car, in use']); // As an app that turns it on somewhere.
            $told[] = $event->model->id;
        });
        ($this->in)(fn () => DB::transaction(fn () => $this->one->fresh()->delete()));
        expect($told)->toBe([$this->car->id])->and($this->car->fresh())->isActive()->toBeTrue()->name->toBe('Car, in use');
    });
});

describe('with things chosen', function () {
    beforeEach(function () {
        $this->chosen = fn (Closure $do, ?array $things = null) => ($this->in)($do, $things ?? ['sites' => [$this->one->id]]);
    });

    it('there is nothing else to read', function () {
        inactive($this->two, 'choice');
        ($this->as)($this->olga);
        ($this->chosen)(function () {
            expect(($this->sites)())->toBe(['One'])
                ->and(Site::query()->accessibleTo($this->olga)->withTrashed()->orWhereNotNull('sites.id')->count())->toBe(1)
                ->and(Document::query()->accessibleTo($this->olga)->count())->toBe(0)
                ->and(Member::query()->accessibleTo($this->olga)->count())->toBe(0)
                ->and(($this->names)(Workspace::query()->accessibleTo($this->olga)))->toBe(['Bakery'])
                ->and(SiteResource::query()->pluck('name')->all())->toBe(['One'])
                ->and(SiteResource::can($this->olga, 'view', $this->one))->toBeTrue()
                ->and(SiteResource::can($this->olga, 'view', $this->two))->toBeFalse()
                ->and($this->two->allows($this->olga, EntityAbility::View))->toBeFalse()
                ->and($this->recipe->allows($this->olga, EntityAbility::View))->toBeFalse()
                ->and($this->bakery->allowsEntity($this->olga, 'documents', EntityAbility::View))->toBeFalse();
            $this->get("/app/workspaces/{$this->bakery->id}")->assertNotFound(); // It has the people on it.
            $home = $this->get('/app')->assertOk()->viewData('page')['props'];
            expect($home['waiting'])->toBeFalse()->and(array_map(fn (array $thing): array => [$thing['key'], $thing['total'], $thing['create']], $home['things']))->toBe([['sites', 1, null]]);
        });
    });

    it('those can be changed, and nothing is added', function () {
        ($this->chosen)(function () {
            expect(($this->tool)('list_sites')[1])->toContain('One')->not->toContain('Shared')
                ->and(($this->tool)('rename_site', ['id' => $this->one->id, 'name' => 'First']))->toBe([true, '{"name":"First"}'])
                ->and(($this->tool)('rename_site', ['id' => $this->two->id, 'name' => 'Second']))->toBe([false, 'Not found.'])
                ->and(($this->tool)('delete_site', ['id' => $this->two->id]))->toBe([false, 'Not found.'])
                ->and(($this->tool)('create_site', ['name' => 'New', 'workspace_id' => $this->bakery->id]))->toBe([false, 'You may not do this.']);
            foreach ([
                fn () => site('New', $this->bakery),
                fn () => $this->one->replicate()->save(),
                fn () => Document::query()->create(['name' => 'New', 'workspace_id' => $this->bakery->id]),
                fn () => Site::withTrashed()->find($this->old->id)->restore(),
                fn () => $this->two->fresh()->forceFill(['deleted_at' => now()])->save(),
                fn () => app(Activation::class)->switchOff($this->olga, $this->two),
                fn () => app(Activation::class)->switchOff($this->olga, $this->recipe),
            ] as $i => $change) {
                expect(thrown(fn () => DB::transaction($change)))->toBe(ModelNotFoundException::class, "{$i}");
            }
            app(Activation::class)->switchOff($this->olga, $this->one);
            expect(thrown(fn () => app(Activation::class)->switchOn($this->olga, $this->one)))->toBe(AuthorizationException::class)
                ->and(thrown(fn () => DB::transaction(fn () => $this->one->fresh()->forceFill(['deleted_at' => now()])->save())))->toBeNull();
        });
        expect(($this->sites)())->toBe(['Shared', 'Shared', 'Car']);
        ($this->chosen)(fn () => expect(($this->tool)('delete_site', ['id' => $this->two->id]))->toBe([true, '{"trashed":true}']), ['sites' => [$this->two->id]]);
    });

    it('the workspace and its people are left alone', function () {
        Notification::fake();
        $row = $this->bakery->members()->where('user_id', $this->mia->id)->sole()->id;
        workspaces()->offer($this->olga, $this->bakery, $row);
        ($this->chosen)(function () use ($row) {
            expect($this->bakery->roleOf($this->olga))->toBe(Role::Owner)
                ->and(array_values(array_filter(Ability::cases(), fn (Ability $ability): bool => $this->bakery->allows($this->olga, $ability) || $this->bakery->allows($this->mia, $ability))))->toBe([Ability::View])
                ->and(thrown(fn () => workspaces()->takeOver($this->mia, $this->bakery)))->toBe(ModelNotFoundException::class);
            foreach ([
                fn () => workspaces()->rename($this->olga, $this->bakery, 'New'),
                fn () => workspaces()->invite($this->olga, $this->bakery, 'new@example.com'),
                fn () => workspaces()->remove($this->olga, $this->bakery, $row),
                fn () => workspaces()->leave($this->mia, $this->bakery),
                fn () => app(Activation::class)->switchOff($this->olga, $this->bakery),
            ] as $i => $change) {
                expect(thrown($change))->toBe(AuthorizationException::class, "{$i}");
            }
        });
    });

    it('one that is elsewhere, was moved or never was is not there', function () {
        expect(($this->chosen)($this->sites, ['sites' => [$this->car->id, 999]]))->toBe([])
            ->and(($this->chosen)($this->sites, ['sites' => [(string) $this->one->id, $this->two->id]]))->toBe(['One', 'Shared']);
        DB::transaction(fn () => $this->one->update(['workspace_id' => $this->garage->id]));
        expect(($this->chosen)($this->sites))->toBe([]);
    });

    it('ids of letters work, and a number is not all of them', function () {
        $documents = fn (): array => ($this->names)(Document::query()->accessibleTo($this->olga));
        expect(($this->chosen)($documents, ['documents' => [$this->recipe->id, $this->manual->id]]))->toBe(['Recipe'])
            ->and(($this->chosen)($documents, ['documents' => [0]]))->toBe([])
            ->and(($this->chosen)($this->sites, ['documents' => [$this->recipe->id]]))->toBe([]);
    });
});

describe('what it is given', function () {
    it('must be clear: nothing chosen is never everything', function (array $things) {
        $ran = false;
        expect(function () use ($things, &$ran) {
            ($this->in)(function () use (&$ran) {
                $ran = true;
            }, $things);
        })->toThrow(InvalidArgumentException::class)->and($ran)->toBeFalse()->and(($this->sites)())->toHaveCount(4);
    })->with(['no types' => [[]], 'no ids' => [['sites' => []]], 'one type without' => [['sites' => [1], 'documents' => []]], 'no type' => [[1, 2]], 'not a list' => [['sites' => 1]], 'null' => [['sites' => [null]]], 'a boolean' => [['sites' => [true]]], 'empty text' => [['sites' => ['']]]]);

    it('may be unknown, and then has nothing in it', function () {
        expect(Saas::only(999, null, $this->sites))->toBe([])
            ->and(Saas::only(new Workspace, null, $this->sites))->toBe([])
            ->and(($this->in)($this->sites, ['shops' => [1]]))->toBe([])
            ->and(Saas::only($this->bakery->id, null, $this->sites))->toBe(['One', 'Shared']);
    });
});

describe('it ends', function () {
    it('with the closure, whose answer it gives, also after an error', function () {
        expect(($this->in)(fn (): string => 'done'))->toBe('done')->and(($this->sites)())->toHaveCount(4);
        expect(thrown(fn () => ($this->in)(fn () => throw new RuntimeException)))->toBe(RuntimeException::class)
            ->and(thrown(fn () => ($this->in)(fn () => ($this->in)(fn () => throw new RuntimeException, ['sites' => [1]]))))->toBe(RuntimeException::class)
            ->and(($this->sites)())->toHaveCount(4)
            ->and(($this->tool)('list_sites')[1])->toContain('Car');
    });

    it('and one inside another gives what both allow', function () {
        $sites = fn (...$sites): array => ['sites' => array_map(fn (Site $site): int => $site->id, $sites)];
        ($this->in)(function () use ($sites) {
            expect(Saas::only($this->garage, null, $this->sites))->toBe([])
                ->and(Saas::only($this->garage, null, fn () => $this->garage->roleOf($this->olga)))->toBeNull()
                ->and(($this->in)($this->sites, $sites($this->two)))->toBe(['Shared'])
                ->and(($this->sites)())->toBe(['One', 'Shared']);
        });
        ($this->in)(function () use ($sites) {
            expect(($this->in)($this->sites))->toBe(['One'])
                ->and(($this->in)($this->sites, $sites($this->one, $this->two)))->toBe(['One'])
                ->and(($this->in)($this->sites, $sites($this->two)))->toBe([])
                ->and(($this->in)(fn () => $this->two->allows($this->olga, EntityAbility::View), $sites($this->two)))->toBeFalse()
                ->and(($this->in)($this->sites, ['documents' => [$this->recipe->id]]))->toBe([])
                ->and(thrown(fn () => ($this->in)(fn () => DB::transaction(fn () => site('New', $this->bakery)))))->toBe(ModelNotFoundException::class)
                ->and(($this->sites)())->toBe(['One']);
        }, $sites($this->one));
    });

    it('for each on its own, when two of them take turns', function () {
        $run = fn (Workspace $workspace) => new Fiber(fn () => Saas::only($workspace, null, function (): array {
            Fiber::suspend();

            return ($this->sites)();
        }));
        [$first, $second] = [$run($this->bakery), $run($this->garage)];
        $first->start();
        $second->start();
        $first->resume();
        $second->resume(); // The first has ended by now, and took only its own away.
        expect($first->getReturn())->toBe([])->and($second->getReturn())->toBe(['Shared', 'Car'])->and(($this->sites)())->toHaveCount(4);
    });

    it('so what would do its work later is refused', function (Closure $answer) {
        expect(fn () => ($this->in)(fn () => $answer->call($this)))->toThrow(LogicException::class, 'Finish it inside the closure');
    })->with([
        'a generator' => fn () => (function () {
            yield Site::query()->accessibleTo($this->olga)->count();
        })(),
        'a lazy collection' => fn () => Site::query()->accessibleTo($this->olga)->lazy(),
        'a closure' => fn () => $this->sites,
        'a streamed answer' => fn () => new StreamedResponse(fn () => print 1),
    ]);

    it('and a query made in it stays as narrow as it was', function () {
        expect(($this->in)(fn () => Site::query()->accessibleTo($this->olga))->orWhereNotNull('sites.id')->pluck('name')->all())->toBe(['One', 'Shared']);
    });

    it('before a job that waits runs, and one that runs at once is inside it', function () {
        ($this->in)(function () {
            LooksAround::dispatch($this->olga->id);
        });
        expect(LooksAround::$seen)->toBe(['One', 'Shared']);

        Queue::fake();
        ($this->in)(function () {
            LooksAround::dispatch($this->olga->id);
        });
        Queue::pushed(LooksAround::class)->sole()->handle();
        expect(LooksAround::$seen)->toHaveCount(4);
    });

    it('and a page that keeps what it knows keeps it for each apart', function () {
        ($this->as)($this->olga);
        $of = fn (): array => array_column(array_map(fn (Reach $reach): array => ['name' => $reach->name], Reach::of($this->olga)), 'name');
        $kept = fn (): array => Panels::run('customer', fn () => app(InCustomerPanel::class)->handle(request(), fn () => response()->json([$of(), ($this->in)($of), Saas::only($this->garage, null, $of), $of()])))->getData(true);
        expect($kept())->toBe([['Bakery', 'Garage'], ['Bakery'], ['Garage'], ['Bakery', 'Garage']]);
    });
});

describe('what belongs to an entity', function () {
    beforeEach(function () {
        foreach ([$this->one, $this->two, $this->car] as $site) {
            Note::query()->create(['title' => "About {$site->id}", 'user_id' => $this->olga->id, 'site_id' => $site->id]);
        }
        ($this->as)($this->olga);
    });

    it('is there with it', function () {
        $about = fn (): array => NoteResource::query()->orderBy('id')->pluck('site_id')->all();
        expect($about())->toBe([$this->one->id, $this->two->id, $this->car->id])
            ->and(($this->in)($about))->toBe([$this->one->id, $this->two->id])
            ->and(($this->in)($about, ['sites' => [$this->two->id]]))->toBe([$this->two->id])
            ->and(($this->in)(fn () => NoteResource::can($this->olga, 'update', Note::query()->where('site_id', $this->car->id)->sole())))->toBeFalse();
    });

    it('and is refused when nothing says to which workspace it belongs', function () {
        expect(NotesOfAnything::query()->count())->toBe(3)
            ->and(fn () => ($this->in)(fn () => NotesOfAnything::query()))->toThrow(LogicException::class, 'Use within()');
    });
});
