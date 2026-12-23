<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Limits\ActivationChanged;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->olga = user('Olga');
    override($this->olga, 'workspaces', null);
    override($this->olga, 'sites', null);
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->sites = fn (int $count): array => array_map(fn (int $i): Site => site("S{$i}", $this->bakery), range(1, $count));
    /** Staff change the limit: the override, and then what follows from it. */
    $this->limit = function (string $key, ?int $limit): void {
        override($this->olga, $key, $limit);
        Reconcile::owner($this->olga->id);
    };
    $this->heard = [];
    Event::listen(function (ActivationChanged $event): void {
        $this->heard[] = $event->model->getAttribute('name').' '.($event->active ? 'on' : 'off, '.$event->reason);
    });
    $this->events = function (): array {
        $heard = $this->heard;
        $this->heard = [];
        sort($heard);

        return $heard;
    };
});

/** @return array<string, string> why each is not in use, "on" for what is */
function states(string $model = Site::class): array
{
    return DB::table((new $model)->getTable())->orderBy('id')->pluck('inactive_reason', 'name')->map(fn (?string $reason): string => $reason ?? 'on')->all();
}

function activation(): Activation
{
    return app(Activation::class);
}

describe('a lower limit', function () {
    it('keeps the oldest, and a higher one brings the same back', function () {
        ($this->sites)(4);

        ($this->limit)('sites', 2);
        expect(states())->toBe(['S1' => 'on', 'S2' => 'on', 'S3' => 'limit', 'S4' => 'limit'])
            ->and(($this->events)())->toBe(['S3 off, limit', 'S4 off, limit']);

        ($this->limit)('sites', 3);
        expect(states())->toBe(['S1' => 'on', 'S2' => 'on', 'S3' => 'on', 'S4' => 'limit'])
            ->and(($this->events)())->toBe(['S3 on']);

        ($this->limit)('sites', 0);
        expect(array_unique(states()))->toBe(['S1' => 'limit'])->and(($this->events)())->toHaveCount(3);

        ($this->limit)('sites', null);
        expect(array_unique(states()))->toBe(['S1' => 'on'])->and(($this->events)())->toBe(['S1 on', 'S2 on', 'S3 on', 'S4 on'])
            ->and(Site::query()->count())->toBe(4);
    });

    it('goes by the date of creation, and by the id between those of one moment', function () {
        [$one, $two, $three, $four] = ($this->sites)(4);
        foreach ([[$one, 3], [$two, 1], [$three, 2], [$four, 1]] as [$site, $day]) {
            DB::table('sites')->where('id', $site->id)->update(['created_at' => "2026-01-0{$day} 00:00:00"]);
        }

        ($this->limit)('sites', 1);
        expect(states()['S2'])->toBe('on');
        ($this->limit)('sites', 2);
        expect(states())->toBe(['S1' => 'limit', 'S2' => 'on', 'S3' => 'limit', 'S4' => 'on']);
        ($this->limit)('sites', 3);
        expect(states()['S3'])->toBe('on');
    });

    it('keeps what the customer chose, though it is newer', function () {
        [$one, , $three] = ($this->sites)(4);
        ($this->limit)('sites', 2);
        activation()->switchOff($this->olga, $one);
        activation()->switchOn($this->olga, $three);

        Reconcile::owner($this->olga->id);
        expect(states())->toBe(['S1' => 'choice', 'S2' => 'on', 'S3' => 'on', 'S4' => 'limit']);

        ($this->limit)('sites', null);
        expect(states())->toBe(['S1' => 'choice', 'S2' => 'on', 'S3' => 'on', 'S4' => 'on']); // S1 stays off
    });

    it('never touches what the customer or staff switched off', function () {
        [$one, $two] = ($this->sites)(4);
        inactive($one, 'choice');
        inactive($two, 'staff');

        foreach ([1, 0, 3, null] as $limit) {
            ($this->limit)('sites', $limit);
            expect(array_slice(states(), 0, 2))->toBe(['S1' => 'choice', 'S2' => 'staff']);
        }
        expect(array_slice(states(), 2))->toBe(['S3' => 'on', 'S4' => 'on']);
    });

    it('changes nothing more the second time', function () {
        ($this->sites)(5);
        $garage = workspaces()->create($this->olga, 'Garage');
        site('G', $garage);
        override($this->olga, 'workspaces', 1);
        ($this->limit)('sites', 3);
        ($this->events)();
        $before = [states(), states(Workspace::class), DB::table('sites')->pluck('updated_at')];

        Reconcile::owner($this->olga->id);

        expect([states(), states(Workspace::class), DB::table('sites')->pluck('updated_at')])->toEqual($before)
            ->and(($this->events)())->toBe([]);
    });

    it('counts over all workspaces, and leaves other owners, the trash and what has no workspace alone', function () {
        ($this->sites)(1);
        site('Second', workspaces()->create($this->olga, 'Garage'));
        site('Gone', $this->bakery)->delete();
        orphan('Orphan');
        site('Hers', workspaces()->create(user('Mira'), 'Hers'));

        ($this->limit)('sites', 1);

        expect(states())->toBe(['S1' => 'on', 'Second' => 'limit', 'Gone' => 'on', 'Orphan' => 'on', 'Hers' => 'on']);
    });

    it('sees what a global scope of the app hides', function () {
        ($this->sites)(2);
        Site::addGlobalScope('none', fn ($query) => $query->whereRaw('1 = 0'));

        try {
            ($this->limit)('sites', 1);
            expect(states())->toBe(['S1' => 'on', 'S2' => 'limit'])->and(($this->events)())->toBe(['S2 off, limit']);
        } finally {
            Site::clearBootedModels();
            Site::setAllGlobalScopes([]);
        }
    });
});

