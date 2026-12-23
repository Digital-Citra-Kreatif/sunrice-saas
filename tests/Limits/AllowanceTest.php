<?php

declare(strict_types=1);

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Settings\SettingsStore;
use Sunrice\Saas\Facades\Saas;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
});

describe('a limit', function () {
    it('is 1 workspace and 1 of each type for someone without anything', function () {
        $plan = Saas::for($this->olga);

        expect([$plan->limit('workspaces'), $plan->used('workspaces'), $plan->remaining('workspaces')])->toBe([1, 1, 0])
            ->and([$plan->limit('sites'), $plan->used('sites'), $plan->remaining('sites')])->toBe([1, 0, 1]);
    });

    it('is the override, then the free default', function () {
        settings(['freeLimits' => ['sites' => 3]]);
        expect(Saas::for($this->olga)->limit('sites'))->toBe(3);

        override($this->olga, 'sites', 7);
        expect(Saas::for($this->olga)->limit('sites'))->toBe(7)
            ->and(Saas::for($this->olga)->limit('workspaces'))->toBe(1)
            ->and(Saas::for(user('Mira'))->limit('sites'))->toBe(3);

        override($this->olga, 'sites', null);
        expect(Saas::for($this->olga)->limit('sites'))->toBeNull()
            ->and(Saas::for($this->olga)->remaining('sites'))->toBeNull();

        override($this->olga, 'sites', 0); // lower than the default is an answer too
        expect(Saas::for($this->olga)->limit('sites'))->toBe(0);
    });

    it('forgets an override from the second it expires', function () {
        $this->freezeSecond();
        override($this->olga, 'sites', 7, now()->addMinute());
        expect(Saas::for($this->olga)->limit('sites'))->toBe(7);

        $this->travel(59)->seconds();
        expect(Saas::for($this->olga)->limit('sites'))->toBe(7);

        $this->travel(1)->seconds();
        expect(Saas::for($this->olga)->limit('sites'))->toBe(1);
    });

    it('is never unlimited by mistake', function (mixed $stored, int $limit) {
        settings(['freeLimits' => ['sites' => $stored]]);

        expect(Saas::for($this->olga)->limit('sites'))->toBe($limit);
    })->with([
        ['many', 0], ['', 0], ['null', 0], [-1, 0], [1.5, 0], [[], 0], [[null], 0], [false, 0], ['99999999999999999999', 0], ['5', 5],
    ]);

    it('is the default when the settings are damaged', function (string $values) {
        settings(['freeLimits' => ['sites' => null]]);
        DB::table('sunrice_settings')->where('key', 'saas')->update(['values' => $values]);
        app(SettingsStore::class)->forget();

        expect(Saas::for($this->olga)->limit('sites'))->toBe(1);
    })->with(['not json', '{}', '{"freeLimits":null}', '{"freeLimits":"null"}', '{"freeLimits":[]}']);

    it('is 0 in an override whose value was forgotten, and needs a reason', function () {
        DB::table('saas_overrides')->insert(['user_id' => $this->olga->id, 'key' => 'sites', 'reason' => 'A test']);
        expect(Saas::for($this->olga)->limit('sites'))->toBe(0);

        DB::transaction(fn () => expect(fn () => DB::transaction(fn () => DB::table('saas_overrides')->insert(['user_id' => $this->olga->id, 'key' => 'workspaces', 'value' => null])))
            ->toThrow(QueryException::class));
    });

    it('is 0 for a key nobody declared, whatever is stored for it', function () {
        settings(['freeLimits' => ['shops' => null], 'freeFeatures' => ['sso']]);
        override($this->olga, 'shops', null);
        override($this->olga, 'sso', 1);
        $plan = Saas::for($this->olga);

        expect([$plan->limit('shops'), $plan->used('shops'), $plan->remaining('shops'), $plan->allows('sso'), $plan->allows('sites'), $plan->limit('custom_domain')])
            ->toBe([0, 0, 0, false, false, 0]);
    });

    it('is 0 for nobody, for a user that was not saved, and for something that is no user', function () {
        settings(['freeFeatures' => ['custom_domain']]);
        $claimed = app(Panel::class)->getUserModel()::make()->forceFill(['id' => $this->olga->id]);

        foreach ([null, $claimed, $this->bakery] as $nobody) {
            $plan = Saas::for($nobody);
            expect([$plan->limit('sites'), $plan->used('sites'), $plan->remaining('sites'), $plan->remaining('workspaces'), $plan->allows('custom_domain')])
                ->toBe([0, 0, 0, 0, false]);
        }
    });
});

