<?php

declare(strict_types=1);

use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Account\Profiles\Actions\AnonymizeAccount;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Workspaces\Role;

/** Whom the next invoices of a customer are made out to, which they change on the page of their plan. */
beforeEach(function () {
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    billing();
    [$this->olga, $this->mia] = [user('Olga'), user('Mia')];
    $this->studio = product(['sites' => 3], ['name' => 'Studio', 'monthly_price' => 100_000]);
    $this->old = ['name' => 'CV Roti', 'address' => 'Jalan Roti 1', 'tax_number' => '02.2'];
    $this->form = ['name' => ' PT Roti ', 'address' => 'Jalan Baru 2', 'taxNumber' => '03.3'];
    $this->new = ['name' => 'PT Roti', 'address' => 'Jalan Baru 2', 'tax_number' => '03.3'];
    /** As a request begins: staff of the test before it are gone. */
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
    $this->save = fn (array $instead = []): TestResponse => $this->put('/app/plan/details', [...$this->form, ...$instead]);
    $this->stored = fn (): array => DB::table('saas_invoice_details')->orderBy('user_id')->get()->map(fn (object $row): array => (array) $row)->all();
    /** What the page shows: what is filled in, or null without the card. */
    $this->shown = function (): ?array {
        $props = [];
        $this->get('/app/plan')->assertOk()->assertInertia(function (Page $page) use (&$props): void {
            $props = $page->toArray()['props'];
        });

        return $props['may']['details'] ? array_values($props['billTo']) : null;
    };
});

it('shows what the last invoice says until they change it, and leaves that invoice as it is', function () {
    $invoice = invoice($this->olga, 1_000, $this->old);
    $before = $invoice->refresh()->getAttributes();
    ($this->as)($this->olga);
    expect(($this->shown)())->toBe(['CV Roti', 'Jalan Roti 1', '02.2'])->and(($this->stored)())->toBe([]);

    ($this->save)()->assertSessionHasNoErrors()->assertSessionHas('success', 'Saved. Your next invoices are made out to this.');
    expect(($this->shown)())->toBe(['PT Roti', 'Jalan Baru 2', '03.3'])
        ->and(($this->stored)())->toEqual([['user_id' => $this->olga->id, ...$this->new]])
        ->and($invoice->refresh()->getAttributes())->toBe($before);

    // Nothing filled in is the name of the account, also on the next invoice, and not what it was.
    ($this->save)(['name' => null, 'address' => null, 'taxNumber' => null])->assertSessionHasNoErrors();
    expect(($this->shown)())->toBe(['Olga', '', ''])->and(($this->stored)())->toHaveCount(1);
});

it('has the rules of the form that buys', function (string $field, int $most) {
    plan($this->olga, []);
    ($this->as)($this->olga);
    ($this->save)([$field => str_repeat('a', $most + 1)])->assertSessionHasErrors($field);
    ($this->save)([$field => ['a']])->assertSessionHasErrors($field);
    expect(($this->stored)())->toBe([]);
    ($this->save)([$field => str_repeat('a', $most)])->assertSessionHasNoErrors();
    expect(($this->stored)())->toHaveCount(1);
})->with([['name', 100], ['address', 500], ['taxNumber', 50]]);

it('fills in the form that buys, and keeps what is written there', function () {
    plan($this->olga, []);
    ($this->as)($this->olga);
    ($this->save)()->assertSessionHasNoErrors();
    $buy = fn (array $form): TestResponse => $this->post('/app/plan/buy', ['version' => Subscription::version(Subscription::of($this->olga->id)), 'product' => $this->studio->id, 'interval' => 'month', ...$form]);
    DB::table('saas_subscriptions')->delete();
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('may.details', false)->where('billTo', ['name' => 'PT Roti', 'address' => 'Jalan Baru 2', 'taxNumber' => '03.3']));
    $buy(['name' => 'UD Roti', 'address' => '', 'taxNumber' => '04.4'])->assertSessionHasNoErrors();
    expect(Invoice::query()->sole()->customer)->toEqual(['name' => 'UD Roti', 'address' => '', 'tax_number' => '04.4', 'email' => 'olga@example.com'])
        ->and(($this->shown)())->toBe(['UD Roti', '', '04.4']);

    // What wasn't bought isn't kept.
    $buy(['name' => 'Other', 'version' => 'old'])->assertSessionHasErrors('confirmed');
    expect(($this->shown)())->toBe(['UD Roti', '', '04.4']);
});

