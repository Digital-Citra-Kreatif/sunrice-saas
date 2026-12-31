<?php

declare(strict_types=1);

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;
use Sunrice\Admin\Ai\PanelServer;
use Sunrice\Admin\Ai\Tools\DeleteRecord;
use Sunrice\Admin\Ai\Tools\RunAction;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\StaffPermission;
use Workbench\App\Models\User;

beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 3]]);
    $this->rina = staff('Rina', 'saas.customers.view', 'saas.workspaces.view', 'saas.products.view');
    $this->names = fn (string $url, string $list): array => array_column($this->actingAs($this->rina)->get($url)->assertOk()->inertiaProps($list)['rows'], 'name');
});

it('lists customers: owners, members, people with a limit of their own and new accounts, and no other staff', function () {
    $olga = user('Olga');
    $bakery = workspaces()->create($olga, 'Bakery');
    admit(user('Mira'), $bakery);
    override(staff('Nina'), 'sites', 5);
    staff('Tom');
    user('Vera')->assignRole(Role::findOrCreate('editor')->givePermissionTo('sunrice.access'));
    user('Wim')->assignRole(Role::findOrCreate('super-admin'));
    user('Xeno');

    expect(($this->names)('/admin/saas/customers', 'customers'))->toBe(['Mira', 'Nina', 'Olga', 'Xeno'])
        ->and(($this->names)('/admin/saas/customers?show=own', 'customers'))->toBe(['Nina'])
        ->and(($this->names)('/admin/saas/customers?search=OLGA', 'customers'))->toBe(['Olga'])
        ->and(($this->names)('/admin/saas/customers?search=tom', 'customers'))->toBe([])
        ->and(($this->names)('/admin/saas/customers?search=%25', 'customers'))->toBe([]);
});

it('lists staff once they are a customer too, by whatever makes them one', function (Closure $make) {
    $colleague = user('Vera');
    $colleague->assignRole(Role::findOrCreate('super-admin'));
    expect(($this->names)('/admin/saas/customers', 'customers'))->toBe([]);
    $this->get("/admin/saas/customers/{$colleague->id}")->assertNotFound();
    $make($colleague);

    expect(($this->names)('/admin/saas/customers', 'customers'))->toContain('Vera')->not->toContain('Rina');
    $this->get("/admin/saas/customers/{$colleague->id}")->assertOk();
})->with([
    'a workspace' => [fn (User $user) => workspaces()->create($user, 'Bakery')],
    'a place in one' => [fn (User $user) => admit($user, workspaces()->create(user('Olga'), 'Bakery'))],
    'a limit' => [fn (User $user) => override($user, 'sites', 5)],
    'a plan that ended' => [fn (User $user) => plan($user, [], SubscriptionStatus::Ended)],
    'an invoice' => [function (User $user) {
        rules(['plans' => true]);
        billing();
        invoice($user);
    }],
]);

it('shows the status of each plan, and finds customers by it', function () {
    foreach (SubscriptionStatus::cases() as $status) {
        plan(user(ucfirst($status->value)), [], $status);
    }
    user('Nobody');
    $rows = array_column($this->actingAs($this->rina)->get('/admin/saas/customers')->inertiaProps('customers')['rows'], null, 'name');

    foreach (SubscriptionStatus::cases() as $status) {
        $name = ucfirst($status->value);
        expect([$rows[$name]['plan'], $rows[$name]['status']])->toBe(['Studio', $status->value])
            ->and(($this->names)("/admin/saas/customers?show={$status->value}", 'customers'))->toBe([$name]);
    }
    expect([$rows['Nobody']['plan'], $rows['Nobody']['status']])->toBe([null, null]);
    $this->get('/admin/saas/customers?show=cancelled')->assertSessionHasErrors('show');
});

it('looks at the tables of the database once for a page', function () {
    $this->rina->givePermissionTo(...array_column(StaffPermission::cases(), 'value')); // every item of the menu, and every notice
    $this->actingAs($this->rina)->get('/admin')->assertOk();
    app()->forgetScopedInstances();
    foreach (['/admin', '/admin/saas/customers'] as $page) {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->get($page)->assertOk();
        $asked = array_filter(array_column(DB::getQueryLog(), 'query'), fn (string $sql): bool => str_contains($sql, 'saas_members') && preg_match('/sqlite_master|information_schema/', $sql) === 1);

        expect($asked)->toHaveCount(1);
        app()->forgetScopedInstances(); // the next request
    }
});

