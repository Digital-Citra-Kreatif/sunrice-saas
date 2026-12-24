<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;

beforeEach(function () {
    [$this->olga, $this->adi, $this->mia] = [user('Olga'), user('Adi'), user('Mia')];
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
});

describe('who gets in', function () {
    it('sends a guest to sign in, and back to the page they asked for', function () {
        $this->get('/app/workspaces')->assertRedirect('/account/login');
        $this->post('/account/login', ['email' => 'olga@example.com', 'password' => 'secret-pass'])->assertRedirect('/app/workspaces');
        $this->get('/app/workspaces')->assertOk();
    });

    it('is where someone lands who just signs in', function () {
        $this->post('/account/login', ['email' => 'olga@example.com', 'password' => 'secret-pass'])->assertRedirect('/account');
        $this->get('/account')->assertRedirect('/app');
        ($this->as)(user('New', ['email_verified_at' => null]))->get('/account')->assertOk(); // The panel would send them back.
        $this->deploy(multiTenant: false);
        ($this->as)($this->olga)->get('/account')->assertOk();
    });

    it('sends someone whose address is not verified to verify it, whatever Sunrice Account asks', function () {
        $new = user('New', ['email_verified_at' => null]);
        ($this->as)($new)->get('/app')->assertRedirect('/account/verify');
        $this->followingRedirects()->get('/app')->assertOk()->assertSee('new@example.com');
        $this->postJson('/app/workspaces', ['name' => 'Bakery'])->assertForbidden();
        expect(Workspace::query()->count())->toBe(0);
    });

    it('signs out someone who is locked, on their next click', function () {
        workspaces()->create($this->olga, 'Bakery');
        ($this->as)($this->olga)->get('/app')->assertOk();
        app(AccountGuard::class)->lock($this->olga);
        $this->get('/app')->assertRedirect();
        $this->assertGuest('account');
    });

    it('does not know staff, nor what they may do', function () {
        workspaces()->create($this->olga, 'Bakery');
        $sari = staff('Sari', 'saas.workspaces.view', 'saas.customers.view');
        $this->actingAs($sari)->get('/app')->assertRedirect('/account/login'); // Signed in to the staff panel only.
        ($this->as)($sari)->get('/app/workspaces')->assertInertia(fn (Page $page) => $page->where('workspaces.total', 0));
    });
});

describe('the first page', function () {
    it('asks who is new to make a workspace, and then to add something', function () {
        ($this->as)($this->olga)->get('/app')->assertInertia(fn (Page $page) => $page->component('Saas/Home')->where('workspaces', [])->where('things', [])->where('creating.may', true));

        $this->post('/app/workspaces', ['name' => ' Bakery '])->assertRedirect('/app/workspaces/'.Workspace::query()->sole()->id);
        expect(Workspace::query()->sole())->name->toBe('Bakery')->owner_id->toBe($this->olga->id);
        $this->get('/app')->assertInertia(fn (Page $page) => $page->has('workspaces', 1)->where('things.0.total', 0)->where('things.0.create', url('/app/sites/create')));
    });

    it('says why somebody cannot make one', function () {
        settings(['freeLimits' => ['workspaces' => 0]]);
        ($this->as)($this->olga)->get('/app')->assertInertia(fn (Page $page) => $page->where('creating', ['may' => false, 'why' => 'Your account has no room for a workspace of your own.']));

        override($this->olga, 'workspaces', 1);
        workspaces()->create($this->olga, 'Bakery');
        $this->get('/app/workspaces')->assertInertia(fn (Page $page) => $page->where('creating.why', 'You have 1 of 1 workspaces, so there is no room for another one.'));
        $this->post('/app/workspaces', ['name' => 'Second'])->assertSessionHasErrors(['name' => 'There is no room for more. Workspaces: 1 of 1.']);
    });

    it('offers a member nothing they may not do', function () {
        $bakery = workspaces()->create($this->olga, 'Bakery');
        admit($this->mia, $bakery);
        ($this->as)($this->mia)->get('/app')->assertInertia(fn (Page $page) => $page->where('workspaces.0.role', 'member')->where('things.0.create', null)->where('waiting', false)->where('things.0.list', url('/app/sites')));
    });
});