it('does nothing to an unlimited owner', function () {
    ($this->sites)(3);
    Reconcile::owner($this->olga->id);

    expect(array_unique(states()))->toBe(['S1' => 'on'])->and(($this->events)())->toBe([]);
});

it('applies the free default once an override has expired', function () {
    ($this->sites)(3);
    $this->freezeSecond();
    override($this->olga, 'sites', 3, now()->addMinute());
    Reconcile::owner($this->olga->id);
    expect(array_unique(states()))->toBe(['S1' => 'on']);

    $this->travel(1)->minutes();
    Reconcile::owner($this->olga->id);
    expect(states())->toBe(['S1' => 'on', 'S2' => 'limit', 'S3' => 'limit']);
});

it('makes nothing inactive in a closed type, and still brings back and switches on', function () {
    [$one] = ($this->sites)(3);
    settings(['closedEntities' => ['sites']]);
    Reconcile::owner($this->olga->id);
    expect(array_unique(states()))->toBe(['S1' => 'on']);

    activation()->switchOff($this->olga, $one);
    activation()->switchOn($this->olga, $one);
    ($this->limit)('sites', 1);
    ($this->limit)('sites', null);
    expect(array_unique(states()))->toBe(['S1' => 'on']);
});

describe('a workspace', function () {
    beforeEach(function () {
        $this->garage = workspaces()->create($this->olga, 'Garage');
        [$this->one, $this->two] = ($this->sites)(2);
        $this->g1 = site('G1', $this->garage);
        $this->g2 = site('G2', $this->garage);
    });

    it('over the limit takes what is in it along, and brings the same back', function () {
        inactive($this->g2, 'choice');
        ($this->limit)('workspaces', 1);
        expect(states(Workspace::class))->toBe(['Bakery' => 'on', 'Garage' => 'limit'])
            ->and(states())->toBe(['S1' => 'on', 'S2' => 'on', 'G1' => 'workspace', 'G2' => 'choice'])
            ->and(($this->events)())->toBe(['G1 off, workspace', 'Garage off, limit']);

        ($this->limit)('workspaces', 2);
        expect(states(Workspace::class))->toBe(['Bakery' => 'on', 'Garage' => 'on'])
            ->and(states())->toBe(['S1' => 'on', 'S2' => 'on', 'G1' => 'on', 'G2' => 'choice'])
            ->and(($this->events)())->toBe(['G1 on', 'Garage on']);
    });

    it('comes back with what was in use, before what was over the limit', function () {
        activation()->switchOff($this->olga, $this->g1);
        ($this->limit)('sites', 2); // S1 and S2
        activation()->switchOff($this->olga, $this->one);
        activation()->switchOff($this->olga, $this->two);
        activation()->switchOn($this->olga, $this->g1);
        activation()->switchOn($this->olga, $this->g2);

        activation()->switchOff($this->olga, $this->garage);
        expect(states())->toBe(['S1' => 'choice', 'S2' => 'choice', 'G1' => 'workspace', 'G2' => 'workspace']);
        activation()->switchOn($this->olga, $this->garage);
        expect(states())->toBe(['S1' => 'choice', 'S2' => 'choice', 'G1' => 'on', 'G2' => 'on']);
    });

    it('brings back a newer one that went with it before an older one over the limit', function () {
        inactive($this->one, 'choice');
        inactive($this->two, 'choice');
        inactive($this->g1, 'limit');
        override($this->olga, 'sites', 1);

        activation()->switchOff($this->olga, $this->garage);
        expect(states())->toBe(['S1' => 'choice', 'S2' => 'choice', 'G1' => 'limit', 'G2' => 'workspace']);
        activation()->switchOn($this->olga, $this->garage);
        expect(states())->toBe(['S1' => 'choice', 'S2' => 'choice', 'G1' => 'limit', 'G2' => 'on']);
    });

    it('gives its places to others meanwhile, which keep them', function () {
        inactive($this->two, 'limit');
        override($this->olga, 'sites', 3); // S1, G1 and G2

        activation()->switchOff($this->olga, $this->garage);
        expect(states())->toBe(['S1' => 'on', 'S2' => 'on', 'G1' => 'workspace', 'G2' => 'workspace']);

        activation()->switchOn($this->olga, $this->garage);
        expect(states())->toBe(['S1' => 'on', 'S2' => 'on', 'G1' => 'on', 'G2' => 'limit']);
    });

    it('is switched by the owner only, within the limit, and one switched off stays off', function () {
        $adi = user('Adi');
        admit($adi, $this->garage, Role::Admin);
        expect(fn () => activation()->switchOff($adi, $this->garage))->toThrow(AuthorizationException::class)
            ->and(fn () => activation()->switchOff(user('Stranger'), $this->garage))->toThrow(ModelNotFoundException::class);

        ($this->limit)('workspaces', 1);
        expect(fn () => activation()->switchOn($this->olga, $this->garage))->toThrow(LimitReached::class, 'There is no room to switch this on. Workspaces in use: 1 of 1.');

        activation()->switchOff($this->olga, $this->bakery);
        expect(states(Workspace::class))->toBe(['Bakery' => 'choice', 'Garage' => 'limit']); // room for the one they choose
        activation()->switchOn($this->olga, $this->garage);
        ($this->limit)('workspaces', null);
        expect(states(Workspace::class))->toBe(['Bakery' => 'choice', 'Garage' => 'on']);
    });
});

