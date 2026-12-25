<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Account\Notifications\VerifyEmailNotification;
use Sunrice\Admin\Panels;
use Sunrice\Saas\Billing\ProofFiles;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Workspaces\Role;

/** Customers find their way: to what they have to pay, to more room, and back to the panel. */
beforeEach(function () {
    $this->travelTo(CarbonImmutable::parse('2027-05-10 09:00'));
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 1]]);
    [$this->olga, $this->mia] = [user('Olga'), user('Mia')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
});

describe('the first page', function () {
    beforeEach(function () {
        Storage::fake('local');
        Notification::fake();
        rules(['plans' => true]);
        billing();
    });

    it('tells the owner until when they keep a plan that is over, as the page of the plan does', function () {
        admit($this->mia, $this->bakery, Role::Admin);
        ($this->as)($this->olga)->get('/app')->assertInertia(fn (Page $page) => $page->where('ending', null)->where('invoice', null));

        plan($this->olga, ['sites' => 5]);
        $this->get('/app')->assertInertia(fn (Page $page) => $page->where('ending', null));
        $this->travelTo('2027-06-11 09:00');
        $this->artisan('saas:tick')->assertSuccessful();

        $said = $this->get('/app/plan')->viewData('page')['props']['plan'];
        expect($said)->toMatchArray(['status' => 'grace', 'graceEnd' => '2027-06-18']);
        $this->get('/app')->assertInertia(fn (Page $page) => $page->where('ending', $said));
        ($this->as)($this->mia)->get('/app')->assertInertia(fn (Page $page) => $page->where('ending', null)->where('invoice', null));

        rules(['plans' => false]);
        ($this->as)($this->olga)->get('/app')->assertInertia(fn (Page $page) => $page->where('ending', null));
    });

    it('has the invoice they have to pay, and says when a proof was refused', function () {
        admit($this->mia, $this->bakery, Role::Admin);
        $sari = staff('Sari', 'saas.payments.view', 'saas.payments.review');
        $invoice = payment($this->olga)->invoice;
        $due = fn (array $and): array => ['number' => $invoice->number, 'total' => 100_000, 'currency' => 'IDR', 'due' => '2027-05-17', ...$and, 'url' => "/app/invoices/{$invoice->id}"];
        ($this->as)($this->olga)->get('/app')->assertInertia(fn (Page $page) => $page->where('invoice', $due(['waits' => false, 'refused' => false])));

        Transfers::submit($invoice, picture());
        $this->get('/app')->assertInertia(fn (Page $page) => $page->where('invoice', $due(['waits' => true, 'refused' => false])));

        $this->actingAs($sari, 'web');
        Panels::run('admin', fn () => app(StaffChanges::class)->payment($sari, Transfers::last($invoice), false, ['note' => 'Not readable']));
        foreach (['/app', '/app/plan'] as $url) {
            ($this->as)($this->olga)->get($url)->assertInertia(fn (Page $page) => $page->where('invoice', $due(['waits' => false, 'refused' => true])));
        }
        ($this->as)($this->mia)->get('/app')->assertInertia(fn (Page $page) => $page->where('invoice', null));
    });

    it('has them also for somebody without a workspace', function () {
        payment($this->mia);
        ($this->as)($this->mia)->get('/app')->assertInertia(fn (Page $page) => $page->where('workspaces', [])->where('invoice.waits', false));
    });
});

