<?php

declare(strict_types=1);

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Account\Profiles\Actions\AnonymizeAccount;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Limits\ReconcileOwners;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Staff\AccessImpact;
use Sunrice\Saas\Staff\Customers;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->sites = fn (string ...$names): array => array_map(fn (string $name): Site => site($name, $this->bakery), $names);
    $this->inUse = fn (): array => Site::query()->whereNull('inactive_reason')->orderBy('id')->pluck('name')->all();
});

it('changes nobody\'s limits when a product is edited, until their next period', function () {
    $studio = product(['workspaces' => 2, 'sites' => 3, 'custom_domain' => 1], ['monthly_price' => 150_000]);
    Subscriptions::start($this->olga->id, $studio, Interval::Month);
    ($this->sites)('One', 'Two', 'Three');

    $studio->forceFill(['name' => 'Studio 2', 'monthly_price' => 200_000, 'includes' => ['sites' => 1], 'active' => false])->save();
    ReconcileOwners::dispatch(); // as after any change of the settings
    $plan = Saas::for($this->olga);
    expect([$plan->limit('workspaces'), $plan->limit('sites'), $plan->allows('custom_domain')])->toBe([2, 3, true])
        ->and(($this->inUse)())->toBe(['One', 'Two', 'Three']);

    $this->travel(2)->months();
    expect(Saas::for($this->olga)->limit('sites'))->toBe(3); // The date alone ends nothing.

    Subscriptions::renew($this->olga->id);
    expect([$plan->limit('workspaces'), $plan->limit('sites'), $plan->allows('custom_domain')])->toBe([1, 1, false])
        ->and(($this->inUse)())->toBe(['One'])
        ->and(Site::query()->count())->toBe(3);
});

it('decides in one order: the override, the plan, the free default', function (?string $override, ?SubscriptionStatus $status, array $includes, ?int $limit) {
    settings(['freeLimits' => ['sites' => 2]]);
    $status === null || plan($this->olga, $includes, $status);
    match ($override) {
        null => null,
        'over' => override($this->olga, 'sites', 7, now()->subSecond()),
        default => override($this->olga, 'sites', $override === 'unlimited' ? null : (int) $override),
    };

    expect(Saas::for($this->olga)->limit('sites'))->toBe($limit)
        ->and($this->bakery->refresh()->owner->is($this->olga))->toBeTrue()
        ->and(Saas::for(user('Mira'))->limit('sites'))->toBe(2);
})->with([
    'nothing' => [null, null, [], 2],
    'a plan' => [null, SubscriptionStatus::Active, ['sites' => 10], 10],
    'a trial' => [null, SubscriptionStatus::Trialing, ['sites' => 10], 10],
    'in grace' => [null, SubscriptionStatus::Grace, ['sites' => 10], 10],
    'ended' => [null, SubscriptionStatus::Ended, ['sites' => 10], 2],
    'a plan with less than everyone has' => [null, SubscriptionStatus::Active, ['sites' => 0], 0],
    'an unlimited plan' => [null, SubscriptionStatus::Active, ['sites' => null], null],
    'a plan that says nothing of it' => [null, SubscriptionStatus::Active, ['workspaces' => 5], 2],
    'given, over a plan' => ['3', SubscriptionStatus::Active, ['sites' => 10], 3],
    'given, over an unlimited plan' => ['3', SubscriptionStatus::Active, ['sites' => null], 3],
    'given without a limit' => ['unlimited', SubscriptionStatus::Active, ['sites' => 10], null],
    'given until a moment ago' => ['over', SubscriptionStatus::Active, ['sites' => 10], 10],
    'given until a moment ago, and ended' => ['over', SubscriptionStatus::Ended, ['sites' => 10], 2],
]);

it('decides a feature in the same order, after "off for everyone"', function (bool $off, ?int $override, ?int $plan, bool $free, bool $allowed) {
    settings(['disabledFeatures' => $off ? ['custom_domain'] : [], 'freeFeatures' => $free ? ['custom_domain'] : []]);
    plan($this->olga, $plan === null ? [] : ['custom_domain' => $plan]);
    $override === null || override($this->olga, 'custom_domain', $override);

    expect(Saas::for($this->olga)->allows('custom_domain'))->toBe($allowed);
})->with([
    'in the plan' => [false, null, 1, false, true],
    'not in the plan, and free for others' => [false, null, 0, true, false],
    'the plan says nothing of it' => [false, null, null, true, true],
    'taken away' => [false, 0, 1, true, false],
    'given' => [false, 1, 0, false, true],
    'off for everyone, and paid for' => [true, null, 1, true, false],
]);

