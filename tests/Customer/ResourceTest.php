<?php

declare(strict_types=1);

use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Role;
use Workbench\App\Customer\SiteResource;
use Workbench\App\Models\Note;
use Workbench\App\Models\Site;

beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => null, 'sites' => null]]);
    [$this->olga, $this->adi, $this->mia, $this->ben] = [user('Olga'), user('Adi'), user('Mia'), user('Ben')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->garage = workspaces()->create($this->ben, 'Garage');
    $this->adiRow = admit($this->adi, $this->bakery, Role::Admin);
    $this->miaRow = admit($this->mia, $this->bakery);
    [$this->one, $this->theirs] = DB::transaction(fn () => [site('One', $this->bakery), site('Theirs', $this->garage)]);
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
    $this->fields = fn (string $url): array => array_column($this->get($url)->viewData('page')['props']['sections'][0]['fields'], 'name');
});

describe('a new one', function () {
    it('goes to the only workspace they may add to, without asking', function () {
        ($this->as)($this->adi);
        expect(($this->fields)('/app/sites/create'))->toBe(['name']);
        $this->post('/app/sites', ['name' => 'Two', 'workspace_id' => $this->garage->id])->assertSessionHasNoErrors();
        expect(Site::query()->where('name', 'Two')->sole()->workspace_id)->toBe($this->bakery->id);
    });

    it('asks which when there are more, and offers and takes only those they may add to', function () {
        $garden = workspaces()->create($this->adi, 'Garden');
        $shed = workspaces()->create($this->adi, 'Shed');
        admit($this->adi, $this->garage); // As a member, who may not add there.
        inactive($shed, 'choice');
        ($this->as)($this->adi)->get('/app/sites/create')->assertInertia(fn (Page $page) => $page->where('sections.0.fields.0.name', 'workspace_id')
            ->where('sections.0.fields.0.options', fn ($options) => array_column($options->all(), 'label') === ['Bakery', 'Garden']));

        $this->post('/app/sites', ['name' => 'Two'])->assertSessionHasErrors('workspace_id');
        foreach ([$this->garage->id, $shed->id, 999] as $id) {
            $this->post('/app/sites', ['name' => 'Two', 'workspace_id' => $id])->assertSessionHasErrors('workspace_id');
        }
        $this->post('/app/sites', ['name' => 'Two', 'workspace_id' => $garden->id])->assertSessionHasNoErrors();
        expect(Site::query()->where('name', 'Two')->sole()->workspace_id)->toBe($garden->id);
    });

    it('is refused over the limit: numbers for the owner, and who to ask for others', function () {
        settings(['freeLimits' => ['sites' => 1]]);
        ($this->as)($this->olga)->post('/app/sites', ['name' => 'Two'])->assertSessionHasErrors(['workspace_id' => 'There is no room for more. Sites: 1 of 1.']);
        ($this->as)($this->adi)->post('/app/sites', ['name' => 'Two'])->assertSessionHasErrors(['workspace_id' => 'This workspace cannot take more sites. Ask its owner.']);
        expect($this->bakery->owner->id)->toBe($this->olga->id)->and(Site::query()->count())->toBe(2);
    });
});

describe('whatever a form or a handler of the app writes', function () {
    beforeEach(function () {
        // As a careless hook of an app: it runs after the form was checked.
        $this->write = function (Closure $write) {
            app('events')->listen('eloquent.saving: '.Site::class, fn (Site $site) => $write($site));
        };
    });

    it('never lands in a workspace where they may not add one', function (Closure $to, int $status) {
        ($this->write)(fn (Site $site) => $site->forceFill(['workspace_id' => $to($this)]));
        admit($this->adi, $this->garage);
        ($this->as)($this->adi)->post('/app/sites', ['name' => 'Two'])->assertStatus($status);
        expect(Site::query()->where('name', 'Two')->exists())->toBeFalse();
    })->with([
        'someone else\'s' => [fn ($test) => workspaces()->create($test->ben, 'Cellar')->id, 404],
        'one that is not there' => [fn () => 999, 404],
        'where they are a member' => [fn ($test) => $test->garage->id, 403],
    ]);

    it('never leaves for a workspace that is not theirs, nor by someone who may not move it', function () {
        ($this->write)(fn (Site $site) => $site->forceFill(['workspace_id' => $this->garage->id]));
        foreach ([$this->mia, $this->adi, $this->olga] as $person) {
            ($this->as)($person)->put("/app/sites/{$this->one->id}", ['name' => 'Moved'])->assertStatus($person->is($this->olga) ? 404 : 403);
        }
        expect($this->one->refresh())->name->toBe('One')->workspace_id->toBe($this->bakery->id);
    });

    it('never starts in the trash of someone else', function () {
        ($this->write)(fn (Site $site) => $site->forceFill(['workspace_id' => $this->garage->id, 'deleted_at' => now()]));
        ($this->as)($this->adi)->post('/app/sites', ['name' => 'Two'])->assertNotFound();
        expect(Site::withTrashed()->where('name', 'Two')->exists())->toBeFalse();
    });

    it('is not written when their role ends right after the first look at it', function (bool $trashed) {
        $ends = null;
        Site::saving(function (Site $site) use (&$ends, $trashed): void {
            $site->deleted_at = $trashed ? now() : null;
            $ends = true; // From here on only Places looks.
        });
        DB::listen(function (QueryExecuted $query) use (&$ends): void {
            if ($ends === true && preg_match('/^select .*saas_members/', $query->sql) === 1) {
                $ends = false;
                DB::table('saas_members')->where('id', $this->adiRow)->delete();
            }
        });

        ($this->as)($this->adi)->post('/app/sites', ['name' => 'Late'])->assertNotFound();
        expect($ends)->toBeFalse()->and(Site::withTrashed()->where('name', 'Late')->exists())->toBeFalse();
    })->with(['in use' => false, 'in the trash' => true]);

    it('may be written outside the request, by the app itself', function () {
        ($this->as)($this->mia)->get('/app/sites')->assertOk();
        expect(DB::transaction(fn () => site('By the app', $this->garage))->exists)->toBeTrue();
    });
});