describe('what counts', function () {
    it('is all the owner has in every workspace, active or not, but not the trash', function () {
        override($this->olga, 'workspaces', 5);
        override($this->olga, 'sites', 10);
        $garage = workspaces()->create($this->olga, 'Garage');
        site('One', $this->bakery);
        site('Two', $garage)->update(['inactive_reason' => 'choice']);
        site('Gone', $garage)->delete();
        orphan('Orphan');
        $mira = user('Mira');
        site('Hers', workspaces()->create($mira, 'Hers'));
        admit($mira, $this->bakery);
        $garage->forceFill(['inactive_reason' => 'choice'])->save();

        expect(Saas::for($this->olga)->used('sites'))->toBe(2)
            ->and(Saas::for($this->olga)->remaining('sites'))->toBe(8)
            ->and(Saas::for($this->olga)->used('workspaces'))->toBe(2)
            ->and(Saas::for($mira)->used('sites'))->toBe(1);
    });

    it('includes what a global scope of the app hides', function () {
        site('Hidden', $this->bakery);
        Site::addGlobalScope('none', fn ($query) => $query->whereRaw('1 = 0'));

        try {
            expect(Saas::for($this->olga)->used('sites'))->toBe(1);
        } finally {
            Site::clearBootedModels();
            Site::setAllGlobalScopes([]);
        }
    });

    it('is never below nothing left', function () {
        override($this->olga, 'sites', 3);
        array_map(fn (string $name) => site($name, $this->bakery), ['A', 'B', 'C']);
        override($this->olga, 'sites', 1);

        expect(Saas::for($this->olga)->remaining('sites'))->toBe(0);
    });
});

it('has room for nothing in a closed type, and the limit stays', function () {
    override($this->olga, 'sites', null);
    settings(['closedEntities' => ['sites']]);

    expect(Saas::for($this->olga)->remaining('sites'))->toBe(0)
        ->and(Saas::for($this->olga)->limit('sites'))->toBeNull();
});

it('decides a feature in one order: off for everyone, the override, the free default', function (bool $off, ?int $override, bool $free, bool $allowed) {
    settings(['disabledFeatures' => $off ? ['custom_domain'] : [], 'freeFeatures' => $free ? ['custom_domain'] : []]);
    $override === null || override($this->olga, 'custom_domain', $override);

    expect(Saas::for($this->olga)->allows('custom_domain'))->toBe($allowed)
        ->and(site('One', $this->bakery)->plan()->allows('custom_domain'))->toBe($allowed);
})->with([
    'nothing' => [false, null, false, false],
    'free' => [false, null, true, true],
    'given' => [false, 1, false, true],
    'taken away' => [false, 0, true, false],
    'a number that is no yes' => [false, 2, true, false],
    'off, and free' => [true, null, true, false],
    'off, and given' => [true, 1, true, false],
]);

it('does not read "unlimited" as a yes for a feature', function () {
    override($this->olga, 'custom_domain', null);

    expect(Saas::for($this->olga)->allows('custom_domain'))->toBeFalse();
});

it('asks for the owner, not for whoever is signed in', function () {
    override($this->olga, 'custom_domain', 1);
    $mira = user('Mira');
    admit($mira, $this->bakery);
    $this->actingAs($mira);
    $site = site('One', $this->bakery);

    expect($site->plan()->allows('custom_domain'))->toBeTrue()
        ->and($site->plan()->remaining('sites'))->toBe(0)
        ->and(Saas::for($mira)->allows('custom_domain'))->toBeFalse()
        ->and(orphan('Orphan')->plan()->allows('custom_domain'))->toBeFalse();
});

it('refuses a declaration that would be read wrongly', function (Closure $declare) {
    expect($declare)->toThrow(InvalidArgumentException::class);
})->with([
    'a feature named as a type' => [fn () => Saas::feature('sites')],
    'a type named as a feature' => [fn () => Saas::entity('custom_domain', Site::class)],
    'a type twice' => [fn () => Saas::entity('sites', Site::class)],
    'workspaces' => [fn () => Saas::feature('workspaces')],
    'grace days' => [fn () => Saas::entity('grace_days', Site::class)],
    'only another case' => [fn () => Saas::feature('Sites')],
    'longer than the column' => [fn () => Saas::feature(str_repeat('a', 65))],
    'a line break' => [fn () => Saas::feature("sso\n")],
    'no workspace trait' => [fn () => Saas::entity('users', User::class)],
]);
