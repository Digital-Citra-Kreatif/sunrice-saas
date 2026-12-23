<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Limits\ReconcileOwners;
use Workbench\App\Models\Site;

beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 3]]);
    $this->owners = array_map(function (string $name) {
        $workspace = workspaces()->create(user($name), "{$name}'s");
        array_map(fn (int $i) => site("{$name} {$i}", $workspace), [1, 2, 3]);

        return $workspace->owner;
    }, ['Ana', 'Ben', 'Cleo']);
    $this->actingAs(staff('Rina', 'saas.settings.access'));
    $this->save = fn (array $instead = []) => $this->put('/admin/settings/access', accessForm($instead));
    $this->impact = fn (array $instead = []) => $this->postJson('/admin/saas/access/impact', accessForm($instead));
});

function inUseNow(): array
{
    return Site::query()->whereNull('inactive_reason')->orderBy('id')->pluck('name')->all();
}

it('shows how many people go over, and saves only what was seen', function () {
    override($this->owners[0], 'sites', 3);
    override($this->owners[1], 'sites', 9, now()->subDay()); // over: it no longer counts
    $lower = ['limits' => ['sites' => ['value' => 1]]];
    ($this->impact)($lower)->assertExactJson(['sites' => 2]);
    ($this->save)($lower)->assertSessionHasErrors('confirmed');
    ($this->save)([...$lower, 'confirmed' => ['sites' => 1]])->assertSessionHasErrors('confirmed');
    expect((new AccessSettings)->freeLimits['sites'])->toBe(3)->and(inUseNow())->toHaveCount(9);

    ($this->save)([...$lower, 'confirmed' => ['sites' => 2]])->assertSessionHasNoErrors();
    expect(inUseNow())->toBe(['Ana 1', 'Ana 2', 'Ana 3', 'Ben 1', 'Cleo 1']);
    $line = Activity::query()->latest('id')->first();
    expect([$line->user_name, $line->subject_label, $line->properties['values'], $line->note()])->toEqual(['Rina', 'Access settings', ['free sites' => ['from' => '3', 'to' => '1']], 'New prices']);

    ($this->save)()->assertSessionHasNoErrors();
    expect(inUseNow())->toHaveCount(9);
});

it('counts people, not things, and only those with more than the limit', function () {
    workspaces()->create($this->owners[0], 'Second');
    ($this->impact)(['limits' => ['workspaces' => ['value' => 1], 'sites' => ['value' => 2]]])->assertExactJson(['workspaces' => 1, 'sites' => 3]);
    ($this->impact)(['limits' => ['sites' => ['value' => 3]]])->assertExactJson([]);
    inactive(Site::query()->firstWhere('name', 'Ana 1'), 'choice');
    Site::query()->firstWhere('name', 'Ben 1')->delete();
    ($this->impact)(['limits' => ['sites' => ['value' => 2]]])->assertExactJson(['sites' => 1]);
});

it('also counts who was over their limit already, because saving applies it', function () {
    [$ana, $ben, $cleo] = $this->owners;
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    override($ana, 'sites', 3, now()->subMinute());
    override($ben, 'sites', 2);
    override($cleo, 'sites', null);

    // Ana has 3 and may have 2, Ben has 3 and may have 2 whatever everyone may have, Cleo has no limit.
    foreach ([['sites' => ['value' => 2]], ['workspaces' => ['value' => 4], 'sites' => ['value' => 1]]] as $limits) {
        ($this->impact)(['limits' => $limits])->assertExactJson(['sites' => 2]);
        ($this->save)(['limits' => $limits])->assertSessionHasErrors('confirmed');
    }
    ($this->impact)(['limits' => ['sites' => ['to' => 'unlimited']]])->assertExactJson(['sites' => 1]);
    ($this->impact)(['limits' => ['sites' => ['value' => 1]], 'open' => ['sites' => false]])->assertExactJson([]);

    ($this->save)(['limits' => ['sites' => ['value' => 2]], 'confirmed' => ['sites' => 2]])->assertSessionHasNoErrors();
    expect(inUseNow())->toBe(['Ana 1', 'Ana 2', 'Ben 1', 'Ben 2', 'Cleo 1', 'Cleo 2', 'Cleo 3']);
});