it('checks a name among what they may see, and tells nothing of what others have', function () {
    ($this->as)($this->olga)->post('/app/sites', ['name' => 'One'])->assertSessionHasErrors(['name' => 'You already have one with this name.']);
    $this->post('/app/sites', ['name' => 'Theirs'])->assertSessionHasNoErrors();
    $this->put("/app/sites/{$this->one->id}", ['name' => 'One'])->assertSessionHasNoErrors();
});

describe('the trash', function () {
    beforeEach(fn () => $this->one->delete());

    it('gives back to who may add, and lets the owner alone delete for good', function () {
        $url = "/app/sites/{$this->one->id}";
        ($this->as)($this->mia)->post("{$url}/restore")->assertNotFound(); // Who may not delete, doesn't hear what is in the trash.
        ($this->as)($this->adi)->delete("{$url}/force")->assertSessionHas('error', 'Only the owner of the workspace can delete this for good.');
        $this->post('/app/sites/bulk', ['action' => 'force-delete', 'ids' => [$this->one->id]])->assertSessionHas('error');
        expect($this->one->fresh())->not->toBeNull();

        $this->post("{$url}/restore")->assertSessionHasNoErrors();
        expect($this->one->refresh()->trashed())->toBeFalse();
        $this->one->delete();
        ($this->as)($this->olga)->delete("{$url}/force")->assertSessionHas('success');
        expect($this->one->fresh())->toBeNull();
    });

    it('gives nothing back in a workspace that is not in use, or without room', function () {
        inactive($this->bakery, 'choice');
        ($this->as)($this->olga)->post("/app/sites/{$this->one->id}/restore")->assertSessionHas('error');
        inactive($this->bakery, null);
        settings(['freeLimits' => ['sites' => 0]]);
        $this->post("/app/sites/{$this->one->id}/restore")->assertSessionHasErrors('workspace_id');
        expect($this->one->refresh()->trashed())->toBeTrue();
    });
});

describe('what is not in use', function () {
    it('is seen, exported and deleted, and not edited', function (Closure $off) {
        $off($this);
        ($this->as)($this->olga)->get('/app/sites')->assertInertia(fn (Page $page) => $page->where('rows.data.0.can', ['update' => false, 'delete' => true]));
        $this->get("/app/sites/{$this->one->id}/edit")->assertForbidden();
        $this->put("/app/sites/{$this->one->id}", ['name' => 'Two'])->assertForbidden();
        expect($this->get('/app/sites/export')->streamedContent())->toContain('One');
        $this->delete("/app/sites/{$this->one->id}")->assertSessionHas('success');
    })->with([
        'by itself' => fn ($test) => inactive($test->one, 'limit'),
        'with its workspace' => fn ($test) => inactive($test->bakery, 'choice') ?? inactive($test->one, 'workspace'),
    ]);

    it('is switched off and on by who may add and delete', function () {
        $url = "/app/sites/{$this->one->id}/actions";
        ($this->as)($this->mia)->post("{$url}/switch-off")->assertForbidden();
        ($this->as)($this->adi)->post("{$url}/switch-off")->assertSessionHas('success', 'Switched off.');
        expect($this->one->refresh()->isActive())->toBeFalse();
        ($this->as)($this->mia)->get('/app/sites')->assertInertia(fn (Page $page) => $page->where('rows.data.0.cells.in_use', 'Not in use. Ask the owner.')->where('rows.data.0.actions', []));
        ($this->as)($this->olga)->get('/app/sites')->assertInertia(fn (Page $page) => $page->where('rows.data.0.cells.in_use', 'Not in use: switched off'));
        ($this->as)($this->adi)->post("{$url}/switch-on")->assertSessionHas('success', 'Switched on.');
        expect($this->one->refresh()->isActive())->toBeTrue();

        inactive($this->one, 'staff');
        ($this->as)($this->olga)->post("{$url}/switch-on")->assertForbidden();
        expect($this->one->refresh()->isActive())->toBeFalse();
    });

    it('says there is no room to switch it on', function () {
        DB::transaction(fn () => site('Two', $this->bakery));
        inactive($this->one, 'choice');
        settings(['freeLimits' => ['sites' => 1]]);
        ($this->as)($this->olga)->post("/app/sites/{$this->one->id}/actions/switch-on")->assertSessionHasErrors(['active' => 'There is no room to switch this on. Sites in use: 1 of 1.']);
    });
});

