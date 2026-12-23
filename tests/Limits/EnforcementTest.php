<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\BelongsToWorkspace;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;

beforeEach(function () {
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery'); // 1 workspace and 1 site is what she may have
    $this->mira = user('Mira');
    $this->hers = workspaces()->create($this->mira, 'Hers');
});

/** What someone is told, in a transaction of its own as in an app. */
function told(Closure $do): string
{
    try {
        DB::transaction($do);
    } catch (ValidationException $e) {
        return $e->getMessage();
    }

    return 'done';
}

it('refuses every way to have one more', function (Closure $attempt) {
    $site = site('One', $this->bakery);
    $trashed = Site::query()->findOrFail(DB::table('sites')->insertGetId(['name' => 'Two', 'workspace_id' => $this->bakery->id])); // an import, over the limit
    $trashed->delete();

    // No transaction of its own: the caller catches it, goes on, and commits what is there.
    expect(fn () => $attempt->call($this, $site, $trashed))->toThrow(LimitReached::class)
        ->and(Saas::for($this->olga)->used('sites'))->toBe(1)
        ->and(DB::table('sites')->where('name', 'New')->exists())->toBeFalse()
        ->and(DB::table('sites')->where('name', 'Hers')->where('workspace_id', '!=', $this->hers->id)->exists())->toBeFalse();
})->with([
    'create' => [fn () => site('New', $this->bakery)],
    'with a key of its own' => [function () {
        $class = new class extends Site
        {
            protected $table = 'sites';

            public $incrementing = false;
        };
        $class::query()->create(['id' => 999_999, 'name' => 'New', 'workspace_id' => $this->bakery->id]);
    }],
    'a class that sends its events itself' => [function () {
        $class = new class extends Site
        {
            protected $table = 'sites';

            protected function fireModelEvent($event, $halt = true): mixed
            {
                return true;
            }
        };
        $class::query()->create(['name' => 'New', 'workspace_id' => $this->bakery->id]);
    }],
    'create quietly' => [fn () => Site::query()->createQuietly(['name' => 'New', 'workspace_id' => $this->bakery->id])],
    'without events' => [fn () => Site::withoutEvents(fn () => site('New', $this->bakery))],
    'firstOrCreate' => [fn () => Site::query()->firstOrCreate(['name' => 'New', 'workspace_id' => $this->bakery->id])],
    'createOrFirst' => [fn () => Site::query()->createOrFirst(['name' => 'New', 'workspace_id' => $this->bakery->id])],
    'updateOrCreate' => [fn () => Site::query()->updateOrCreate(['name' => 'New'], ['workspace_id' => $this->bakery->id])],
    'through a relation' => [fn () => $this->bakery->hasMany(Site::class)->create(['name' => 'New'])],
    'a copy' => [fn (Site $site) => $site->replicate()->save()],
    'a copy, quietly' => [fn (Site $site) => $site->replicateQuietly()->saveQuietly()],
    'a workspace set by a later listener' => [function () {
        Site::creating(function (Site $site): void {
            $site->setAttribute('workspace_id', $this->bakery->id);
        });
        try {
            Site::query()->create(['name' => 'New', 'workspace_id' => $this->hers->id]);
        } finally {
            Site::flushEventListeners();
        }
    }],
    'a class that extends the entity' => [function () {
        $class = new class extends Site
        {
            protected $table = 'sites';
        };
        $class::query()->create(['name' => 'New', 'workspace_id' => $this->bakery->id]);
    }],
    'restore' => [fn (Site $site, Site $trashed) => $trashed->restore()],
    'restore quietly' => [fn (Site $site, Site $trashed) => $trashed->restoreQuietly()],
    'restore by hand' => [fn (Site $site, Site $trashed) => $trashed->forceFill(['deleted_at' => null])->save()],
    'restore what the model says is elsewhere' => [function (Site $site, Site $trashed) {
        $trashed->forceFill(['workspace_id' => $this->hers->id])->syncOriginal();
        $trashed->restore();
    }],
    'move here from another owner' => [fn () => site('Hers', $this->hers)->update(['workspace_id' => $this->bakery->id])],
    'move here what the model says is ours' => [function () {
        $site = site('Hers', $this->hers);
        $site->forceFill(['workspace_id' => 0])->syncOriginal();
        $site->update(['workspace_id' => $this->bakery->id]);
    }],
    'move here from no workspace' => [fn () => orphan('Orphan')->update(['workspace_id' => $this->bakery->id])],
    'move here and restore at once' => [function () {
        $site = site('Hers', $this->hers);
        $site->delete();
        $site->forceFill(['workspace_id' => $this->bakery->id, 'deleted_at' => null])->save();
    }],
]);

