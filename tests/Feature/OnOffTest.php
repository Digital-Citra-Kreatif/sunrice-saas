<?php

declare(strict_types=1);

use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Actions\Permissions\SyncPermissions;
use Sunrice\Saas\BelongsToWorkspace;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Http\EnsureReady;
use Sunrice\Saas\Limits\ActivationChanged;
use Sunrice\Saas\Limits\Excess;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/** Every row a command could touch, whole. */
function rows(): array
{
    return array_map(
        fn (string $table): array => DB::table($table)->orderBy('id')->get()->map(fn (object $row): array => (array) $row)->all(),
        ['sites' => 'sites', 'workspaces' => 'saas_workspaces', 'members' => 'saas_members', 'overrides' => 'saas_overrides', 'users' => 'users'],
    );
}

/** What a command says, and whether it succeeded. */
function command(string $command): array
{
    $status = Artisan::call($command);

    return [preg_replace('/\s+/', ' ', Artisan::output()), $status === 0];
}

/** Sites as an app in single tenant has them, by name. */
function sites(string ...$names): void
{
    foreach ($names as $name) {
        Site::query()->create(['name' => $name]);
    }
}

/** What each has in use, by name. */
function inUse(): array
{
    return Site::query()->active()->orderBy('id')->pluck('name')->all();
}

/** The pages of the app: of customers, of everyone, and of staff. */
function pages(): void
{
    Route::middleware(['web', EnsureReady::class])->get('/customer', fn () => Site::query()->accessibleTo(auth()->user())->pluck('name'));
    Route::get('/public', fn () => Site::query()->active()->pluck('name'));
}

/** The notice staff see on their dashboard, or null. */
function notice(User $staff): ?string
{
    return test()->actingAs($staff)->get('/admin')->assertOk()->original->getData()['page']['props']['notices'][0]['text'] ?? null;
}