describe('switching', function () {
    it('needs the ability, for each role', function () {
        [$site] = ($this->sites)(1);
        $people = ['member' => user('Mira'), 'admin' => user('Adi'), 'owner' => $this->olga];
        admit($people['member'], $this->bakery);
        admit($people['admin'], $this->bakery, Role::Admin);

        foreach (['switchOff', 'switchOn'] as $switch) {
            expect(fn () => activation()->{$switch}($people['member'], $site))->toThrow(AuthorizationException::class);
            foreach ([null, user("Stranger {$switch}"), tap(user("Root {$switch}"))->assignRole('super-admin')] as $nobody) {
                expect(fn () => activation()->{$switch}($nobody, $site))->toThrow(ModelNotFoundException::class);
            }
        }
        expect(states())->toBe(['S1' => 'on'])->and(($this->events)())->toBe([]);

        foreach (['admin', 'owner'] as $role) {
            activation()->switchOff($people[$role], $site);
            expect(states())->toBe(['S1' => 'choice']);
            activation()->switchOn($people[$role], $site);
            expect(states())->toBe(['S1' => 'on'])->and(($this->events)())->toBe(['S1 off, choice', 'S1 on']);
        }
    });

    it('doesn\'t say that a type exists to members it is not for', function () {
        $hidden = new class extends Site
        {
            protected $table = 'sites';
        };
        Saas::entity('hidden', $hidden::class, member: []);
        [$site] = ($this->sites)(1);
        admit($mira = user('Mira'), $this->bakery);

        expect(fn () => activation()->switchOff($mira, $hidden::query()->findOrFail($site->id)))->toThrow(ModelNotFoundException::class);
    });

    it('leaves what staff switched off to staff', function () {
        [$site] = ($this->sites)(1);
        admit($adi = user('Adi'), $this->bakery, Role::Admin);
        inactive($site, 'staff');
        inactive($this->bakery, 'staff');

        expect(fn () => activation()->switchOn($this->olga, $this->bakery))->toThrow(ValidationException::class, 'Our staff switched this off.');
        inactive($this->bakery, null);
        expect(fn () => activation()->switchOn($this->olga, $site))->toThrow(ValidationException::class, 'Our staff switched this off.')
            ->and(fn () => activation()->switchOn($adi, $site))->toThrow(ValidationException::class, 'This is not in use. Ask the owner.');

        // Off by the customer over off by staff would make it theirs to switch on.
        activation()->switchOff($this->olga, $site);
        activation()->switchOff($this->olga, $this->bakery);
        inactive($this->bakery, 'staff');
        activation()->switchOff($this->olga, $this->bakery);
        expect(states())->toBe(['S1' => 'staff'])->and(states(Workspace::class))->toBe(['Bakery' => 'staff']);
    });

    it('never has more in use than the limit, however they rotate', function () {
        $sites = ($this->sites)(5);
        ($this->limit)('sites', 2);
        mt_srand(7);

        foreach (range(1, 60) as $i) {
            $site = $sites[mt_rand(0, 4)];
            try {
                mt_rand(0, 1) ? activation()->switchOn($this->olga, $site) : activation()->switchOff($this->olga, $site);
            } catch (LimitReached) {
            }
            expect(Site::query()->active()->count())->toBeLessThanOrEqual(2)
                ->and(fn () => site('More', $this->bakery))->toThrow(LimitReached::class); // off makes no room for new ones
        }
    });

    it('goes by the limit of now, also before anything was reconciled', function () {
        [$one, $two, $three] = ($this->sites)(3);
        activation()->switchOff($this->olga, $three);
        override($this->olga, 'sites', 1); // two are still in use

        expect(fn () => activation()->switchOn($this->olga, $three))->toThrow(LimitReached::class, 'There is no room to switch this on. Sites in use: 2 of 1.');
        activation()->switchOff($this->olga, $two);
        expect(fn () => activation()->switchOn($this->olga, $three))->toThrow(LimitReached::class);
        activation()->switchOff($this->olga, $one);
        activation()->switchOn($this->olga, $three);
        expect(states())->toBe(['S1' => 'choice', 'S2' => 'choice', 'S3' => 'on']);
    });

    it('tells numbers to the owner only', function () {
        [, $two] = ($this->sites)(2);
        admit($adi = user('Adi'), $this->bakery, Role::Admin);
        ($this->limit)('sites', 1);

        expect(fn () => activation()->switchOn($adi, $two))->toThrow(LimitReached::class, 'There is no room to switch this on. Ask the owner.');
    });

    it('is refused in an inactive workspace, in the trash and for what is gone', function () {
        [$one, $two, $three] = ($this->sites)(3);
        inactive($one, 'choice');
        inactive($this->bakery, 'choice');
        expect(fn () => activation()->switchOn($this->olga, $one))->toThrow(AuthorizationException::class);
        activation()->switchOff($this->olga, $two); // off is less, so always
        inactive($this->bakery, null);

        $two->delete();
        $three->forceDelete();
        foreach ([$two, $three, new Site, orphan('Orphan')] as $site) {
            expect(fn () => activation()->switchOn($this->olga, $site))->toThrow(ModelNotFoundException::class);
        }
    });

    it('believes the database, not the model it is given', function () {
        [$site] = ($this->sites)(1);
        $mira = user('Mira');
        $hers = workspaces()->create($mira, 'Hers');
        $site->forceFill(['workspace_id' => $hers->id])->syncOriginal();
        $stolen = $this->bakery->fresh();
        $stolen->forceFill(['owner_id' => $mira->id])->syncOriginal();

        expect(fn () => activation()->switchOff($mira, $site))->toThrow(ModelNotFoundException::class)
            ->and(fn () => activation()->switchOff($mira, $stolen))->toThrow(ModelNotFoundException::class);
    });
});