it('refuses it to saveOrIgnore() as well, which inserts in its own way', function () {
    site('One', $this->bakery);

    expect(fn () => (new Site(['name' => 'New', 'workspace_id' => $this->bakery->id]))->saveOrIgnore())->toThrow(LimitReached::class)
        ->and(Saas::for($this->olga)->used('sites'))->toBe(1)
        ->and((new Site(['name' => 'Hers', 'workspace_id' => $this->hers->id]))->saveOrIgnore())->toBeTrue();
})->skip(fn () => DB::getDriverName() === 'mysql', 'Laravel has no saveOrIgnore() on MySQL.');

describe('what is refused', function () {
    beforeEach(function () {
        $this->heard = [];
        Event::listen('eloquent.*: '.Site::class, function (string $event): void {
            $this->heard[] = Str::between($event, 'eloquent.', ':');
        });
        Event::listen('eloquent.*: '.Site::class, fn (string $event) => DB::afterCommit(fn () => $this->heard[] = 'after the commit of '.Str::between($event, 'eloquent.', ':')));
    });

    it('is announced to nobody', function () {
        $trashed = site('One', $this->bakery);
        $trashed->delete();
        site('Two', $this->bakery);
        $moved = site('Hers', $this->hers);

        $refused = function (Closure $write): array {
            $this->heard = [];
            DB::transaction(fn () => expect($write)->toThrow(LimitReached::class));

            return array_values(array_diff($this->heard, ['booting', 'booted']));
        };

        // What comes before a write has always come before the answer, too.
        expect($refused(fn () => site('New', $this->bakery)))->toBe(['saving', 'creating', 'after the commit of saving'])
            ->and($refused(fn () => $trashed->restore()))->toBe(['restoring', 'saving', 'updating', 'after the commit of restoring', 'after the commit of saving', 'after the commit of updating'])
            ->and($refused(fn () => $moved->update(['workspace_id' => $this->bakery->id])))->toBe(['saving', 'updating', 'after the commit of saving', 'after the commit of updating']);
    });

    it('can be saved again once there is room, with the same model', function () {
        site('One', $this->bakery);
        $new = new Site(['name' => 'New', 'workspace_id' => $this->bakery->id]);
        $moved = site('Hers', $this->hers);

        expect(fn () => $new->save())->toThrow(LimitReached::class)
            ->and([$new->exists, $new->wasRecentlyCreated, $new->getKey()])->toBe([false, false, null])
            ->and(fn () => $moved->update(['workspace_id' => $this->bakery->id]))->toThrow(LimitReached::class);

        override($this->olga, 'sites', 3);
        $new->save();
        $moved->save();
        expect(Site::query()->where('workspace_id', $this->bakery->id)->pluck('name')->all())->toEqualCanonicalizing(['One', 'New', 'Hers']);
    });
});

it('writes all of it or nothing, when something else fails and the caller goes on', function () {
    $trashed = site('One', $this->bakery);
    $trashed->delete();
    $moved = site('Hers', $this->hers);

    expect(fn () => $moved->update(['workspace_id' => $this->bakery->id, 'name' => null]))->toThrow(QueryException::class)
        ->and($moved->fresh()->workspace_id)->toBe($this->hers->id)
        ->and(fn () => $trashed->forceFill(['deleted_at' => null, 'name' => null])->save())->toThrow(QueryException::class)
        ->and(Saas::for($this->olga)->used('sites'))->toBe(0);

    Site::created(fn () => throw new DomainException('A listener that fails'));
    try {
        expect(fn () => site('New', $this->bakery))->toThrow(DomainException::class);
    } finally {
        Site::flushEventListeners();
    }
    expect(Saas::for($this->olga)->used('sites'))->toBe(0);
});

it('refuses a move of something it takes for trash, and that was restored meanwhile', function () {
    site('One', $this->bakery);
    $site = site('Hers', $this->hers);
    $site->forceFill(['deleted_at' => now()])->syncOriginal(); // as it was when this request read it

    expect(fn () => DB::transaction(fn () => $site->update(['workspace_id' => $this->bakery->id])))->toThrow(LimitReached::class)
        ->and($site->fresh()->workspace_id)->toBe($this->hers->id);
});