describe('saas:on, before it is on', function () {
    it('shows in a dry run who gets what, and changes nothing', function () {
        user('Olga');
        sites('A', 'B', 'C');
        Site::query()->where('name', 'C')->first()->delete();
        $before = rows();

        [$said, $ok] = command('saas:on --owner=olga@example.com --dry-run');

        expect($ok)->toBeTrue()
            ->and($said)->toContain('Sites: 3', 'Olga <olga@example.com>', 'a new one', 'nothing was changed')
            ->and(rows())->toBe($before);
    });

    it('gives everything without a workspace to the one named, trash included, and changes nothing else', function () {
        $olga = user('Olga');
        sites('A', 'B', 'C', 'D');
        Site::query()->where('name', 'C')->first()->delete();
        inactive(Site::query()->where('name', 'D')->first(), 'choice');
        $before = rows();

        expect(command('saas:on --owner=OLGA@example.com')[1])->toBeTrue();

        $workspace = Workspace::query()->sole();
        $after = rows();
        expect($workspace->owner_id)->toBe($olga->id)
            ->and($after['sites'])->toBe(array_map(fn (array $row): array => array_replace($row, ['workspace_id' => $workspace->id]), $before['sites']))
            ->and($after['users'])->toBe($before['users'])
            ->and(DB::table('saas_overrides')->get(['user_id', 'key', 'value', 'expires_at'])->map(fn ($row) => (array) $row)->all())
            ->toBe([['user_id' => $olga->id, 'key' => 'sites', 'value' => null, 'expires_at' => null]]);
    });

    it('changes nothing more the second time', function () {
        user('Olga');
        sites('A', 'B');
        command('saas:on --owner=olga@example.com');
        $before = rows();

        foreach (['saas:on --owner=olga@example.com', 'saas:on'] as $again) {
            expect(command($again)[1])->toBeTrue()->and(rows())->toBe($before);
        }

        sites('C'); // added before the switch
        expect(command('saas:on --owner=olga@example.com')[1])->toBeTrue()
            ->and(Workspace::query()->count())->toBe(1)
            ->and(Site::query()->whereNull('workspace_id')->count())->toBe(0);
    });

    it('never guesses who gets them, and then changes nothing', function (string $options, string $why) {
        $olga = user('Olga');
        $mira = user('Mira');
        user('Vera', ['email_verified_at' => null]);
        sites('A');
        foreach (['Bakery' => $olga, 'Garage' => $olga, 'Hers' => $mira] as $name => $owner) {
            Workspace::open($owner->id, $name);
        }
        inactive(Workspace::query()->where('name', 'Garage')->first(), 'staff');
        override($olga, 'workspaces', null);
        $before = rows();

        foreach (['', ' --dry-run'] as $dry) {
            [$said, $ok] = command("saas:on {$options}{$dry}");
            expect($ok)->toBeFalse()->and($said)->toContain($why, 'Nothing was changed.')->and(rows())->toBe($before);
        }
    })->with([
        'nobody' => ['', 'Say who gets them'],
        'nobody we know' => ['--owner=nobody@example.com', 'There is no account'],
        'someone who could not open it' => ['--owner=vera@example.com', "isn't verified"],
        'someone with two' => ['--owner=olga@example.com', 'more than one workspace'],
        'no such workspace' => ['--workspace=nowhere', 'There is no workspace'],
        'a workspace that is not in use' => ['--workspace=garage', 'is not in use'],
        'someone else\'s workspace' => ['--workspace=hers --owner=olga@example.com', 'belongs to mira@example.com'],
    ]);

    it('puts them in a workspace that is named', function () {
        $mira = user('Mira');
        Workspace::open($mira->id, 'Hers');
        sites('A', 'B');

        expect(command('saas:on --workspace=hers')[1])->toBeTrue()
            ->and(Site::query()->whereHas('workspace', fn ($query) => $query->where('slug', 'hers'))->count())->toBe(2)
            ->and(Workspace::query()->count())->toBe(1);
    });

    it('can be run again when it stopped halfway, and has lost nothing by then', function (int $stopAt) {
        $olga = user('Olga');
        DB::table('sites')->insert(array_map(fn (int $i): array => ['name' => "S{$i}"], range(1, 2500)));
        $writes = 0;
        DB::listen(function (QueryExecuted $query) use (&$writes, $stopAt): void {
            if (preg_match('/^(insert|update)/i', $query->sql) === 1 && ++$writes === $stopAt) {
                throw new DomainException('The server stops.');
            }
        });
        try {
            command('saas:on --owner=olga@example.com');
        } catch (DomainException) {
        }
        expect($writes)->toBe($stopAt)
            ->and(Site::query()->count())->toBe(2500);

        // The mode goes on although it stopped, and something makes the limits count.
        $this->deploy(multiTenant: true);
        Reconcile::owner($olga->id);
        expect(count(inUse()))->toBe(2500);

        expect(command('saas:on --owner=olga@example.com')[1])->toBeTrue()
            ->and(Workspace::query()->count())->toBe(1)
            ->and(Site::query()->whereNull('workspace_id')->count())->toBe(0)
            ->and(count(inUse()))->toBe(2500);
    })->with([1, 2, 3, 4, 5]);

    it('stops when the workspace changes hands meanwhile, and doesn\'t say that nothing changed', function () {
        $olga = user('Olga');
        $mira = user('Mira');
        $bakery = Workspace::open($olga->id, 'Bakery');
        DB::table('sites')->insert(array_map(fn (int $i): array => ['name' => "S{$i}"], range(1, 2500)));
        $moves = 0;
        DB::listen(function (QueryExecuted $query) use (&$moves, $bakery, $mira): void {
            if (str_starts_with($query->sql, 'update') && str_contains($query->sql, 'workspace_id') && ++$moves === 1) {
                DB::table('saas_workspaces')->where('id', $bakery->id)->update(['owner_id' => $mira->id]);
            }
        });

        [$said, $ok] = command('saas:on --workspace=bakery');
        expect($ok)->toBeFalse()->and($said)->toContain('changed meanwhile')->not->toContain('Nothing was changed')
            ->and(Site::query()->whereNull('workspace_id')->count())->toBe(1500);
    });

    describe('and their limit', function () {
        beforeEach(function () {
            $this->olga = user('Olga');
            // Months of customers: hers is one of the workspaces.
            $this->bakery = Workspace::open($this->olga->id, 'Bakery');
            $this->limits = fn (): array => array_map(intval(...), DB::table('saas_overrides')->where('user_id', $this->olga->id)->whereNotNull('value')->pluck('value', 'key')->all());
            $this->unlimited = fn (): array => DB::table('saas_overrides')->whereNull('value')->pluck('key')->all();
        });

        it('goes up only as far as it must in an app that has customers, on or turned off', function (bool $on) {
            $this->deploy($on);
            DB::table('sites')->insert([
                ['name' => 'Hers', 'workspace_id' => $this->bakery->id, 'inactive_reason' => null, 'deleted_at' => null],
                ['name' => 'Waits', 'workspace_id' => $this->bakery->id, 'inactive_reason' => 'limit', 'deleted_at' => null],
                ['name' => 'Stray', 'workspace_id' => null, 'inactive_reason' => null, 'deleted_at' => null],
                ['name' => 'Off', 'workspace_id' => null, 'inactive_reason' => 'staff', 'deleted_at' => null],
                ['name' => 'Trash', 'workspace_id' => null, 'inactive_reason' => null, 'deleted_at' => now()],
            ]);
            $before = rows();
            [$said, $ok] = command('saas:on --owner=olga@example.com --dry-run');
            expect($ok)->toBeTrue()->and($said)->toContain('Their limit for Sites', 'from 1 to 2', 'This raises what they may have')
                ->not->toContain('unlimited')->and(rows())->toBe($before);

            expect(command('saas:on --owner=olga@example.com')[1])->toBeTrue()
                ->and(($this->limits)())->toBe(['sites' => 2])->and(($this->unlimited)())->toBe([]);
            $this->deploy(multiTenant: true);
            expect(command('saas:on')[1])->toBeTrue()->and(inUse())->toBe(['Hers', 'Stray'])->and(($this->limits)())->toBe(['sites' => 2]);
        })->with(['on' => [true], 'turned off again' => [false]]);

        it('is never lowered or replaced when there is room', function (?int $limit) {
            override($this->olga, 'sites', $limit, $until = now()->addMonth()->startOfSecond());
            sites('A', 'B');
            $this->deploy(multiTenant: true);

            [$said, $ok] = command('saas:on --owner=olga@example.com');
            $row = DB::table('saas_overrides')->sole();
            expect($ok)->toBeTrue()->and($said)->toContain('stays '.($limit ?? 'unlimited'))->not->toContain('This raises')
                ->and($row->value)->toBe($limit)->and($row->reason)->toBe('A test')->and($row->expires_at)->toEqual($until->toDateTimeString());
        })->with([2, 9, null]);

        it('doesn\'t bring back a workspace that was over the limit', function () {
            foreach (['Two', 'Three'] as $name) {
                inactive(Workspace::open($this->olga->id, $name), 'limit');
            }
            sites('A');
            $this->deploy(multiTenant: true);

            expect(command('saas:on --workspace=bakery')[1])->toBeTrue()
                ->and(($this->limits)())->toBe([])->and(Workspace::query()->whereNull('inactive_reason')->pluck('name')->all())->toBe(['Bakery']);
        });

        it('goes up for a new workspace when they may have none, which is not unlimited because there are customers', function () {
            settings(['freeLimits' => ['workspaces' => 0, 'sites' => 0]]);
            override($this->olga, 'workspaces', 1);
            $mira = user('Mira');
            sites('A', 'B');

            [$said, $ok] = command('saas:on --owner=mira@example.com');
            expect($ok)->toBeTrue()->and($said)->toContain('from 0 to 1', 'from 0 to 2')
                ->and(DB::table('saas_overrides')->where('user_id', $mira->id)->orderBy('key')->pluck('value', 'key')->all())->toEqual(['sites' => 2, 'workspaces' => 1]);
        });

        it('goes up only as needed in a first preparation after the switch', function () {
            $this->bakery->delete();
            sites('A', 'B', 'C');
            $this->deploy(multiTenant: true);

            expect(command('saas:on --owner=olga@example.com')[1])->toBeTrue()
                ->and(($this->limits)())->toBe(['sites' => 3])->and(($this->unlimited)())->toBe([])->and(inUse())->toBe(['A', 'B', 'C']);
        });

        it('covers one that is added while it runs', function () {
            sites('A');
            $this->deploy(multiTenant: true);
            $added = false;
            DB::listen(function (QueryExecuted $query) use (&$added): void {
                if (! $added && preg_match('/^insert into .saas_overrides/', $query->sql) === 1) {
                    $added = true;
                    orphan('Meanwhile');
                }
            });
            site('Hers', $this->bakery);

            expect(command('saas:on --owner=olga@example.com')[1])->toBeTrue()->and($added)->toBeTrue()
                ->and(inUse())->toBe(['A', 'Hers', 'Meanwhile'])->and(($this->limits)())->toBe(['sites' => 3]);
        });

        it('is unlimited in the first preparation, and says so', function () {
            $this->bakery->delete();
            sites('A');

            [$said] = command('saas:on --owner=olga@example.com --dry-run');
            expect($said)->toContain('from 1 to unlimited', 'without an end');
        });
    });

    it('says how many people will see them', function () {
        $olga = user('Olga');
        $this->deploy(multiTenant: true);
        settings(['freeLimits' => ['sites' => 9]]);
        $bakery = workspaces()->create($olga, 'Bakery');
        workspaces()->invite($olga, $bakery, 'later@example.com'); // not in yet
        orphan('A');

        foreach (['--owner=olga@example.com', '--workspace=bakery'] as $whose) {
            expect(command("saas:on {$whose} --dry-run")[0])->toMatch('/Who sees them there \.+ only the owner/');
        }
        admit(user('Budi'), $bakery);
        expect(command('saas:on --owner=olga@example.com --dry-run')[0])->toContain('the owner and 1 member ');
        admit(user('Sari'), $bakery, Role::Admin);
        foreach (['--owner=olga@example.com --dry-run', '--workspace=bakery --dry-run', '--owner=olga@example.com'] as $options) {
            expect(command("saas:on {$options}")[0])->toContain('the owner and 2 members');
        }
    });

    it('needs the tables and the columns', function () {
        $class = new class extends User
        {
            use BelongsToWorkspace;

            protected $table = 'users';
        };
        Saas::entity('others', $class::class);
        [$said, $ok] = command('saas:on');
        expect($ok)->toBeFalse()->and($said)->toContain('users.workspace_id', 'users.inactive_reason', 'migrate');

        $default = config('database.default');
        config(['database.connections.empty' => ['driver' => 'sqlite', 'database' => ':memory:'], 'database.default' => 'empty']);
        try {
            [$said, $ok] = command('saas:on');
            expect($ok)->toBeFalse()->and($said)->toContain('saas_workspaces', 'saas_members', 'saas_overrides')
                ->and(command('saas:off')[1])->toBeTrue();
        } finally {
            config(['database.default' => $default]);
        }
    });
});

