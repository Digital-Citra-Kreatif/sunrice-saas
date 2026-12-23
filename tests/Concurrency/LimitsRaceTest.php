<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->person = fn (string $name): User => user($name, ['email' => "{$name}@race.example.com"]);
    $this->olga = ($this->person)('olga');
    $this->mira = ($this->person)('mira');
    $this->bakery = workspaces()->create($this->olga, 'Race bakery');
    $this->hers = workspaces()->create($this->mira, 'Race hers');
    // As the request of an app: it has read before it writes, so MySQL keeps showing it that moment.
    $this->request = fn (Closure $write): Closure => fn () => DB::transaction(function () use ($write): void {
        Site::query()->count();
        $write();
    });
    $this->oneOf = fn (int $requests): array => ['ok' => 1, LimitReached::class => $requests - 1];
});

/** So many sites past the limit, as an import leaves them. */
function import(int $workspace, int $count, bool $trashed = false): array
{
    return array_map(fn (int $i): int => DB::table('sites')->insertGetId([
        'name' => "Site {$i}", 'workspace_id' => $workspace, 'deleted_at' => $trashed ? now() : null,
    ]), range(1, $count));
}

it('gives the last place to one of twenty that create at once', function () {
    override($this->olga, 'sites', 3);
    import($this->bakery->id, 2);

    $results = $this->race('users', $this->olga->id, array_fill(0, 20, ($this->request)(fn () => site('New', $this->bakery))));

    expect(array_count_values($results))->toEqual(($this->oneOf)(20))
        ->and(Saas::for($this->olga)->used('sites'))->toBe(3);
});

it('gives it to one of twenty in two workspaces of the same owner', function () {
    override($this->olga, 'workspaces', 2);
    $garage = workspaces()->create($this->olga, 'Race garage');

    $results = $this->race('users', $this->olga->id, array_map(fn (int $i) => ($this->request)(fn () => site('New', $i % 2 ? $garage : $this->bakery)), range(1, 20)));

    expect(array_count_values($results))->toEqual(($this->oneOf)(20))
        ->and(Saas::for($this->olga)->used('sites'))->toBe(1);
});

it('gives it to one of twenty that restore at once', function () {
    $requests = array_map(fn (int $id) => ($this->request)(fn () => Site::query()->withTrashed()->findOrFail($id)->restore()), import($this->bakery->id, 20, trashed: true));

    $results = $this->race('users', $this->olga->id, $requests);

    expect(array_count_values($results))->toEqual(($this->oneOf)(20))
        ->and(Saas::for($this->olga)->used('sites'))->toBe(1);
});

it('gives it to one of twenty that are moved here at once', function () {
    $requests = array_map(fn (int $id) => ($this->request)(fn () => Site::query()->findOrFail($id)->update(['workspace_id' => $this->bakery->id])), import($this->hers->id, 20));

    $results = $this->race('users', $this->olga->id, $requests);

    expect(array_count_values($results))->toEqual(($this->oneOf)(20))
        ->and(Saas::for($this->olga)->used('sites'))->toBe(1)
        ->and(Saas::for($this->mira)->used('sites'))->toBe(19);
});

it('gives the last place for a workspace to one of twenty that create one', function () {
    override($this->olga, 'workspaces', 2);

    $results = $this->race('users', $this->olga->id, array_fill(0, 20, ($this->request)(fn () => workspaces()->create($this->olga, 'Race new'))));

    expect(array_count_values($results))->toEqual(($this->oneOf)(20))
        ->and(Saas::for($this->olga)->used('workspaces'))->toBe(2);
});

it('gives the last place for a workspace to one of twenty transfers to the same person', function () {
    $adi = ($this->person)('adi');
    $requests = array_map(function (int $i) use ($adi): Closure {
        $owner = ($this->person)("owner{$i}");
        $workspace = workspaces()->create($owner, "Race {$i}");
        workspaces()->offer($owner, $workspace, admit($adi, $workspace));

        return ($this->request)(fn () => workspaces()->takeOver($adi, $workspace));
    }, range(1, 20));

    $results = $this->race('users', $adi->id, $requests);

    expect(array_count_values($results))->toEqual(($this->oneOf)(20))
        ->and(Saas::for($adi)->used('workspaces'))->toBe(1);
});