it('leaves limits alone when only something else is saved, also when they were never saved before', function () {
    settings(['freeLimits' => []]); // 1 of each, by default
    Queue::fake();
    $same = ['limits' => ['workspaces' => ['value' => 1], 'sites' => ['value' => 1]]];
    ($this->save)([...$same, 'open' => ['sites' => false]])->assertSessionHasNoErrors();
    Queue::assertNothingPushed();
    ($this->save)(['limits' => ['workspaces' => ['value' => 1], 'sites' => ['value' => 9]], 'open' => ['sites' => false]])->assertSessionHasNoErrors();
    Queue::assertPushed(ReconcileOwners::class, 1);
});

it('counts who loses a feature, also those who were given it', function () {
    settings(['freeFeatures' => ['custom_domain']]);
    override($this->owners[0], 'custom_domain', 1);
    override($this->owners[1], 'custom_domain', 0);
    ($this->impact)(['features' => ['custom_domain' => 'own']])->assertExactJson(['custom_domain' => 1]);
    ($this->impact)(['features' => ['custom_domain' => 'off']])->assertExactJson(['custom_domain' => 2]);
    ($this->save)(['features' => ['custom_domain' => 'off']])->assertSessionHasErrors('confirmed');

    ($this->save)(['features' => ['custom_domain' => 'off'], 'confirmed' => ['custom_domain' => 2]])->assertSessionHasNoErrors();
    expect(Saas::for($this->owners[0])->allows('custom_domain'))->toBeFalse(); // before what they were given
    ($this->impact)(['features' => ['custom_domain' => 'everyone']])->assertExactJson([]);
});

it('closes a type without taking anything out of use', function () {
    Queue::fake();
    ($this->impact)(['open' => ['sites' => false]])->assertExactJson([]);
    ($this->save)(['open' => ['sites' => false]])->assertSessionHasNoErrors();
    Queue::assertNothingPushed();
    foreach ($this->owners as $owner) {
        Reconcile::owner($owner->id);
    }
    expect(inUseNow())->toHaveCount(9)
        ->and(Saas::for($this->owners[0])->remaining('sites'))->toBe(0)
        ->and(Saas::for($this->owners[0])->limit('sites'))->toBe(3);
});

it('never takes a missing answer for unlimited, open or on', function (array $instead, string $error) {
    ($this->save)($instead)->assertSessionHasErrors($error);
    expect((new AccessSettings)->freeLimits)->toBe(['workspaces' => 3, 'sites' => 3]);
})->with([
    [['limits' => ['sites' => ['value' => null]]], 'limits.sites.value'], [['limits' => ['sites' => ['value' => '']]], 'limits.sites.value'],
    [['limits' => ['sites' => ['value' => -1]]], 'limits.sites.value'], [['limits' => ['sites' => ['value' => '4']]], 'limits.sites.value'],
    [['limits' => ['sites' => null]], 'limits.sites.to'], [['limits' => ['workspaces' => ['to' => null]]], 'limits.workspaces.to'],
    [['open' => ['sites' => null]], 'open.sites'], [['features' => ['custom_domain' => null]], 'features.custom_domain'], [['features' => ['custom_domain' => 'free']], 'features.custom_domain'],
    [['version' => null], 'version'], [['version' => 'old'], 'version'], [[], 'reason'],
]);

it('saves nothing over a change the person has not seen', function () {
    $old = accessForm(['limits' => ['sites' => ['value' => 9]]]);
    settings(['disabledFeatures' => ['custom_domain']]);
    $this->put('/admin/settings/access', $old)->assertSessionHasErrors('version');
    expect((new AccessSettings)->disabledFeatures)->toBe(['custom_domain']);
});