it('can\'t be saved into use', function () {
    [$site] = ($this->sites)(1);
    inactive($site, 'staff');

    foreach (['save', 'saveQuietly'] as $save) {
        expect(fn () => $site->fresh()->forceFill(['inactive_reason' => null])->{$save}())->toThrow(LogicException::class, 'never saved');
    }
    expect(states())->toBe(['S1' => 'staff']);
});

describe('a place that comes free', function () {
    it('by deleting goes to the oldest that waits', function () {
        [$one, $two] = ($this->sites)(4);
        ($this->limit)('sites', 2);
        ($this->events)();

        $one->delete();
        expect(states())->toBe(['S1' => 'on', 'S2' => 'on', 'S3' => 'on', 'S4' => 'limit'])->and(($this->events)())->toBe(['S3 on']);
        $two->forceDelete();
        expect(states()['S4'])->toBe('on');
    });

    it('by moving away does too, and what waited itself is in use at an owner with room', function () {
        [$one, , $three] = ($this->sites)(3);
        ($this->limit)('sites', 1);
        $hers = workspaces()->create($mira = user('Mira'), 'Hers');
        override($mira, 'sites', 5);

        $three->refresh()->update(['workspace_id' => $hers->id]);
        expect(states())->toBe(['S1' => 'on', 'S2' => 'limit', 'S3' => 'on']);
        $one->update(['workspace_id' => $hers->id]);
        expect(states())->toBe(['S1' => 'on', 'S2' => 'on', 'S3' => 'on']);
    });

    it('is found where it really was, though the model is out of date', function (Closure $leave) {
        [$old] = ($this->sites)(1);
        $hers = workspaces()->create($mira = user('Mira'), 'Hers');
        override($mira, 'sites', 5);
        $old->fresh()->update(['workspace_id' => $hers->id]);
        inactive(site('Waiting', $hers), 'limit');
        override($mira, 'sites', 1);

        $leave($old, $this->bakery); // it still says "Bakery"
        expect(states()['Waiting'])->toBe('on');
    })->with([
        'deleted' => [fn (Site $site) => $site->delete()],
        'deleted for good' => [fn (Site $site) => $site->forceDelete()],
        'deleted quietly' => [fn (Site $site) => $site->deleteQuietly()],
        'deleted for good quietly' => [fn (Site $site) => $site->forceDeleteQuietly()],
        'moved quietly' => [fn (Site $site, Workspace $bakery) => $site->updateQuietly(['workspace_id' => workspaces()->create($bakery->owner, 'Garage')->id])],
        'moved' => [fn (Site $site, Workspace $bakery) => $site->update(['workspace_id' => workspaces()->create($bakery->owner, 'Garage')->id])],
    ]);

    it('is for what is restored or copied, unless someone switched that off', function () {
        [$one, $two, $three] = ($this->sites)(3);
        ($this->limit)('sites', 1);
        $two->refresh()->delete();
        ($this->limit)('sites', 5);
        expect(states()['S2'])->toBe('limit'); // left alone in the trash

        $two->restore();
        expect(states()['S2'])->toBe('on');

        inactive($two, 'limit');
        $two->refresh()->deleteQuietly();
        $two->restoreQuietly();
        expect(states()['S2'])->toBe('on');

        inactive($two, 'limit');
        tap($two->replicate()->fill(['name' => 'Copy of a waiting one']))->save();
        expect(states()['Copy of a waiting one'])->toBe('on');

        inactive($three, 'staff');
        tap($three->replicate()->fill(['name' => 'Copy']))->save();
        expect(states()['Copy'])->toBe('staff');
    });
});