describe('what is over the limits', function () {
    beforeEach(function () {
        // As an app with workspaces of its own copies them.
        $this->olga = user('Olga');
        $this->bakery = Workspace::open($this->olga->id, 'Bakery');
        foreach (['A', 'B', 'C'] as $name) {
            site($name, $this->bakery);
        }
        inactive(site('Off', $this->bakery), 'choice');
    });

    it('is shown with the people, and nothing goes on until that is answered', function (bool $on) {
        $this->deploy($on);
        $before = rows();

        foreach (['saas:on', 'saas:on --dry-run'] as $command) {
            [$said, $ok] = command($command);
            expect($ok)->toBeFalse()
                ->and($said)->toContain('Olga <olga@example.com>', 'would lose Sites: 2', '--keep', '--apply-limits')
                ->and(rows())->toBe($before);
        }
        foreach (['--keep', '--apply-limits'] as $answer) {
            expect(command("saas:on {$answer} --dry-run")[1])->toBeTrue()->and(rows())->toBe($before);
        }
    })->with(['before it is on' => [false], 'after' => [true]]);

    it('stays in use with --keep, and no more than that', function () {
        [$said, $ok] = command('saas:on --keep');
        expect($ok)->toBeTrue()->and($said)->toContain('keeps Sites: 2. Limit for Sites: from 1 to 3');
        $this->deploy(multiTenant: true);
        expect(command('saas:on')[1])->toBeTrue()
            ->and(inUse())->toBe(['A', 'B', 'C'])
            ->and(Saas::for($this->olga)->limit('sites'))->toBe(3)
            ->and(Saas::for($this->olga)->limit('workspaces'))->toBe(1);
    });

    it('becomes inactive with --apply-limits, oldest kept, only once it is on', function () {
        expect(command('saas:on --apply-limits')[1])->toBeTrue()->and(inUse())->toBe(['A', 'B', 'C']);

        $this->deploy(multiTenant: true);
        expect(command('saas:on --apply-limits')[1])->toBeTrue()->and(inUse())->toBe(['A'])
            ->and(command('saas:on')[1])->toBeTrue(); // nothing left to lose
    });

    it('keeps what staff had decided for them in the reason of the new override', function () {
        override($this->olga, 'sites', 2, now()->addMonth());
        command('saas:on --keep');

        $row = DB::table('saas_overrides')->where('key', 'sites')->first();
        expect($row->value)->toEqual(3)->and($row->expires_at)->toBeNull()->and($row->reason)->toContain('"value":2', 'A test');
    });

    it('says so when keeping doesn\'t help, because the workspace is off', function () {
        inactive($this->bakery, 'staff');
        [$said, $ok] = command('saas:on --keep');

        expect($ok)->toBeFalse()->and($said)->toContain('its workspace is not in use');
    });

    it('is foreseen exactly, whatever they have, and --keep keeps it', function (int $seed) {
        mt_srand($seed);
        DB::table('sites')->delete();
        $this->bakery->delete();
        settings(['freeLimits' => ['workspaces' => mt_rand(0, 3), 'sites' => mt_rand(0, 5)]]);
        $reason = fn (): ?string => [null, null, null, 'limit', 'workspace', 'choice', 'staff'][mt_rand(0, 6)];
        foreach (range(0, mt_rand(1, 5)) as $i) {
            inactive($workspace = Workspace::open($this->olga->id, "W{$i}"), $reason());
            foreach (range(0, mt_rand(0, 5)) as $j) {
                inactive($site = site("S{$i}-{$j}", $workspace), $reason());
                mt_rand(0, 5) === 0 && $site->delete();
            }
        }
        $inUse = fn (): array => [Workspace::query()->whereNull('inactive_reason')->pluck('id')->all(), Site::query()->whereNull('inactive_reason')->pluck('id')->all()];
        $before = $inUse();
        $foreseen = Excess::of($this->olga->id);
        $alwaysLost = Excess::of($this->olga->id, null);
        $lost = fn (): array => array_filter(array_combine(['workspaces', 'sites'], array_map(fn (array $was, array $is): int => count(array_diff($was, $is)), $before, $inUse())));
        $this->deploy(multiTenant: true);

        DB::beginTransaction();
        Reconcile::owner($this->olga->id);
        expect($lost())->toBe($foreseen);
        DB::rollBack();

        Excess::keep($this->olga->id);
        Reconcile::owner($this->olga->id);
        expect($lost())->toBe($alwaysLost);
    })->with(range(1, 60));
});