it('lets one save at a time, and refuses a request that still has the settings from before', function () {
    $lock = Cache::lock('saas.access', 60);
    $lock->get();
    ($this->save)(['open' => ['sites' => false]])->assertSessionHasErrors('version');
    $lock->release();

    ($this->save)(['open' => ['sites' => false]])->assertSessionHasNoErrors();
    settings(['closedEntities' => []]); // what a request that began before still sees
    ($this->save)(['limits' => ['sites' => ['value' => 9]]])->assertSessionHasErrors('version');
    $this->travel(61)->seconds();
    ($this->save)(['limits' => ['sites' => ['value' => 9]]])->assertSessionHasNoErrors();
});

it('keeps what the app does not declare now, and adds nothing it was sent', function () {
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 3, 'shops' => 7], 'freeFeatures' => ['old'], 'closedEntities' => ['shops'], 'disabledFeatures' => ['older']]);
    ($this->save)(['limits' => ['sites' => ['to' => 'unlimited'], 'castles' => ['to' => 'unlimited']], 'open' => ['castles' => false], 'features' => ['magic' => 'everyone']])->assertSessionHasNoErrors();
    expect((new AccessSettings)->toArray())->toBe(['freeLimits' => ['workspaces' => 3, 'sites' => null, 'shops' => 7], 'freeFeatures' => ['old'], 'closedEntities' => ['shops'], 'disabledFeatures' => ['older'], 'createWorkspaces' => true, 'invite' => true, 'transfer' => true]);
});

it('lets customers make workspaces, or not, and keeps the line', function () {
    $this->get('/admin/settings/access')->assertInertia(fn (Page $page) => $page->where('customers', ['create' => true, 'invite' => true, 'transfer' => true]));
    ($this->save)(['customers' => ['create' => false]])->assertSessionHasNoErrors();
    expect((new AccessSettings)->createWorkspaces)->toBeFalse()
        ->and(Activity::query()->latest('id')->first()->properties['values'])->toEqual(['customers create' => ['from' => 'on', 'to' => 'off']]);
    foreach (['no', 1, null] as $wrong) {
        ($this->save)(['customers' => ['create' => $wrong]])->assertSessionHasErrors('customers.create');
    }
});

describe('the job for everyone', function () {
    beforeEach(function () {
        settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    });

    it('goes on where it was in small steps, and can run again and twice at once', function () {
        foreach (range(1, 60) as $i) {
            $workspace = workspaces()->create(user("More {$i}"), "More {$i}");
            DB::table('sites')->insert([['name' => "a{$i}", 'workspace_id' => $workspace->id], ['name' => "b{$i}", 'workspace_id' => $workspace->id]]);
        }
        Queue::fake();
        (new ReconcileOwners)->handle();
        expect(inUseNow())->toHaveCount(50 + 13 * 2); // 50 owners are done, 13 wait
        Queue::assertPushed(ReconcileOwners::class, 1);

        $next = Queue::pushed(ReconcileOwners::class)->first();
        $next = unserialize(serialize($next));
        foreach ([$next, $next, new ReconcileOwners] as $job) { // twice, and from the beginning
            $job->handle();
            expect(inUseNow())->toHaveCount(63);
        }
    });

    it('holds up nobody for one it fails for', function () {
        Queue::fake();
        $broken = $this->owners[0]->id;
        DB::listen(function ($query) use (&$broken) {
            if ($broken !== null && str_contains($query->sql, 'saas_overrides') && in_array($broken, $query->bindings, true)) {
                throw new RuntimeException('A bad day.');
            }
        });
        (new ReconcileOwners)->handle();
        expect(inUseNow())->toBe(['Ana 1', 'Ana 2', 'Ana 3', 'Ben 1', 'Cleo 1']);

        $broken = null;
        Queue::pushed(ReconcileOwners::class)->sole()->handle();
        expect(inUseNow())->toBe(['Ana 1', 'Ben 1', 'Cleo 1']);
    });

    it('does nothing once the app is single tenant', function () {
        $job = new ReconcileOwners;
        $this->deploy(multiTenant: false);
        $job->handle();
        expect(inUseNow())->toHaveCount(9);
    });
});
