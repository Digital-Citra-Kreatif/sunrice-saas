<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Limits\ActivationChanged;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Limits\Reconcile;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->person = fn (string $name): User => user($name, ['email' => "{$name}@race.example.com"]);
    $this->olga = ($this->person)('olga');
    override($this->olga, 'sites', 100);
    override($this->olga, 'workspaces', 3);
    $this->bakery = workspaces()->create($this->olga, 'Race bakery');
    $this->import = fn (int $count, ?string $reason = null): array => array_map(fn (int $i): int => DB::table('sites')->insertGetId([
        'name' => "S{$i}", 'workspace_id' => $this->bakery->id, 'inactive_reason' => $reason,
    ]), range(1, $count));
    $this->active = fn (): array => DB::table('sites')->where('workspace_id', $this->bakery->id)->whereNull('deleted_at')->whereNull('inactive_reason')->orderBy('id')->pluck('id')->all();
    // Each process adds what it hears to one file.
    $this->log = tempnam(sys_get_temp_dir(), 'saas-heard-');
    Event::listen(fn (ActivationChanged $event) => file_put_contents($this->log, $event->model->getKey().($event->active ? ' on' : ' off')."\n", FILE_APPEND | LOCK_EX));
});

afterEach(fn () => isset($this->log) && unlink($this->log));

it('makes the same ones inactive once, when twenty reconcile at once', function () {
    $ids = ($this->import)(30);
    override($this->olga, 'sites', 10);

    $results = $this->race('users', $this->olga->id, array_fill(0, 20, fn () => Reconcile::owner($this->olga->id)));

    $heard = file($this->log, FILE_IGNORE_NEW_LINES);
    sort($heard, SORT_NATURAL);
    expect(array_count_values($results))->toBe(['ok' => 20])
        ->and(($this->active)())->toBe(array_slice($ids, 0, 10))
        ->and($heard)->toBe(array_map(fn (int $id): string => "{$id} off", array_slice($ids, 10)));
});

it('gives the last place in use to one of twenty that switch on at once', function () {
    $ids = ($this->import)(20, 'choice');
    override($this->olga, 'sites', 1);

    $results = $this->race('users', $this->olga->id, array_map(fn (int $id) => fn () => DB::transaction(function () use ($id): void {
        $site = Site::query()->findOrFail($id); // MySQL keeps showing it this moment
        app(Activation::class)->switchOn($this->olga, $site);
    }), $ids));

    expect(array_count_values($results))->toEqual(['ok' => 1, LimitReached::class => 19])->and(($this->active)())->toHaveCount(1);
});

it('keeps to the limit beside creating, moving, deleting, switching and a transfer', function () {
    $ids = ($this->import)(12);
    $adi = ($this->person)('adi');
    override($adi, 'sites', 100);
    override($adi, 'workspaces', 3);
    $row = admit($adi, $this->bakery);
    $garage = workspaces()->create($this->olga, 'Race garage');
    $his = workspaces()->create($adi, 'Race his');
    override($this->olga, 'sites', 5);
    $switch = app(Activation::class);

    $reconcile = [fn () => Reconcile::owner($this->olga->id), fn () => Reconcile::owner($adi->id)];
    $results = $this->race('users', $this->olga->id, [
        ...$reconcile, ...$reconcile, ...$reconcile,
        fn () => DB::transaction(fn () => site('New', $garage), 3),
        fn () => DB::transaction(fn () => site('New', $his), 3),
        fn () => DB::transaction(fn () => Site::query()->findOrFail($ids[0])->update(['workspace_id' => $garage->id]), 3),
        fn () => DB::transaction(fn () => Site::query()->findOrFail($ids[1])->update(['workspace_id' => $his->id]), 3),
        fn () => Site::query()->findOrFail($ids[2])->delete(),
        fn () => Site::query()->findOrFail($ids[3])->forceDelete(),
        fn () => $switch->switchOff($this->olga, Site::query()->findOrFail($ids[4])),
        fn () => $switch->switchOn($this->olga, Site::query()->findOrFail($ids[11])),
        fn () => $switch->switchOff($this->olga, $garage),
        fn () => $switch->switchOn($this->olga, $garage),
        fn () => workspaces()->transfer($this->olga, $this->bakery, $row),
    ]);

    $refusals = ['ok', LimitReached::class, ValidationException::class, AuthorizationException::class, ModelNotFoundException::class];
    expect(array_values(array_diff($results, $refusals)))->toBe([]);

    foreach ([[$this->olga, 5], [$adi, 100]] as [$owner, $limit]) {
        $active = fn (): array => DB::table('sites')->whereIn('workspace_id', DB::table('saas_workspaces')->where('owner_id', $owner->id)->select('id'))
            ->whereNull('deleted_at')->whereNull('inactive_reason')->orderBy('id')->pluck('id')->all();
        expect(count($active()))->toBeLessThanOrEqual($limit);
        Reconcile::owner($owner->id); // fills the place someone's switchOff() left on purpose
        $after = $active();
        Reconcile::owner($owner->id);
        expect(count($after))->toBeLessThanOrEqual($limit)->and($active())->toBe($after);
    }
});

it('works from what is there now, inside a transaction that read before', function () {
    ($this->import)(1);

    DB::transaction(function (): void {
        Site::query()->count();
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        DB::connection('second')->table('sites')->insert([['name' => 'A', 'workspace_id' => $this->bakery->id], ['name' => 'B', 'workspace_id' => $this->bakery->id]]);
        DB::connection('second')->table('saas_overrides')->where('user_id', $this->olga->id)->where('key', 'sites')->update(['value' => 1]);
        Reconcile::owner($this->olga->id);
    });

    expect(($this->active)())->toHaveCount(1);
});

it('brings nothing back into places taken since its transaction began', function () {
    [$waiting] = ($this->import)(1, 'limit');
    override($this->olga, 'sites', 2);

    DB::transaction(function (): void {
        Site::query()->count();
        config(['database.connections.second' => config('database.connections.'.config('database.default'))]);
        DB::connection('second')->table('sites')->insert([['name' => 'A', 'workspace_id' => $this->bakery->id], ['name' => 'B', 'workspace_id' => $this->bakery->id]]);
        Reconcile::owner($this->olga->id);
    });

    expect(($this->active)())->toHaveCount(2)->not->toContain($waiting);
});

it('can meet a deadlock beside a neighbour with nothing in use, and gets through it by trying again', function () {
    // The count locks the place after its own rows, up to the first of the next workspace.
    $mira = ($this->person)('mira');
    override($mira, 'sites', 5);
    $next = workspaces()->create($mira, 'Race next');
    ($this->import)(1);

    $results = $this->race('users', $this->olga->id, [
        ...array_fill(0, 3, fn () => DB::transaction(fn () => site('New', $this->bakery), 20)),
        ...array_fill(0, 3, fn () => DB::transaction(fn () => site('New', $next), 20)),
    ]);

    expect(array_count_values($results))->toBe(['ok' => 6]);
});