describe('the app', function () {
    beforeEach(fn () => app(SyncPermissions::class));

    it('is closed to customers when it is turned on unprepared, and open to everyone else', function () {
        $olga = user('Olga');
        $sari = user('Sari')->assignRole('super-admin');
        sites('A');
        $this->deploy(multiTenant: true);
        pages();

        $this->actingAs($olga)->get('/customer')->assertStatus(503)->assertHeader('Retry-After')->assertSee('We are still setting this up')->assertDontSee('"A"', false);
        $this->getJson('/customer')->assertStatus(503)->assertJson(['message' => 'We are still setting this up. Please come back later.']);
        $this->get('/public')->assertOk()->assertExactJson(['A']);
        expect(notice($sari))->toContain('Customers cannot get in yet', 'saas:on');
        $this->actingAs($sari);
        Site::query()->create(['name' => 'By staff'])->update(['name' => 'Renamed']);
        expect(inUse())->toBe(['A', 'Renamed']);

        command('saas:on --owner=olga@example.com');
        $this->actingAs($olga)->get('/customer')->assertOk()->assertExactJson(['A', 'Renamed']);
        expect(notice($sari))->toBeNull();
    });

    it('stays open when a bulk insert leaves one without a workspace, which only staff hear of', function () {
        $olga = user('Olga');
        $sari = user('Sari')->assignRole('super-admin');
        $this->deploy(multiTenant: true);
        pages();
        site('Hers', workspaces()->create($olga, 'Bakery'));
        orphan('Orphan');

        $this->actingAs($olga)->get('/customer')->assertOk()->assertExactJson(['Hers']);
        expect(notice($sari))->toContain('Sites: 1')
            ->and(notice(user('Budi')->givePermissionTo('sunrice.access')))->toBeNull()
            ->and(fn () => Site::query()->create(['name' => 'New']))->toThrow(ValidationException::class, 'Choose a workspace.');

        expect(command('saas:on')[1])->toBeFalse()
            ->and(command('saas:on --workspace=bakery')[1])->toBeTrue()
            ->and(notice($sari))->toBeNull();
    });

    it('is open at once when it is new and empty', function () {
        $this->deploy(multiTenant: true);
        pages();

        $this->actingAs(user('Olga'))->get('/customer')->assertOk()->assertExactJson([]);
        expect(command('saas:on')[1])->toBeTrue();
    });

    it('has no customer pages in single tenant', function () {
        pages();
        $this->actingAs(user('Olga'))->get('/customer')->assertNotFound();
    });

    it('works for staff while the tables are missing', function () {
        $sari = user('Sari')->assignRole('super-admin');
        $this->deploy(multiTenant: true);
        pages();
        Schema::partialMock()->shouldReceive('hasTable')->andReturn(false);

        $this->get('/customer')->assertStatus(503);
        expect(notice($sari))->toContain('saas:on')
            ->and(Site::query()->create(['name' => 'By staff'])->exists)->toBeTrue();
    });
});