it('searches for what was typed, signs of the database included', function () {
    foreach (['a_b', 'a%b', 'a!b', 'a\\b', "a'b", 'axb'] as $i => $name) {
        workspaces()->create(user("Person {$i}", ['name' => $name]), $name);
    }

    foreach (['a_b', 'a%b', 'a!b', 'a\\b', "a'b"] as $name) {
        foreach (['customers', 'workspaces'] as $page) {
            expect(($this->names)("/admin/saas/{$page}?".http_build_query(['search' => $name]), $page))->toBe([$name]);
        }
    }
});

it('counts what each has, without the trash', function () {
    $bakery = workspaces()->create(user('Olga'), 'Bakery');
    site('One', $bakery)->delete();
    inactive(site('Two', $bakery), 'choice');
    site('Three', $bakery);
    $row = $this->actingAs($this->rina)->get('/admin/saas/customers')->inertiaProps('customers')['rows'][0];

    expect([$row['workspaces'], $row['usage'], $row['own']])->toBe([1, ['sites' => ['total' => 2, 'inUse' => 1]], false]);
    $this->get("/admin/saas/customers/{$row['id']}")->assertInertia(fn ($page) => $page
        ->where('limits.1', ['key' => 'sites', 'label' => 'Sites', 'limit' => 3, 'free' => 3, 'total' => 2, 'inUse' => 1, 'own' => null, 'plan' => null]));
});

it('finds workspaces by name, address and owner, and those not in use', function () {
    inactive(workspaces()->create(user('Olga'), 'Bakery'), 'staff');
    workspaces()->create(user('Ben'), 'Garden');

    expect(($this->names)('/admin/saas/workspaces', 'workspaces'))->toBe(['Bakery', 'Garden'])
        ->and(($this->names)('/admin/saas/workspaces?search=ben@', 'workspaces'))->toBe(['Garden'])
        ->and(($this->names)('/admin/saas/workspaces?state=off', 'workspaces'))->toBe(['Bakery'])
        ->and(($this->names)('/admin/saas/workspaces?state=on&search=bakery', 'workspaces'))->toBe([]);
    $this->get('/admin/saas/workspaces?state=maybe')->assertSessionHasErrors('state');
});

it('asks the database as often for many rows as for one', function () {
    $count = function (string $url): int {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->actingAs($this->rina)->get($url)->assertOk();

        return count(DB::getQueryLog());
    };
    $first = workspaces()->create(user('Olga'), 'Bakery');
    $pages = ['/admin/saas/customers', '/admin/saas/products', "/admin/saas/customers/{$first->owner_id}", '/admin/saas/workspaces', "/admin/saas/workspaces/{$first->id}"];
    array_map($count, $pages); // what is read once
    $one = array_map($count, $pages);
    foreach (range(1, 20) as $i) {
        $user = user("Customer {$i}");
        site("Site {$i}", workspaces()->create($user, "Workspace {$i}"));
        admit($user, $first);
        override($user, 'sites', 10);
        plan($user, ['sites' => 10]);
    }

    // The people in it, and the one who gave the limit, each in one query more.
    foreach (array_map($count, $pages) as $i => $many) {
        expect($many)->toBeLessThanOrEqual($one[$i] + 2);
    }
});

it('hides its pages while a table is missing, and leaves the rest of the panel', function () {
    $nav = fn (): string => (string) json_encode(app(Panel::class)->navigationFor($this->rina));
    expect($nav())->toContain('saas\/customers');
    Schema::shouldReceive('hasTable')->andReturnFalse();
    app()->forgetScopedInstances(); // the next request

    expect($nav())->not->toContain('saas\/customers');
    // Every page and form of the package in the staff panel, as the app has them.
    $ours = array_filter(Route::getRoutes()->getRoutes(), fn ($route): bool => str_starts_with($route->getActionName(), 'Sunrice\\Saas\\') && str_starts_with((string) $route->getName(), 'sunrice.admin.'));
    expect(count($ours))->toBeGreaterThan(12);
    $this->actingAs(staff('Tess', ...array_column(StaffPermission::cases(), 'value')));
    foreach ($ours as $route) {
        $this->call($route->methods()[0], preg_replace('/\{\w+\}/', '1', $route->uri()))->assertNotFound();
    }
});

it('finds nobody and nothing by a number that is too long', function () {
    $this->actingAs(staff('Sari', 'saas.workspaces.view', 'saas.customers.view', 'saas.products.update'));
    foreach (['workspaces', 'customers', 'products'] as $page) {
        $this->get("/admin/saas/{$page}/99999999999999999999")->assertNotFound();
    }
});