it('is never unlimited by mistake', function (mixed $stored, int $limit) {
    plan($this->olga, ['sites' => $stored]);
    expect(Saas::for($this->olga)->limit('sites'))->toBe($limit)
        ->and(Subscription::query()->sole()->includes)->toBe(['sites' => $limit]);

    DB::table('saas_subscriptions')->update(['includes' => json_encode(['sites' => $stored])]);
    expect(Saas::for($this->olga)->limit('sites'))->toBe($limit);
})->with([['many', 0], ['', 0], ['null', 0], [-1, 0], [1.5, 0], [[], 0], [false, 0], ['5', 5]]);

it('gives nothing for a status or a key that nobody knows', function () {
    plan($this->olga, ['sites' => 9, 'shops' => null, 'sso' => 1]);
    $plan = Saas::for($this->olga);
    expect([$plan->limit('shops'), $plan->remaining('shops'), $plan->allows('sso')])->toBe([0, 0, false]);

    DB::table('saas_subscriptions')->update(['status' => 'suspended']);
    expect($plan->limit('sites'))->toBe(1);
});

describe('whose it is', function () {
    it('counts for all the workspaces of the person, and never for who is in them', function () {
        plan($this->olga, ['workspaces' => 2, 'sites' => 2]);
        $garage = workspaces()->create($this->olga, 'Garage');
        $mira = user('Mira');
        admit($mira, $this->bakery, Role::Admin);
        site('One', $this->bakery);
        $this->actingAs($mira);
        site('Two', $garage);

        expect([$this->bakery->fresh()->owner->id, Saas::for($this->olga)->remaining('sites'), Saas::for($mira)->limit('sites'), Saas::for($mira)->limit('workspaces')])->toBe([$this->olga->id, 0, 1, 1])
            // To Mira it says nothing of numbers, or of a plan.
            ->and(fn () => site('Three', $garage))->toThrow(LimitReached::class, 'This workspace cannot take more sites. Ask its owner.');
        $this->actingAs($this->olga);
        expect(fn () => site('Three', $garage))->toThrow(LimitReached::class, 'There is no room for more. Sites: 2 of 2.');
    });

    it('stays with them when a workspace goes to someone else', function () {
        plan($this->olga, ['workspaces' => 2, 'sites' => 3]);
        workspaces()->create($this->olga, 'Garage');
        ($this->sites)('One', 'Two', 'Three');
        $mira = user('Mira');
        $rina = staff('Rina', 'saas.workspaces.transfer');

        app(StaffChanges::class)->transfer($rina, $this->bakery, ['email' => $mira->email, 'reason' => 'Sold', 'confirmed' => ['sites' => 2]]);
        expect(($this->inUse)())->toBe(['One'])
            ->and(Saas::for($this->olga)->remaining('sites'))->toBe(3);
    });

    it('is nothing in single tenant, and still there after', function () {
        plan($this->olga, ['sites' => 0]);
        $this->deploy(multiTenant: false);
        expect(Saas::for($this->olga)->limit('sites'))->toBeNull()->and(Saas::for($this->olga)->allows('custom_domain'))->toBeTrue();

        $this->deploy(multiTenant: true);
        expect(Saas::for($this->olga)->limit('sites'))->toBe(0);
    });

    it('makes somebody a customer to staff', function () {
        $colleague = staff('Rina');
        expect(Customers::query()->whereKey($colleague->id)->exists())->toBeFalse();
        plan($colleague, []);
        expect(Customers::query()->whereKey($colleague->id)->exists())->toBeTrue();
    });
});

it('fits what is in use to another plan at once, and leaves off what was switched off by hand', function () {
    plan($this->olga, ['sites' => 5]);
    [, $two] = ($this->sites)('One', 'Two', 'Three', 'Four');
    inactive($two, 'choice');

    plan($this->olga, ['sites' => 2]);
    expect(($this->inUse)())->toBe(['One', 'Three']);
    plan($this->olga, ['sites' => null]);
    expect(($this->inUse)())->toBe(['One', 'Three', 'Four']);

    Subscriptions::end($this->olga->id);
    expect(($this->inUse)())->toBe(['One'])->and(Site::query()->count())->toBe(4)
        ->and(Subscription::query()->sole()->status)->toBe(SubscriptionStatus::Ended);
    Subscriptions::end(user('Mira')->id); // has none
});