it('refuses to restore what was moved to a full workspace while in the trash', function () {
    site('One', $this->bakery);
    $site = site('Hers', $this->hers);
    $site->delete();
    $site->update(['workspace_id' => $this->bakery->id]); // takes no place yet

    expect(Saas::for($this->olga)->used('sites'))->toBe(1)
        ->and(fn () => DB::transaction(fn () => $site->restore()))->toThrow(LimitReached::class);
});

it('takes the room of the owner, whoever creates and whatever they have themselves', function () {
    override($this->mira, 'sites', null);
    $this->actingAs($this->mira);
    site('One', $this->bakery);

    expect(fn () => site('Two', $this->bakery))->toThrow(LimitReached::class);

    override($this->olga, 'sites', 2);
    override($this->mira, 'sites', 0);
    expect(site('Two', $this->bakery)->exists)->toBeTrue()
        ->and(Saas::for($this->mira)->used('sites'))->toBe(0)
        ->and(fn () => site('Three', $this->hers))->toThrow(LimitReached::class);
});

it('counts over all workspaces of the owner', function () {
    override($this->olga, 'workspaces', 2);
    $garage = workspaces()->create($this->olga, 'Garage');
    site('One', $garage);

    expect(fn () => site('Two', $this->bakery))->toThrow(LimitReached::class);
});

it('lets the rest go on when there is no room left, or less than none', function () {
    override($this->olga, 'workspaces', 2);
    override($this->olga, 'sites', 2);
    $garage = workspaces()->create($this->olga, 'Garage');
    $site = site('One', $this->bakery);
    $other = site('Two', $this->bakery);
    override($this->olga, 'sites', 1);

    $site->update(['name' => 'Renamed']);
    $site->update(['workspace_id' => $garage->id]); // hers too: no more than before
    $site->restore(); // wasn't in the trash
    $other->delete();
    $site->delete();
    $site->restore();

    expect(Saas::for($this->olga)->used('sites'))->toBe(1)
        ->and($site->fresh())->name->toBe('Renamed')->workspace_id->toBe($garage->id);
});

it('makes room by deleting', function () {
    site('One', $this->bakery)->delete();

    expect(site('Two', $this->bakery)->exists)->toBeTrue();
});

it('adds nothing to a closed type, for anyone, and keeps what is there', function () {
    override($this->olga, 'sites', null);
    $site = site('One', $this->bakery);
    $trashed = site('Two', $this->bakery);
    $trashed->delete();
    settings(['closedEntities' => ['sites']]);
    $this->actingAs($this->olga);

    expect(told(fn () => site('New', $this->bakery)))->toBe('No new sites can be added at the moment.')
        ->and(told(fn () => $trashed->restore()))->toBe('No new sites can be added at the moment.')
        ->and($site->update(['name' => 'Renamed']))->toBeTrue()
        ->and($site->delete())->toBeTrue();
});

it('tells numbers to the owner only', function () {
    site('One', $this->bakery);
    $more = fn () => site('Two', $this->bakery);
    $neutral = 'This workspace cannot take more sites. Ask its owner.';

    expect(told($more))->toBe($neutral);
    $this->actingAs($this->mira);
    expect(told($more))->toBe($neutral);
    $this->actingAs($this->olga);
    expect(told($more))->toBe('There is no room for more. Sites: 1 of 1.');
});

it('needs a workspace that is there and in use', function () {
    inactive($this->bakery, 'staff');
    $site = site('Hers', $this->hers);

    expect(fn () => Site::query()->create(['name' => 'New']))->toThrow(ValidationException::class, 'Choose a workspace.')
        ->and(fn () => $site->update(['workspace_id' => null]))->toThrow(ValidationException::class, 'Choose a workspace.')
        ->and(fn () => site('New', $this->bakery))->toThrow(ValidationException::class, 'This workspace is not in use.')
        ->and(fn () => Site::query()->create(['name' => 'New', 'workspace_id' => 999_999]))->toThrow(ModelNotFoundException::class)
        ->and(orphan('Orphan')->update(['name' => 'Renamed']))->toBeTrue();
});

it('goes on without a workspace while saas:on has yet to run, and only then', function () {
    Workspace::query()->delete();
    expect(fn () => Site::query()->create(['name' => 'First']))->toThrow(ValidationException::class); // a new app is ready

    orphan('From before');
    expect(Site::query()->create(['name' => 'Second'])->exists)->toBeTrue();

    workspaces()->create(user('Budi'), 'First workspace');
    expect(fn () => Site::query()->create(['name' => 'Third']))->toThrow(ValidationException::class);
});