it('refuses new workspaces when staff closed that, on the server too, and keeps those that are there', function () {
    workspaces()->create($this->olga, 'Bakery');
    settings(['createWorkspaces' => false, 'freeLimits' => ['workspaces' => null]]);

    ($this->as)($this->olga)->get('/app/workspaces')->assertInertia(fn (Page $page) => $page->where('workspaces.total', 1)->where('creating', ['may' => false, 'why' => 'New workspaces cannot be made at the moment.']));
    $this->post('/app/workspaces', ['name' => 'Second'])->assertNotFound();
    expect(Workspace::query()->count())->toBe(1);
});

describe('a workspace', function () {
    beforeEach(function () {
        settings(['freeLimits' => ['workspaces' => 2, 'sites' => 5]]);
        $this->bakery = workspaces()->create($this->olga, 'Bakery');
        admit($this->adi, $this->bakery, Role::Admin);
        admit($this->mia, $this->bakery);
        $this->url = "/app/workspaces/{$this->bakery->id}";
    });

    it('shows members names and roles, and addresses to who may invite', function () {
        workspaces()->invite($this->olga, $this->bakery, 'later@example.com');
        ($this->as)($this->mia)->get($this->url)->assertOk()->assertDontSee(['olga@example.com', 'adi@example.com', 'later@example.com'])
            ->assertInertia(fn (Page $page) => $page->where('owner.name', 'Olga')->where('people.total', 2)->where('people.rows.0.email', null)->where('people.rows.1.remove', false)->where('invitations', null)->where('may', fn ($may) => $may->filter()->keys()->all() === ['leave']));
        ($this->as)($this->adi)->get($this->url)
            ->assertInertia(fn (Page $page) => $page->where('owner.email', 'olga@example.com')->where('invitations.rows.0.email', 'later@example.com')->where('may', fn ($may) => $may->filter()->keys()->all() === ['rename', 'invite', 'leave']));
    });

    it('never shows the address of someone without a name to who may not see it', function () {
        $this->adi->forceFill(['name' => ' '])->save();
        ($this->as)($this->mia)->get($this->url)->assertDontSee('adi@example.com')->assertInertia(fn (Page $page) => $page->where('people.rows.0.name', 'Someone without a name'));
    });

    it('is renamed by the owner and admins, and keeps its address', function () {
        $slug = $this->bakery->slug;
        ($this->as)($this->adi)->put($this->url, ['name' => 'Bread'])->assertSessionHasNoErrors();
        expect($this->bakery->refresh())->name->toBe('Bread')->slug->toBe($slug);
        $this->put($this->url, ['name' => ' '])->assertSessionHasErrors('name');
        ($this->as)($this->mia)->put($this->url, ['name' => 'Mine'])->assertForbidden();
        expect($this->bakery->refresh()->name)->toBe('Bread');
    });

    it('has a name without a web address or hidden characters', function (string $name) {
        ($this->as)($this->olga)->put($this->url, ['name' => $name])->assertSessionHasErrors(['name' => 'A name cannot have a web address or hidden characters in it.']);
        $this->post('/app/workspaces', ['name' => $name])->assertSessionHasErrors('name');
        expect(Workspace::query()->pluck('name')->all())->toBe(['Bakery']);
    })->with(['See https://example.org/login', 'See WWW.example.org', "Bakery\r\nand more", "Bak\0ery", "Bakery \u{202E}yrekab"]);

    it('has any other name', function (string $name) {
        ($this->as)($this->olga)->put($this->url, ['name' => $name])->assertSessionHasNoErrors();
        expect($this->bakery->refresh()->name)->toBe($name);
    })->with(['Jansen & Zn. (2nd shop)', 'Toko Kue Bu Ani: enak!', 'باقة الورد', '面包店 🥐']);

    it('is not found, or refused, when what is asked for is no number or no text', function () {
        ($this->as)($this->olga)->get('/app/workspaces/99999999999999999999')->assertNotFound();
        $this->get('/app/sites/99999999999999999999/edit')->assertNotFound();
        foreach ([fn () => $this->post('/app/workspaces', ['name' => ['x']]), fn () => $this->put($this->url, ['name' => ['x']])] as $send) {
            $send()->assertSessionHasErrors('name');
        }
    });

    it('goes out of use and comes back, with what is in it, and says to each what they can do', function () {
        $site = DB::transaction(fn () => site('One', $this->bakery));
        ($this->as)($this->olga)->post("{$this->url}/switch", ['on' => false])->assertSessionHasNoErrors();
        expect($site->refresh()->isActive())->toBeFalse();
        $this->get($this->url)->assertInertia(fn (Page $page) => $page->where('workspace.why', 'It was switched off. Switch it on when you need it again.')->where('may.switchOn', true)->where('may.rename', false));
        ($this->as)($this->adi)->get($this->url)->assertInertia(fn (Page $page) => $page->where('workspace.why', 'Not in use. Ask the owner.')->where('may.switchOn', false));
        $this->post("{$this->url}/switch", ['on' => true])->assertForbidden();

        ($this->as)($this->olga)->post("{$this->url}/switch", ['on' => true])->assertSessionHasNoErrors();
        expect($site->refresh()->isActive())->toBeTrue();
    });

    it('stays off when staff switched it off, and does not say what they wrote', function () {
        inactive($this->bakery, 'staff');
        ($this->as)($this->olga)->get($this->url)->assertInertia(fn (Page $page) => $page->where('workspace.why', 'Our staff switched this off. Please contact us.')->where('may.switchOn', false));
        $this->post("{$this->url}/switch", ['on' => true])->assertSessionHasErrors('active');
        expect($this->bakery->refresh()->isActive())->toBeFalse();
    });

    it('is deleted only by the owner, and only when empty, the trash included', function () {
        $site = DB::transaction(fn () => site('One', $this->bakery));
        $site->delete();
        ($this->as)($this->adi)->delete($this->url)->assertForbidden();
        ($this->as)($this->olga)->delete($this->url)->assertSessionHasErrors(['workspace' => 'This workspace is not empty. Move or delete what is in it for good first, also what is in the trash.']);
        expect(Site::withTrashed()->count())->toBe(1);

        $site->forceDelete();
        $this->delete($this->url)->assertRedirect('/app/workspaces');
        expect(Workspace::query()->count())->toBe(0)->and(DB::table('saas_members')->count())->toBe(0);
        ($this->as)($this->mia)->get($this->url)->assertNotFound();
    });

    it('brings back one that waited when another is deleted', function () {
        $garden = workspaces()->create($this->olga, 'Garden');
        settings(['freeLimits' => ['workspaces' => 1]]);
        Reconcile::owner($this->olga->id);
        expect($garden->refresh()->isActive())->toBeFalse();
        ($this->as)($this->olga)->delete($this->url)->assertSessionHasNoErrors();
        expect($garden->refresh()->isActive())->toBeTrue();
    });
});