it('counts for the Access settings as it does for each person', function (?int $sites, string $feature) {
    settings(['freeLimits' => ['workspaces' => 1, 'sites' => null], 'freeFeatures' => ['custom_domain']]);
    foreach ([null, ['sites' => 2, 'custom_domain' => 1], ['sites' => 1, 'custom_domain' => 0], ['sites' => null], ['sites' => 0], []] as $i => $includes) {
        foreach ([null, SubscriptionStatus::Ended] as $status) {
            foreach ([null, 0, 1, 2] as $own) {
                $person = user("P{$i} {$own} ".($status?->value));
                $workspace = workspaces()->create($person, 'Theirs');
                DB::table('sites')->insert([['name' => 'A', 'workspace_id' => $workspace->id], ['name' => 'B', 'workspace_id' => $workspace->id]]);
                $includes === null || plan($person, $includes, $status ?? SubscriptionStatus::Active);
                $own === null || override($person, 'sites', $own);
                $own === null || override($person, 'custom_domain', (int) ($own > 0));
            }
        }
    }
    DB::table('sites')->update(['inactive_reason' => null]); // as if nobody had looked yet
    $owners = Workspace::query()->with('owner')->get()->pluck('owner');
    $had = $owners->filter(fn (User $owner): bool => Saas::for($owner)->allows('custom_domain'));
    $now = new AccessSettings;
    $new = (new AccessSettings)->fill(['freeLimits' => ['workspaces' => 1, 'sites' => $sites], 'freeFeatures' => [], 'disabledFeatures' => $feature === 'off' ? ['custom_domain'] : []]);

    $impact = AccessImpact::of($now, $new);
    settings($new->toArray());
    $over = $owners->filter(fn (User $owner): bool => Saas::for($owner)->limit('sites') !== null && Saas::for($owner)->limit('sites') < Saas::for($owner)->used('sites'));
    $lost = $had->reject(fn (User $owner): bool => Saas::for($owner)->allows('custom_domain'));

    expect($impact)->toBe(array_filter(['sites' => $sites === null ? 0 : $over->count(), 'custom_domain' => $lost->count()]))
        ->and($lost->count())->toBeGreaterThan(5);
})->with([[1, 'own'], [0, 'off'], [9, 'own'], [null, 'off']]);

it('is what they go back to when staff take away what they gave', function () {
    plan($this->olga, ['sites' => 3]);
    override($this->olga, 'sites', 9);
    ($this->sites)('One', 'Two', 'Three', 'Four');
    $rina = staff('Rina', 'saas.customers.overrides');
    $default = ['key' => 'sites', 'to' => 'default', 'reason' => 'The favour is over'];

    expect(app(StaffChanges::class)->overrideImpact($rina, $this->olga, $default))->toBe(['sites' => 1]);
    app(StaffChanges::class)->override($rina, $this->olga, [...$default, 'confirmed' => ['sites' => 1]]);
    expect(($this->inUse)())->toBe(['One', 'Two', 'Three']);
});

describe('what stays', function () {
    it('is every product that was used, also for the period to come', function () {
        [$before, $used, $next, $never] = [product(), product(), product(), product()];
        Subscriptions::start($this->olga->id, $before, Interval::Month);
        Subscriptions::start($this->olga->id, $used, Interval::Month)->forceFill(['next_product_id' => $next->id])->save();

        foreach ([$before, $used] as $product) {
            expect(fn () => $product->delete())->toThrow(ValidationException::class, 'Somebody has, had or chose this plan, so it can\'t be deleted. Stop selling it instead.');
        }
        foreach ([$used, $next] as $product) { // also around the model
            DB::transaction(fn () => expect(fn () => DB::transaction(fn () => DB::table('saas_products')->where('id', $product->id)->delete()))->toThrow(QueryException::class));
        }
        expect($never->delete())->toBeTrue()->and(Product::query()->count())->toBe(3);
    });

    it('is the account of whoever has or had a plan, and it says so', function () {
        $mira = user('Mira');
        plan($mira, [], SubscriptionStatus::Ended);

        expect(fn () => $mira->delete())->toThrow(ValidationException::class, 'Mira has a plan, or had one, and that is kept, so this account can\'t be deleted. Lock it instead.');
        DB::transaction(fn () => expect(fn () => DB::transaction(fn () => DB::table('users')->where('id', $mira->id)->delete()))->toThrow(QueryException::class));
    });

    it('ends with the personal data of who had it', function () {
        $mira = user('Mira');
        plan($mira, ['sites' => 5]);
        expect(app(AnonymizeAccount::class)->handle($mira))->toBeTrue()
            ->and(Subscription::query()->sole()->status)->toBe(SubscriptionStatus::Ended);
    });
});

it('keeps a price in the currency it was made in', function () {
    $old = product([], ['monthly_price' => 150_000]);
    config(['sunrice-saas.currency' => 'EUR']);

    expect([$old->fresh()->currency, product()->currency, $old->fresh()->monthly_price, $old->fresh()->yearly_price])->toBe(['IDR', 'EUR', 150_000, null]);
});