describe('saas:off', function () {
    beforeEach(function () {
        $this->multi = function (): void {
            $this->deploy(multiTenant: true);
            $this->heard = [];
            Event::listen(function (ActivationChanged $event): void {
                $this->heard[] = $event->model->getAttribute('name').' '.($event->active ? 'on' : $event->reason);
            });
        };
        $this->single = function (): void {
            $this->deploy(multiTenant: false);
            $this->heard = [];
            Event::listen(function (ActivationChanged $event): void {
                $this->heard[] = $event->model->getAttribute('name').' '.($event->active ? 'on' : $event->reason);
            });
        };
    });

    it('changes nothing, says what it means, and tells the app what is in use again', function () {
        ($this->multi)();
        $olga = user('Olga');
        override($olga, 'sites', 9);
        $bakery = workspaces()->create($olga, 'Bakery');
        admit(user('Budi'), $bakery);
        foreach (['on' => null, 'over' => 'limit', 'mine' => 'choice', 'theirs' => 'staff'] as $name => $reason) {
            inactive(site($name, $bakery), $reason);
        }
        $before = rows();

        foreach (['saas:off --dry-run', 'saas:off'] as $command) {
            [$said, $ok] = command($command);
            expect($ok)->toBeTrue()->and($said)->toContain('Owners: 1, members: 1', 'SUNRICE_MULTI_TENANT=false')->and($this->heard)->toBe([]);
        }

        ($this->single)();
        command('saas:off --dry-run');
        expect($this->heard)->toBe([]);
        command('saas:off');
        expect($this->heard)->toBe(['over on'])
            ->and(inUse())->toBe(['on', 'over'])
            ->and(rows())->toBe($before);
    });

    it('has it all back when it is turned on again, with what was added meanwhile', function () {
        $olga = user('Olga');
        $mira = user('Mira');
        sites('A', 'B');
        command('saas:on --owner=olga@example.com');
        ($this->multi)();
        command('saas:on');
        $hers = workspaces()->create($mira, 'Hers');
        override($mira, 'sites', 4);
        admit(user('Budi'), $hers);
        foreach (['M1' => null, 'M2' => null, 'M3' => 'choice', 'M4' => 'staff'] as $name => $reason) {
            inactive(site($name, $hers), $reason);
        }
        override($mira, 'sites', 1);
        Reconcile::owner($mira->id);
        $before = rows();
        $wasInUse = inUse();
        expect($wasInUse)->toBe(['A', 'B', 'M1']);

        command('saas:off');
        ($this->single)();
        command('saas:off');
        expect(inUse())->toBe(['A', 'B', 'M1', 'M2']);
        sites('While off');
        expect(command('saas:on --owner=olga@example.com --dry-run')[0])->toContain('inactive again', 'Sites: 1');

        ($this->multi)();
        [, $ok] = command('saas:on');
        expect($ok)->toBeFalse(); // someone has to say whose it is
        expect(command('saas:on --owner=olga@example.com')[1])->toBeTrue();

        $after = rows();
        $new = array_pop($after['sites']);
        expect($after)->toBe($before)
            ->and($new['workspace_id'])->toBe(Workspace::query()->where('owner_id', $olga->id)->value('id'))
            ->and(inUse())->toBe([...$wasInUse, 'While off'])
            ->and($this->heard)->toContain('M2 limit'); // told again: it was in use while off

        expect(command('saas:on')[1])->toBeTrue()->and(rows()['sites'])->toBe([...$before['sites'], $new]);
    });
});