it('follows a workspace to its new owner, and gives the old one room', function () {
    $adi = user('Adi');
    override($adi, 'sites', 5);
    $garage = workspaces()->create($this->olga, 'Garage');
    ($this->sites)(2);
    site('G1', $garage);
    inactive(site('G2', $garage), 'staff');
    $row = admit($adi, $this->bakery);
    override($this->olga, 'workspaces', 1);
    ($this->limit)('sites', 1);
    expect(states())->toBe(['S1' => 'on', 'S2' => 'limit', 'G1' => 'workspace', 'G2' => 'staff']);
    ($this->events)();

    workspaces()->transfer($this->olga, $this->bakery, $row);

    expect(states())->toBe(['S1' => 'on', 'S2' => 'on', 'G1' => 'on', 'G2' => 'staff'])
        ->and(states(Workspace::class))->toBe(['Bakery' => 'on', 'Garage' => 'on'])
        ->and(($this->events)())->toBe(['G1 on', 'Garage on', 'S2 on']);
});

describe('the event', function () {
    it('waits for the commit, and never comes when it is rolled back', function () {
        ($this->sites)(3);
        try {
            DB::transaction(function (): void {
                ($this->limit)('sites', 1);
                expect($this->heard)->toBe([]);
                throw new DomainException;
            });
        } catch (DomainException) {
        }
        expect(($this->events)())->toBe([])->and(array_unique(states()))->toBe(['S1' => 'on']);

        DB::transaction(fn () => ($this->limit)('sites', 1));
        expect(($this->events)())->toBe(['S2 off, limit', 'S3 off, limit']);
    });

    it('comes once for each, with the last state, when one transaction changes it more often', function () {
        [, $two] = ($this->sites)(2);
        DB::transaction(function () use ($two): void {
            ($this->limit)('sites', 1);
            activation()->switchOff($this->olga, $two);
        });
        expect(($this->events)())->toBe(['S2 off, choice']);

        DB::transaction(function () use ($two): void {
            ($this->limit)('sites', 2);
            activation()->switchOn($this->olga, $two);
            ($this->limit)('sites', 1);
        });
        expect(states()['S2'])->toBe('limit')->and(($this->events)())->toBe([]); // off before, and off after
    });

    it('comes once for each, however often it goes to and fro, also when part is rolled back', function () {
        [$one, $two] = ($this->sites)(2);
        $off = fn (Site $site) => activation()->switchOff($this->olga, $site);
        $on = fn (Site $site) => activation()->switchOn($this->olga, $site);

        DB::transaction(function () use ($one, $two, $off, $on): void {
            $off($one);
            $on($one);
            $off($one);
            $off($two);
            $on($two);
        });
        expect(($this->events)())->toBe(['S1 off, choice']);

        DB::transaction(function () use ($one, $two, $off, $on): void {
            $on($one);
            foreach ([fn () => $off($one), fn () => $off($two)] as $undone) {
                try {
                    DB::transaction(function () use ($undone): void {
                        $undone();
                        throw new DomainException;
                    });
                } catch (DomainException) {
                }
            }
        });
        expect(($this->events)())->toBe(['S1 on']);

        $off($one); // the next transaction is heard again
        $on($one);
        expect(($this->events)())->toBe(['S1 off, choice', 'S1 on']);
    });

    it('is heard for a change that a listener makes itself', function () {
        [$one, $two] = ($this->sites)(2);
        Event::listen(fn (ActivationChanged $event) => $event->reason === 'choice' && $event->model->is($one) ? activation()->switchOn($this->olga, $one) : null);
        activation()->switchOff($this->olga, $one);

        expect(($this->events)())->toBe(['S1 off, choice', 'S1 on']);
    });

    it('isn\'t sent when only the reason changes', function () {
        [, $two] = ($this->sites)(2);
        ($this->limit)('sites', 1);
        ($this->events)();

        activation()->switchOff($this->olga, $two);
        expect(states()['S2'])->toBe('choice')->and(($this->events)())->toBe([]);
    });

    it('reaches everyone else when a listener fails, and undoes nothing', function () {
        Exceptions::fake();
        ($this->sites)(4);
        $tried = 0;
        Event::listen(function (ActivationChanged $event) use (&$tried): void {
            $tried++;
            throw new DomainException('The host is down.');
        });

        ($this->limit)('sites', 1);

        expect(states())->toBe(['S1' => 'on', 'S2' => 'limit', 'S3' => 'limit', 'S4' => 'limit'])
            ->and($tried)->toBe(3)->and(($this->events)())->toHaveCount(3);
        Exceptions::assertReportedCount(3);
    });

    it('goes through a queue as the model of that moment', function () {
        [$one] = ($this->sites)(1);
        $event = unserialize(serialize(new ActivationChanged($one, false, 'limit')));

        expect($event->model->is($one))->toBeTrue()->and([$event->active, $event->reason])->toBe([false, 'limit']);
    });
});