describe('a full limit', function () {
    beforeEach(function () {
        site('One', $this->bakery);
        $this->field = fn (string $url = '/app/sites/create'): ?array => array_find($this->get($url)->assertOk()->viewData('page')['props']['sections'][0]['fields'], fn (array $field): bool => $field['name'] === 'workspace_id');
    });

    it('leads to the plans, while there are any to buy', function () {
        $plans = function (): array {
            $usage = $this->get('/app/usage')->viewData('page')['props']['plans'];

            return [$usage, ($this->field)()['links'][0]['url'] ?? null];
        };
        ($this->as)($this->olga);
        product(['sites' => 5], ['monthly_price' => 100_000]);
        expect($plans())->toBe([null, null]); // Plans are off.
        rules(['plans' => true]);
        expect($plans())->toBe(['/app/plan', '/app/plan']);
        product()->newQuery()->update(['monthly_price' => null]);
        expect($plans())->toBe([null, null]);
    });

    it('is said in the form before it is filled in, and stays there', function () {
        ($this->as)($this->olga);
        expect(($this->field)())->toMatchArray(['help' => 'There is no room for more. Sites: 1 of 1.', 'disabled' => true, 'options' => [['value' => (string) $this->bakery->id, 'label' => 'Bakery']]])
            ->and($this->get('/app/sites/create')->viewData('page')['props']['values']['workspace_id'])->toBe((string) $this->bakery->id);
        $this->from('/app/sites/create')->post('/app/sites', ['name' => 'Two', 'workspace_id' => (string) $this->bakery->id])->assertRedirect('/app/sites/create')
            ->assertSessionHasErrors(['workspace_id' => 'There is no room for more. Sites: 1 of 1.']);

        override($this->olga, 'sites', 2);
        expect(($this->field)())->toBeNull();
        $this->post('/app/sites', ['name' => 'Two'])->assertSessionHasNoErrors();
    });

    it('is told to somebody else without numbers, and without a way to a plan that is not theirs', function () {
        rules(['plans' => true]);
        product(['sites' => 5], ['monthly_price' => 100_000]);
        admit($this->mia, $this->bakery, Role::Admin);
        expect(($this->as)($this->mia) && ($field = ($this->field)()) !== null)->toBeTrue()
            ->and($field['help'])->toBe('This workspace cannot take more sites. Ask its owner.')->and($field)->not->toHaveKey('links');
    });

    it('is not said while one of their workspaces has room', function () {
        admit($this->mia, $this->bakery, Role::Admin);
        $garden = workspaces()->create($this->mia, 'Garden');
        ($this->as)($this->mia);
        expect(($this->field)())->toMatchArray(['help' => null, 'disabled' => false]);
        $this->post('/app/sites', ['name' => 'Two', 'workspace_id' => $garden->id])->assertSessionHasNoErrors();
        expect(($this->field)()['help'])->toContain('Sites: 1 of 1.'); // Their own full limit, not that of the other owner.
    });
});

it('promises no larger proof than PHP takes', function () {
    $php = intdiv((int) UploadedFile::getMaxFilesize(), 1024);
    config(['sunrice-saas.proofs.max_kilobytes' => $php + 1000]);
    expect(ProofFiles::kilobytes())->toBe($php);
    config(['sunrice-saas.proofs.max_kilobytes' => 100]);
    expect(ProofFiles::kilobytes())->toBe(100);
});

it('leads back from the pages of Sunrice Account', function () {
    ($this->as)($this->olga)->get('/account/profile')->assertOk()->assertSeeInOrder(['href="'.url('/app').'"', 'Back to Acme'], false);
    $this->olga->forceFill(['email_verified_at' => null])->save();
    ($this->as)($this->olga)->get('/account/profile')->assertDontSee('Back to Acme'); // The panel would send them away.
});

it('says at the sign-in page what an invitation asks, and not to which workspace', function () {
    Notification::fake();
    $token = workspaces()->invite($this->olga, $this->bakery, 'new@example.com')->plainToken;
    foreach ([$token, 'gone'] as $one) {
        $this->get("/app/invitations/{$one}")->assertRedirect('/account/login');
        $this->get('/account/login')->assertSee('Sign in or register to accept the invitation.')->assertDontSee('Bakery');
    }
    $this->get('/app/workspaces')->assertRedirect('/account/login')->assertSessionMissing('account.status');
});

it('sends the link that the page to verify an address speaks of, once a minute', function () {
    Notification::fake();
    $new = user('New', ['email_verified_at' => null]);
    ($this->as)($new)->get('/app')->assertRedirect('/account/verify')->assertSessionHas('account.status');
    $this->get('/app');
    Notification::assertSentToTimes($new, VerifyEmailNotification::class, 1);
    $this->travel(61)->seconds();
    $this->get('/app');
    Notification::assertSentToTimes($new, VerifyEmailNotification::class, 2);
    $this->getJson('/app')->assertForbidden();
});