it('counts what somebody owns, not what they work on for others, and says what to do about each', function () {
    settings(['freeLimits' => ['workspaces' => 1, 'sites' => 1]]);
    $bakery = workspaces()->create($this->olga, 'Bakery');
    override($this->olga, 'sites', 3);
    DB::transaction(fn () => [site('One', $bakery), $this->two = site('Two', $bakery), $this->three = site('Three', $bakery)]);
    inactive($this->two, 'limit');
    inactive($this->three, 'staff');
    admit($this->adi, $bakery, Role::Admin);

    // Only the owner can do something about it, so only the owner is told on the first page.
    ($this->as)($this->adi)->get('/app')->assertInertia(fn (Page $page) => $page->where('waiting', false));
    ($this->as)($this->olga)->get('/app')->assertInertia(fn (Page $page) => $page->where('waiting', true));
    ($this->as)($this->adi)->get('/app/usage')->assertDontSee(['Two', 'Bakery'])->assertInertia(fn (Page $page) => $page->where('usage.1.total', 0)->where('usage.1.limit', 1));
    ($this->as)($this->olga)->get('/app/usage')->assertInertia(fn (Page $page) => $page->component('Saas/Usage')
        ->where('usage.0', fn ($workspaces) => $workspaces['limit'] === 1 && $workspaces['total'] === 1)
        ->where('usage.1.limit', 3)->where('usage.1.total', 3)->where('usage.1.inUse', 1)
        ->where('usage.1.waiting.rows.0.why', 'You have more than your limit, so the newest are waiting. Switch off or delete one you need less, then switch this on.')
        ->where('usage.1.waiting.rows.1.why', 'Our staff switched this off. Please contact us.'));
});