it('is of the person who is signed in, whoever\'s workspace they work in', function (Role $role) {
    $bakery = workspaces()->create($this->olga, 'Bakery');
    admit($this->mia, $bakery, $role);
    invoice($this->olga, 1_000, $this->old);
    ($this->as)($this->olga);
    ($this->save)()->assertSessionHasNoErrors();
    $stored = ($this->stored)();

    ($this->as)($this->mia);
    $this->get("/app/workspaces/{$bakery->id}")->assertOk();
    $ids = ['user' => $this->olga->id, 'user_id' => $this->olga->id, 'owner_id' => $this->olga->id, 'workspace' => $bakery->id, 'workspace_id' => $bakery->id];
    $this->get('/app/plan?'.http_build_query($ids))->assertDontSee('PT Roti')->assertDontSee('CV Roti');
    expect(($this->shown)())->toBeNull();
    ($this->save)(['name' => 'Mia', ...$ids])->assertSessionHasErrors('to'); // She has no plan and no invoice.
    expect(($this->stored)())->toEqual($stored);

    plan($this->mia, []);
    ($this->save)(['name' => 'Mia', ...$ids])->assertSessionHasNoErrors();
    expect(DB::table('saas_invoice_details')->where('user_id', $this->olga->id)->value('name'))->toBe('PT Roti')
        ->and(DB::table('saas_invoice_details')->where('user_id', $this->mia->id)->value('name'))->toBe('Mia');
})->with([Role::Member, Role::Admin]);

it('is not for guests, nor for who has not verified their address', function () {
    plan($this->olga, []);
    ($this->save)()->assertRedirect();
    $this->olga->forceFill(['email_verified_at' => null])->save();
    ($this->as)($this->olga);
    ($this->save)()->assertRedirect();
    expect(session('success'))->toBeNull()->and(($this->stored)())->toBe([]);
});

it('is only shown to staff who use the panel as the customer', function () {
    invoice($this->olga, 1_000, $this->old);
    $this->artisan('migrate')->assertSuccessful();
    auth()->shouldUse('web'); // As every request begins.
    $this->actingAs(user('Sue')->assignRole('super-admin'), 'web')->post('/admin/users/'.staff('Rina')->id.'/actions/impersonate')->assertSessionHasNoErrors();
    auth('account')->setUser($this->olga);
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('impersonating', true)->where('billTo.name', 'CV Roti'));
    auth()->shouldUse('web');
    ($this->save)()->assertSessionHasErrors('to');
    expect(($this->stored)())->toBe([]);
});

it('is there for who can get an invoice, while there are any', function () {
    ($this->as)($this->olga);
    expect(($this->shown)())->toBeNull();
    ($this->save)()->assertSessionHasErrors('to');
    plan($this->olga, []);
    expect(($this->shown)())->toBe(['Olga', '', '']);

    billing(['billing' => false]);
    expect(($this->shown)())->toBeNull();
    ($this->save)()->assertSessionHasErrors('to');
    billing();
    rules(['plans' => false]);
    ($this->save)()->assertNotFound();
    rules(['plans' => true]);
    Saas::only(workspaces()->create($this->olga, 'Bakery'), null, fn () => ($this->save)()->assertNotFound());
    expect(($this->stored)())->toBe([]);
});

it('works as it did until `migrate` has run', function () {
    app()->instance(Readiness::INVOICE_DETAILS, false);
    $asked = [];
    DB::listen(function (QueryExecuted $query) use (&$asked): void {
        $asked[] = $query->sql;
    });
    $open = invoice($this->olga, 1_000, $this->old);
    ($this->as)($this->olga);
    $this->get('/app/plan')->assertInertia(fn (Page $page) => $page->where('may.details', false)->where('billTo', ['name' => 'CV Roti', 'address' => 'Jalan Roti 1', 'taxNumber' => '02.2']));
    ($this->save)()->assertSessionHasErrors('to');
    $this->post('/app/plan/buy', ['replace' => $open->number, 'version' => Subscription::version(null), 'product' => $this->studio->id, 'interval' => 'month', ...$this->form])->assertSessionHasNoErrors();
    expect(Invoice::query()->latest('id')->first()->customer['name'])->toBe('PT Roti');
    app(AnonymizeAccount::class)->handle($this->olga);
    expect(array_filter($asked, fn (string $sql): bool => str_contains($sql, 'invoice_details')))->toBe([]);
});

it('goes with the person, and not from their invoices', function () {
    $invoice = invoice($this->olga, 1_000, $this->old);
    foreach ([$this->olga, $this->mia] as $user) {
        plan($user, []);
        ($this->as)($user);
        ($this->save)()->assertSessionHasNoErrors();
    }
    expect(app(AnonymizeAccount::class)->handle($this->olga->fresh()))->toBeTrue()
        ->and(array_column(($this->stored)(), 'user_id'))->toBe([$this->mia->id])
        ->and($invoice->refresh()->customer)->toEqual([...$this->old, 'email' => 'olga@example.com']);

    DB::table('saas_subscriptions')->where('user_id', $this->mia->id)->delete();
    DB::table('users')->where('id', $this->mia->id)->delete();
    expect(($this->stored)())->toBe([]);
});