it('counts the role in the workspace of the record, not the best one they have', function () {
    admit($this->adi, $this->garage); // An admin of the bakery, and here a member.
    $url = "/app/sites/{$this->theirs->id}";
    ($this->as)($this->adi)->put($url, ['name' => 'Edited'])->assertSessionHasNoErrors();
    $this->delete($url)->assertForbidden();
    $this->post("{$url}/actions/switch-off")->assertForbidden();
    $this->post('/app/sites/bulk', ['action' => 'delete', 'ids' => [$this->one->id, $this->theirs->id]])->assertForbidden();
    expect(Site::query()->count())->toBe(2)
        ->and($this->get('/app/sites')->assertOk()->viewData('page')['props']['rows']['total'])->toBe(2)
        ->and($this->get('/app/sites/export')->streamedContent())->toContain('One')->not->toContain('Edited');

    // The trash is for who may delete, so of the garage it is as if there were none.
    $this->one->delete();
    $this->theirs->refresh()->delete();
    $trash = $this->get('/app/sites?status=trashed')->viewData('page')['props']['rows'];
    expect([$trash['total'], $trash['data'][0]['id']])->toBe([1, $this->one->id])
        ->and($this->get('/app/sites/export?status=trashed')->streamedContent())->not->toContain('Edited');
    $this->post("{$url}/restore")->assertNotFound();
    $this->delete("{$url}/force")->assertNotFound();
    expect($this->theirs->refresh()->trashed())->toBeTrue();
});

describe('an open session', function () {
    it('ends with the next request when they are removed', function () {
        ($this->as)($this->adi)->get("/app/sites/{$this->one->id}/edit")->assertOk();
        workspaces()->remove($this->olga, $this->bakery, $this->adiRow);
        $this->get("/app/sites/{$this->one->id}/edit")->assertForbidden(); // Without any workspace: before one is looked up.
        $this->put("/app/sites/{$this->one->id}", ['name' => 'Mine'])->assertForbidden();
        $this->get("/app/workspaces/{$this->bakery->id}")->assertNotFound();
        workspaces()->create($this->adi, 'Garden');
        $this->get("/app/sites/{$this->one->id}/edit")->assertNotFound();
        $this->put("/app/sites/{$this->one->id}", ['name' => 'Mine'])->assertNotFound();
        expect($this->one->refresh()->name)->toBe('One');
    });

    it('has the lower role with the next request', function () {
        ($this->as)($this->adi)->get('/app/sites/create')->assertOk();
        workspaces()->changeRole($this->olga, $this->bakery, $this->adiRow, Role::Member);
        $this->post('/app/sites', ['name' => 'Two'])->assertForbidden();
        $this->delete("/app/sites/{$this->one->id}")->assertForbidden();
        $this->get('/app/sites/export')->assertForbidden();
        $this->put("/app/sites/{$this->one->id}", ['name' => 'Two'])->assertSessionHasNoErrors();
    });

    it('is over when the address is no longer verified, or the account is locked', function () {
        ($this->as)($this->olga)->get('/app/sites')->assertOk();
        $this->olga->forceFill(['email_verified_at' => null])->save();
        ($this->as)($this->olga)->put("/app/sites/{$this->one->id}", ['name' => 'Two'])->assertRedirect('/account/verify');
        ($this->as)($this->adi);
        app(AccountGuard::class)->lock($this->adi);
        $this->put("/app/sites/{$this->one->id}", ['name' => 'Two'])->assertRedirect();
        expect($this->one->refresh()->name)->toBe('One');
    });
});