describe('deleting a user who owns a workspace', function () {
    beforeEach(function () {
        $this->artisan('migrate')->assertSuccessful();
        $this->olga = user('Olga');
        foreach (['Bakery', 'Garden'] as $name) {
            workspaces()->create($this->olga, $name);
        }
        $this->actingAs(user('Sari')->assignRole('super-admin'));
        $this->message = 'Olga still owns Bakery, Garden, so this account can\'t be deleted. Give each workspace to someone else first: Workspaces, open it, Transfer.';
        $this->stays = fn () => expect(User::query()->whereKey($this->olga->id)->exists())->toBeTrue();
    });

    it('is refused on the Users screen, whatever is chosen for their content', function (string $content) {
        $heir = user('Ben')->assignRole('super-admin'); // Only who may open the panel is offered.
        $this->post("/admin/users/{$this->olga->id}/actions/delete", ['content' => $content, 'heir' => $heir->id])->assertSessionHas('error', $this->message);
        ($this->stays)();
        expect($heir->id)->not->toBe($this->olga->id)->and(DB::table('saas_workspaces')->where('owner_id', $this->olga->id)->count())->toBe(2);
    })->with(['reassign', 'keep', 'delete']);

    it('is refused in bulk, for everyone who was selected', function () {
        $ben = user('Ben');
        $this->post('/admin/users/bulk', ['action' => 'delete', 'ids' => [$ben->id, $this->olga->id], 'content' => 'keep'])->assertSessionHas('error', $this->message);
        ($this->stays)();
        expect(User::query()->whereKey($ben->id)->exists())->toBeTrue();
    });

    it('is refused to an AI agent, by either tool', function () {
        foreach ([[DeleteRecord::class, ['id' => (string) $this->olga->id]], [RunAction::class, ['action' => 'delete', 'ids' => [(string) $this->olga->id]]]] as [$tool, $more]) {
            PanelServer::actingAs(auth()->user())->tool($tool, ['resource' => 'users', ...$more])->assertHasErrors()->assertSee('delete it in the admin');
            ($this->stays)();
        }
    });

    it('is refused in any code that deletes the model, and by the database for what goes around it', function () {
        expect(fn () => $this->olga->delete())->toThrow(ValidationException::class, $this->message)
            ->and(fn () => $this->olga->forceDelete())->toThrow(ValidationException::class)
            ->and(fn () => DB::transaction(fn () => User::query()->whereKey($this->olga->id)->delete()))->toThrow(QueryException::class);
        ($this->stays)();
    });

    it('does not stand in the way before the tables are there', function () {
        $ben = user('Ben');
        Schema::shouldReceive('hasTable')->andReturnFalse();
        DB::enableQueryLog();
        $ben->delete();
        expect(User::query()->whereKey($ben->id)->exists())->toBeFalse()
            ->and(array_filter(array_column(DB::getQueryLog(), 'query'), fn (string $sql): bool => str_contains($sql, 'saas_')))->toBe([]);
    });

    it('works once someone else has the workspaces', function () {
        user('Ben');
        foreach (DB::table('saas_workspaces')->pluck('id') as $id) {
            $this->post("/admin/saas/workspaces/{$id}/transfer", ['email' => 'ben@example.com', 'reason' => 'Olga leaves'])->assertSessionHasNoErrors();
        }
        $this->post("/admin/users/{$this->olga->id}/actions/delete", ['content' => 'keep'])->assertSessionHasNoErrors();
        expect(User::query()->whereKey($this->olga->id)->exists())->toBeFalse()
            ->and(DB::table('saas_members')->count())->toBe(0);
    });
});

it('only counts and pages matching records for the staff who can see each list', function () {
    billing();
    $reader = staff('Reader', 'saas.invoices.view');
    $other = user('Other');
    workspaces()->create($other, 'Other');
    invoice($other);
    foreach (range(1, 26) as $i) {
        $owner = user("Studio {$i}");
        workspaces()->create($owner, "Studio {$i}");
        invoice($owner);
    }

    foreach (['customers' => '', 'workspaces' => '&state=on', 'invoices' => '&status=open'] as $name => $filter) {
        [$yes, $no] = $name === 'invoices' ? [$reader, $this->rina] : [$this->rina, $reader];
        $url = "/admin/saas/{$name}?search=Studio{$filter}&page=2";
        $this->actingAs($no)->get($url)->assertForbidden();
        $list = $this->actingAs($yes)->get($url)->assertOk()->inertiaProps($name);
        expect([$list['from'], $list['to'], $list['total']])->toBe([26, 26, 26])
            ->and($list['rows'])->toHaveCount(1)
            ->and($list['previous'])->toContain("search=Studio{$filter}");
    }
});