it('fails loudly outside a transaction', function () {
    $site = site('One', $this->bakery);
    $trashed = site('Hers', $this->hers);
    $trashed->delete();
    DB::rollBack(); // the test's own

    try {
        foreach ([
            fn () => Site::query()->create(['name' => 'New', 'workspace_id' => $this->bakery->id]),
            fn () => Site::query()->createQuietly(['name' => 'New', 'workspace_id' => $this->bakery->id]),
            fn () => $trashed->restore(),
            fn () => $site->update(['workspace_id' => $this->hers->id]),
        ] as $write) {
            expect($write)->toThrow(LogicException::class, 'needs a transaction');
        }
    } finally {
        DB::beginTransaction();
    }
    expect(Site::query()->withTrashed()->count())->toBe(0);
});

it('refuses an entity type nobody declared', function () {
    $model = new class extends Model
    {
        use BelongsToWorkspace;

        protected $table = 'sites';
    };

    expect(fn () => $model->forceFill(['name' => 'New', 'workspace_id' => $this->bakery->id])->save())->toThrow(LogicException::class, 'isn\'t declared');
});

describe('workspaces', function () {
    it('are refused above the limit, and told as the owner\'s own', function () {
        expect(fn () => workspaces()->create($this->olga, 'Second'))->toThrow(LimitReached::class, 'There is no room for more. Workspaces: 1 of 1.');

        override($this->olga, 'workspaces', 2);
        inactive(workspaces()->create($this->olga, 'Second'), 'choice');
        expect(fn () => workspaces()->create($this->olga, 'Third'))->toThrow(LimitReached::class); // switched off still counts

        override($this->mira, 'workspaces', 0);
        $this->hers->delete();
        expect(fn () => workspaces()->create($this->mira, 'First'))->toThrow(LimitReached::class);
    });

    it('leave nothing behind when refused, though the request goes on', function () {
        DB::transaction(function (): void {
            expect(fn () => workspaces()->create($this->olga, 'Second'))->toThrow(LimitReached::class);
        });

        expect(Workspace::query()->where('owner_id', $this->olga->id)->pluck('name')->all())->toBe(['Bakery']);
    });

    it('do not count the ones someone is only a member of', function () {
        $adi = user('Adi');
        admit($adi, $this->bakery);

        expect(workspaces()->create($adi, 'His')->exists)->toBeTrue();
    });
});

describe('a transfer', function () {
    beforeEach(function () {
        $this->adi = user('Adi');
        $this->row = admit($this->adi, $this->bakery);
        $this->transfer = fn () => workspaces()->transfer($this->olga, $this->bakery, $this->row);
    });

    it('needs room for the workspace and everything in it', function (array $limits, bool $possible) {
        override($this->olga, 'sites', 3);
        site('One', $this->bakery);
        inactive(site('Two', $this->bakery), 'choice');
        site('Gone', $this->bakery)->delete();
        foreach ($limits as $key => $limit) {
            override($this->adi, $key, $limit);
        }

        $possible
            ? ($this->transfer)()
            : expect($this->transfer)->toThrow(LimitReached::class, 'This person has no room for the workspace and everything in it.');
        expect($this->bakery->refresh()->owner_id)->toBe($possible ? $this->adi->id : $this->olga->id)
            ->and($this->bakery->members()->whereKey($this->row)->exists())->toBe(! $possible);
    })->with([
        'the default' => [[], false],
        'one site too few, the inactive one' => [['sites' => 1], false],
        'just enough' => [['sites' => 2], true],
        'unlimited sites, no workspace' => [['sites' => null, 'workspaces' => 0], false],
        'unlimited' => [['sites' => null, 'workspaces' => null], true],
    ]);

    it('adds to what the new owner has already', function () {
        override($this->adi, 'workspaces', 2);
        site('His', workspaces()->create($this->adi, 'His'));
        site('One', $this->bakery);
        expect($this->transfer)->toThrow(LimitReached::class);

        override($this->adi, 'sites', 2);
        ($this->transfer)();
        expect(Saas::for($this->adi)->remaining('sites'))->toBe(0)
            ->and(Saas::for($this->olga)->used('sites'))->toBe(0)
            ->and(fn () => site('Two', $this->bakery))->toThrow(LimitReached::class);
    });

    it('of an empty workspace needs no room for sites', function () {
        override($this->adi, 'sites', 0);
        ($this->transfer)();

        expect($this->bakery->refresh()->owner_id)->toBe($this->adi->id);
    });
});