it('asks who they are for each record it writes, also within one request', function () {
    [$two, $three] = DB::transaction(fn () => [site('Two', $this->bakery), site('Three', $this->bakery)]);
    collect([$two, $three])->each->delete();
    // Another request gives the workspace away between the first record and the second.
    app('events')->listen('eloquent.forceDeleted: '.Site::class, fn () => DB::table('saas_workspaces')->where('id', $this->bakery->id)->update(['owner_id' => $this->ben->id]));

    ($this->as)($this->olga)->post('/app/sites/bulk', ['action' => 'force-delete', 'ids' => [$two->id, $three->id]])->assertSessionHas('error');
    expect(Site::withTrashed()->whereKey($three->id)->exists())->toBeTrue();
});

it('gives a resource that is no entity to nobody else, and in its relations only what they may see', function () {
    $mine = Note::query()->create(['user_id' => $this->mia->id, 'title' => 'Mine', 'site_id' => $this->one->id]);
    $other = Note::query()->create(['user_id' => $this->adi->id, 'title' => 'Not hers', 'site_id' => $this->one->id]);
    ($this->as)($this->mia)->get('/app/notes')->assertInertia(fn (Page $page) => $page->where('rows.total', 1));
    foreach ([$other->id, 999] as $id) {
        $this->get("/app/notes/{$id}/edit")->assertNotFound();
        $this->put("/app/notes/{$id}", ['title' => 'Hers'])->assertNotFound();
        $this->delete("/app/notes/{$id}")->assertNotFound();
        $this->post('/app/notes/bulk', ['action' => 'delete', 'ids' => [$id]])->assertSessionHas('error', 'Nothing was changed.');
    }
    expect(array_column($this->getJson('/app/notes/options/site')->json('options'), 'label'))->toBe(['One']);
    $this->put("/app/notes/{$mine->id}", ['title' => 'Mine', 'site' => $this->theirs->id])->assertSessionHasErrors('site');
    $this->put("/app/notes/{$mine->id}", ['title' => 'Mine', 'site' => $this->one->id])->assertSessionHasNoErrors();
    expect($mine->refresh()->site_id)->toBe($this->one->id)->and(Note::query()->count())->toBe(2);
});

describe('what belongs to an entity', function () {
    beforeEach(function () {
        $this->note = Note::query()->create(['user_id' => $this->mia->id, 'title' => 'About one', 'site_id' => $this->one->id]);
        $this->total = fn (): int => ($this->as)($this->mia)->get('/app/notes')->viewData('page')['props']['rows']['total'];
    });

    it('goes with the right to see it', function () {
        expect(($this->total)())->toBe(1);
        $garden = workspaces()->create($this->mia, 'Garden');
        DB::transaction(fn () => site('Hers', $garden));
        workspaces()->remove($this->olga, $this->bakery, $this->miaRow);
        expect(($this->total)())->toBe(0);
        $this->get("/app/notes/{$this->note->id}/edit")->assertNotFound();
        $this->put("/app/notes/{$this->note->id}", ['title' => 'Still mine', 'site' => $this->one->id])->assertNotFound();
    });

    it('is seen and not changed while that is not in use', function (Closure $off) {
        $two = DB::transaction(fn () => site('Two', $this->bakery));
        $off($this);
        expect(($this->total)())->toBe(1);
        $this->put("/app/notes/{$this->note->id}", ['title' => 'Changed', 'site' => $two->id])->assertForbidden();
        $this->delete("/app/notes/{$this->note->id}")->assertForbidden();
        $this->post('/app/notes', ['title' => 'New', 'site' => $this->one->id]);
        expect(Note::query()->pluck('title')->all())->toBe(['About one']);
    })->with([
        'by itself' => fn ($test) => inactive($test->one, 'limit'),
        'with its workspace' => fn ($test) => inactive($test->bakery, 'choice'),
    ]);

    it('asks the role in the workspace of that one', function () {
        Saas::swap(new Sunrice\Saas\Saas);
        Saas::entity('sites', Site::class, 'Sites', member: ['view']);
        expect(($this->total)())->toBe(1);
        $this->put("/app/notes/{$this->note->id}", ['title' => 'Changed', 'site' => $this->one->id])->assertForbidden();
        $this->get('/app/notes/create')->assertForbidden();
    });
});

it('asks for the workspaces once for a whole list', function () {
    DB::transaction(fn () => array_map(fn (int $i) => site("Site {$i}", $this->bakery), range(1, 20)));
    ($this->as)($this->adi);
    $count = function (): int {
        app()->forgetScopedInstances(); // a request of its own
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->get('/app/sites')->assertOk();

        return count(array_filter(DB::getQueryLog(), fn (array $query): bool => str_contains($query['query'], 'saas_workspaces')));
    };
    $before = $count();
    DB::transaction(fn () => array_map(fn (int $i) => site("More {$i}", $this->bakery), range(1, 5)));
    expect($count())->toBe($before)->toBeLessThan(12)
        ->and(SiteResource::writeAttempts())->toBe(3);
});