it('takes the same few queries for 10 and for 1,000, and never holds them all', function () {
    $this->most = 0;
    $queries = function (int $count): int {
        DB::table('sites')->delete();
        DB::table('sites')->insert(array_map(fn (int $i): array => ['name' => "S{$i}", 'workspace_id' => $this->bakery->id], range(1, $count)));
        $alive = new WeakMap;
        Site::retrieved(function (Site $site) use ($alive): void {
            $alive[$site] = true;
            $this->most = max($this->most, count($alive));
        });
        DB::enableQueryLog();
        DB::flushQueryLog();
        ($this->limit)('sites', 0);
        $lowered = count(DB::getQueryLog());
        DB::disableQueryLog();
        expect($this->heard)->toHaveCount($count);
        $this->heard = [];

        return $lowered;
    };

    [$ten, $thousand] = [$queries(10), $queries(1000)];
    expect([$ten, $thousand])->toBe([17, 19]) // one more update and one more read, for the second 500
        ->and($this->most)->toBeLessThanOrEqual(501);
});

it('tries again safely only with a model made in the transaction', function () {
    $deadlock = fn (): Throwable => new PDOException('Deadlock found when trying to get lock; try restarting transaction');
    DB::rollBack(); // the test's own: only the outermost transaction tries again

    try {
        $olga = user('Olga');
        $bakery = workspaces()->create($olga, 'Bakery');
        $twice = function (Closure $write) use ($deadlock): int {
            $try = 0;
            DB::transaction(function () use ($write, $deadlock, &$try): void {
                $write();
                ++$try === 1 && throw $deadlock();
            }, 3);
            expect($try)->toBe(2);

            return Site::query()->count();
        };

        $outside = new Site(['name' => 'Outside', 'workspace_id' => $bakery->id]);
        expect($twice(fn () => $outside->save()))->toBe(0)->and($outside->exists)->toBeTrue(); // "saved", and it isn't

        expect($twice(fn () => (new Site(['name' => 'Inside', 'workspace_id' => $bakery->id]))->save()))->toBe(1);
    } finally {
        Site::query()->withTrashed()->forceDelete();
        Workspace::query()->delete();
        User::query()->delete();
        DB::beginTransaction();
    }
});
