<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Sunrice\Account\Profiles\Actions\AnonymizeAccount;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\ActivationChanged;
use Sunrice\Saas\Limits\Reconcile;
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

it('leaves alone what happens to accounts', function () {
    $olga = user('Olga');
    DB::table('saas_workspaces')->insert(['owner_id' => $olga->id, 'name' => 'Bakery', 'slug' => 'bakery']);
    DB::table('saas_invoice_details')->insert(['user_id' => $olga->id, 'name' => 'Olga', 'address' => 'Jalan Roti 1', 'tax_number' => '']);
    $olga->update(['email' => 'new@example.com']);
    expect($olga->fresh()->email_verified_at)->not->toBeNull()
        ->and(app(AnonymizeAccount::class)->handle($olga->fresh()))->toBeTrue()
        ->and(DB::table('saas_invoice_details')->count())->toBe(0); // That goes in any mode.
});

it('has in use what limits had switched off, and leaves off what someone did', function () {
    $olga = user('Olga');
    foreach ([null, 'limit', 'workspace', 'choice', 'staff'] as $reason) {
        inactive(Site::query()->create(['name' => $reason ?? 'on']), $reason);
    }
    Event::fake([ActivationChanged::class]);
    Reconcile::owner($olga->id);

    expect(Site::query()->active()->pluck('name')->all())->toBe(['on', 'limit', 'workspace'])
        ->and(Site::query()->get()->filter->isActive()->pluck('name')->all())->toBe(['on', 'limit', 'workspace'])
        ->and(Site::query()->where('name', 'choice')->first()->update(['inactive_reason' => null]))->toBeTrue(); // no rules here
    Event::assertNothingDispatched();
});