it('keeps to the limit of whoever owns the workspace when it changes hands while twenty create', function () {
    override($this->olga, 'sites', 5);
    $adi = ($this->person)('adi');
    override($adi, 'sites', 2);
    $row = admit($adi, $this->bakery);

    $results = $this->race('users', $this->olga->id, [
        ...array_fill(0, 10, ($this->request)(fn () => site('New', $this->bakery))),
        fn () => transfer($this->olga, $this->bakery, $row),
        ...array_fill(0, 9, ($this->request)(fn () => site('New', $this->bakery))),
    ]);

    $owner = $this->bakery->refresh()->owner;
    expect(Saas::for($owner)->used('sites'))->toBeLessThanOrEqual(Saas::for($owner)->limit('sites'))
        ->and(array_diff($results, ['ok', LimitReached::class, ValidationException::class]))->toBe([]);
});

it('counts and reads the limit as they are now, inside a transaction that read before', function (Closure $change) {
    override($this->olga, 'sites', 2);

    DB::transaction(function () use ($change): void {
        expect(Saas::for($this->olga)->remaining('sites'))->toBe(2);
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        $change->call($this, DB::connection('second'));
        expect(Saas::for($this->olga)->remaining('sites'))->toBe(2); // still the old moment

        expect(fn () => site('New', $this->bakery))->toThrow(LimitReached::class);
    });
})->with([
    'more sites' => [fn ($db) => $db->table('sites')->insert([['name' => 'A', 'workspace_id' => $this->bakery->id], ['name' => 'B', 'workspace_id' => $this->bakery->id]])],
    'more sites, in a workspace that is new to it' => [function ($db) {
        $id = $db->table('saas_workspaces')->insertGetId(['owner_id' => $this->olga->id, 'name' => 'New', 'slug' => 'race-new-to-it']);
        $db->table('sites')->insert([['name' => 'A', 'workspace_id' => $id], ['name' => 'B', 'workspace_id' => $id]]);
    }],
    'a lower limit' => [fn ($db) => $db->table('saas_overrides')->where('user_id', $this->olga->id)->update(['value' => 0])],
]);

it('refuses when the workspace changed hands since the transaction began', function () {
    DB::transaction(function (): void {
        Site::query()->count();
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        DB::connection('second')->table('saas_workspaces')->where('id', $this->bakery->id)->update(['owner_id' => $this->mira->id]);

        expect(fn () => site('New', $this->bakery))->toThrow(ValidationException::class, 'This has just been changed.');
    });
});

it('refuses to move what was restored since the transaction began, and was still in the trash then', function () {
    override($this->olga, 'sites', 0);
    [$id] = import($this->hers->id, 1, trashed: true);

    DB::transaction(function () use ($id): void {
        $site = Site::query()->withTrashed()->findOrFail($id);
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        DB::connection('second')->table('sites')->where('id', $id)->update(['deleted_at' => null]);

        expect(fn () => $site->update(['workspace_id' => $this->bakery->id]))->toThrow(ValidationException::class, 'This has just been changed.');
    });
});

it('lets twenty new customers make their workspace at the same moment', function () {
    $requests = array_map(function (int $i): Closure {
        $person = ($this->person)("owner{$i}");

        return fn () => workspaces()->create($person, "Race {$i}");
    }, range(1, 20));

    expect(array_count_values($this->race('users', $this->olga->id, $requests)))->toBe(['ok' => 20]);
});

it('lets twenty owners each write into an empty place at the same moment, at the first try', function (string $what) {
    // All made first, so that the empty places lie side by side.
    $workspaces = array_map(fn (int $i) => workspaces()->create(($this->person)("owner{$i}"), "Race {$i}"), range(1, 20));
    $requests = array_map(function (Workspace $workspace) use ($what): Closure {
        $id = match ($what) {
            'create' => null,
            'restore' => import($workspace->id, 1, trashed: true)[0],
            'move' => import($this->hers->id, 1)[0],
        };

        return fn () => DB::transaction(fn () => match ($what) {
            'create' => site('First', $workspace),
            'restore' => Site::query()->withTrashed()->findOrFail($id)->restore(),
            'move' => Site::query()->findOrFail($id)->update(['workspace_id' => $workspace->id]),
        });
    }, $workspaces);

    expect(array_count_values($this->race('users', $this->olga->id, $requests)))->toBe(['ok' => 20]);
})->with(['create', 'restore', 'move']);
