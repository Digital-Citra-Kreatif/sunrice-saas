<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Facades\Saas;
use Workbench\App\Models\Site;

it('saves entities without limits, workspaces or a transaction', function () {
    settings(['freeLimits' => ['sites' => 0], 'closedEntities' => ['sites']]); // left from when it was multi-tenant
    DB::rollBack(); // the test's own

    try {
        [$first, $second] = [Site::query()->create(['name' => 'One']), Site::query()->create(['name' => 'Two'])];
        $first->update(['name' => 'Renamed']);
        $first->delete();
        $first->restore();
        expect(Site::query()->pluck('name')->all())->toBe(['Renamed', 'Two']);
    } finally {
        Site::query()->withTrashed()->forceDelete();
        DB::beginTransaction();
    }
});

it('allows everything the owner of an entity could buy', function () {
    settings(['freeLimits' => ['sites' => 0], 'closedEntities' => ['sites'], 'disabledFeatures' => ['custom_domain']]);
    override(user('Olga'), 'sites', 0);
    $plans = [Saas::for(null), Saas::for(user('Mira')), Site::query()->create(['name' => 'One'])->plan()];

    foreach ($plans as $plan) {
        expect([$plan->limit('sites'), $plan->remaining('sites'), $plan->limit('workspaces'), $plan->allows('custom_domain')])->toBe([null, null, null, true]);
    }
});
