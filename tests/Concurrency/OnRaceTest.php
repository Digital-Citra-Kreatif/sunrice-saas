<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;

it('gives everything to one workspace when it runs three times at once, while staff go on working', function () {
    config(['sunrice-saas.multi_tenant' => false]);
    $olga = user('olga', ['email' => 'olga@race.example.com']);
    DB::table('sites')->insert(array_map(fn (int $i): array => ['name' => "S{$i}"], range(1, 3000)));
    $ids = DB::table('sites')->orderBy('id')->pluck('id')->all();

    $on = fn () => Artisan::call('saas:on', ['--owner' => 'olga@race.example.com']) === 0 || throw new RuntimeException(Artisan::output());
    $results = $this->race('users', $olga->id, [
        $on, $on, $on,
        ...array_map(fn (int $i) => fn () => Site::query()->create(['name' => "New {$i}"]), range(1, 5)),
        ...array_map(fn (int $i) => fn () => Site::query()->findOrFail($ids[$i])->update(['name' => 'Renamed']), [0, 1500, 2999]),
        fn () => Site::query()->findOrFail($ids[10])->delete(),
        fn () => Site::query()->findOrFail($ids[2000])->forceDelete(),
    ]);
    $on(); // for what was added meanwhile

    $workspace = Workspace::query()->where('owner_id', $olga->id)->sole();
    expect(array_count_values($results))->toBe(['ok' => 13])
        ->and(Site::query()->withTrashed()->whereNull('workspace_id')->count())->toBe(0)
        ->and(Site::query()->withTrashed()->where('workspace_id', $workspace->id)->count())->toBe(3004)
        ->and(Site::query()->where('name', 'Renamed')->count())->toBe(3)
        ->and(DB::table('saas_overrides')->where('user_id', $olga->id)->pluck('key')->all())->toBe(['sites']);
});
