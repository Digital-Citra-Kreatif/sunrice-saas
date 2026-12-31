<?php

declare(strict_types=1);

use Sunrice\Admin\Activity\Activity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Staff\Products;

/** The page "Plans": tests/Staff/GateTest.php is about who may do what there. */
beforeEach(function () {
    $this->actingAs(staff('Rina', 'saas.products.view', 'saas.products.create', 'saas.products.update', 'saas.products.delete'));
    $this->url = '/admin/saas/products';
    $this->save = fn (Product $product, array $form) => $this->put("{$this->url}/{$product->id}", productForm(['version' => Products::form($product->refresh())['version'], ...$form]));
    $this->values = fn (): array => Activity::query()->where('subject_type', 'plan')->latest('id')->firstOrFail()->properties['values'];
    $this->names = fn (): array => array_column($this->get($this->url)->inertiaProps('products.rows'), 'name');
});

it('makes one, last in the order, and writes down what it is', function () {
    product([], ['name' => 'Old', 'sort' => 4]);
    $this->post($this->url, productForm())->assertSessionHasNoErrors()->assertRedirect($this->url);

    $studio = Product::query()->firstWhere('name', 'Studio');
    expect($studio->only(['description', 'sort', 'currency', 'monthly_price', 'yearly_price', 'trial_days', 'active', 'used_at']))
        ->toBe(['description' => 'For a team', 'sort' => 5, 'currency' => config('sunrice-saas.currency'), 'monthly_price' => 100_000, 'yearly_price' => null, 'trial_days' => 0, 'active' => true, 'used_at' => null])
        ->and($studio->includes)->toEqual(['sites' => 9, 'custom_domain' => 1])
        ->and(($this->names)())->toBe(['Old', 'Studio'])
        ->and(($this->values)()['includes'])->toEqual(['from' => 'none', 'to' => 'custom_domain: on, sites: 9'])
        ->and(($this->values)()['price per month'])->toEqual(['from' => 'none', 'to' => '100000 '.$studio->currency]);
});

it('never takes a field that is empty, missing or odd for unlimited, free or sold', function (array $form, string $field) {
    $this->post($this->url, array_replace_recursive(productForm(), $form))->assertSessionHasErrors($field);
    expect(Product::query()->count())->toBe(0);
})->with([
    'no name' => [['name' => ' '], 'name'], 'a price as text' => [['monthly' => '100'], 'monthly'], 'below zero' => [['monthly' => -1], 'monthly'], 'a fraction' => [['yearly' => 1.5], 'yearly'],
    'no answer about selling' => [['active' => null], 'active'], 'no number' => [['includes' => ['sites' => ['value' => null]]], 'includes.sites.value'],
    'a number as text' => [['includes' => ['sites' => ['value' => '9']]], 'includes.sites.value'], 'no choice' => [['includes' => ['sites' => ['to' => null]]], 'includes.sites.to'],
    'a feature\'s choice' => [['includes' => ['sites' => ['to' => 'on']]], 'includes.sites.to'], 'a number for a feature' => [['includes' => ['custom_domain' => ['to' => 'number']]], 'includes.custom_domain.to'],
]);

it('has days to try it, which count for who starts from now on', function () {
    $this->post($this->url, productForm(['trial' => 14]))->assertSessionHasNoErrors();
    $studio = Product::query()->sole();
    expect($studio->trial_days)->toBe(14)->and(($this->values)()['days of trial'])->toEqual(['from' => 'none', 'to' => '14']);
    $this->get("{$this->url}/{$studio->id}/edit")->assertInertia(fn ($page) => $page->where('product.trial', 14));

    $trial = Subscriptions::trial(user('Olga')->id, $studio, Interval::Month);
    ($this->save)($studio, ['trial' => 3])->assertSessionHasNoErrors();
    expect(($this->values)()['days of trial'])->toEqual(['from' => '14', 'to' => '3'])->and($trial->refresh()->ends_at)->toEqual($trial->ends_at);
    foreach ([null, '3', -1, 1.5, 366] as $days) {
        ($this->save)($studio, ['trial' => $days])->assertSessionHasErrors('trial');
    }
});

it('asks for every price and every limit', function (string $missing) {
    $form = productForm();
    data_forget($form, $missing);
    $this->post($this->url, $form)->assertSessionHasErrors();
    expect(Product::query()->count())->toBe(0);
})->with(['monthly', 'yearly', 'trial', 'description', 'active', 'includes', 'includes.workspaces', 'includes.custom_domain']);

it('changes nobody\'s limits before their next period, and says so', function () {
    $olga = user('Olga');
    $plan = plan($olga, ['sites' => 5, 'castles' => 2]);
    $studio = Product::query()->sole();
    $this->get("{$this->url}/{$studio->id}/edit")->assertInertia(fn ($page) => $page->where('customers', 1)->where('product.includes.1.to', 'number')->where('product.includes.1.value', 5));

    ($this->save)($studio, ['includes' => ['sites' => ['to' => 'unlimited']]])->assertSessionHas('success', 'Saved. Customers who have this plan get it with their next period.');
    expect(Saas::for($olga)->limit('sites'))->toBe(5)
        // What the app doesn't declare now keeps its value.
        ->and($studio->refresh()->includes)->toEqual(['castles' => 2, 'sites' => null, 'custom_domain' => 1]);

    $this->travelTo($plan->refresh()->ends_at->addDay());
    Subscriptions::renew($olga->id);
    expect(Saas::for($olga)->limit('sites'))->toBeNull();
});

it('goes back to what everyone has', function () {
    $studio = product(['sites' => 5, 'custom_domain' => 0]);
    ($this->save)($studio, ['includes' => ['workspaces' => ['to' => 'default'], 'sites' => ['to' => 'default'], 'custom_domain' => ['to' => 'default']]])->assertSessionHasNoErrors();
    expect($studio->refresh()->includes)->toBe([])->and(($this->values)()['includes'])->toEqual(['from' => 'custom_domain: off, sites: 5', 'to' => 'the same as everyone']);
});

it('saves over nothing that was not seen, and nothing twice', function () {
    $studio = product(['sites' => 5], ['trial_days' => 14]);
    $seen = Products::form($studio->refresh())['version'];
    // Somebody gets it and it is moved: neither is in the form.
    plan(user('Olga'), []);
    $studio->forceFill(['used_at' => now(), 'sort' => 3])->save();
    $this->put("{$this->url}/{$studio->id}", productForm(['version' => $seen, 'trial' => 14]))->assertSessionHasNoErrors();
    expect($studio->refresh()->trial_days)->toBe(14);

    $this->put("{$this->url}/{$studio->id}", productForm(['version' => $seen, 'name' => 'Mine']))->assertSessionHasErrors('version');
    ($this->save)($studio, ['trial' => 14])->assertSessionHasErrors('version');
    expect($studio->refresh()->name)->toBe('Studio');
});

it('gives who comes second what the first one saved, to save over it only after they saw that', function () {
    $this->studio = product(['sites' => 5]);
    $url = "{$this->url}/{$this->studio->id}";
    $version = fn (): string => $this->get($url.'/edit')->inertiaProps('product')['version'];
    $mine = fn (string $seen) => $this->from($url)->put($url, productForm(['version' => $seen, 'name' => 'Mine']))->assertRedirect();
    $seen = $version();
    ($this->save)($this->studio, ['name' => 'Theirs']);

    $mine($seen)->assertSessionHasErrors('version');
    $newer = $version();
    ($this->save)($this->studio, ['name' => 'Of a third']);
    $mine($newer)->assertSessionHasErrors('version');
    expect($this->studio->refresh()->name)->toBe('Of a third');
    $mine($version())->assertSessionHasNoErrors();
    expect($this->studio->refresh()->name)->toBe('Mine');
});

it('stops selling one: who has it keeps it, and staff can give it to nobody else', function () {
    $plan = plan(user('Olga'), ['sites' => 5]);
    $studio = Product::query()->sole();
    ($this->save)($studio, ['active' => false])->assertSessionHasNoErrors();
    expect(($this->values)()['sold'])->toEqual(['from' => 'yes', 'to' => 'no']);

    $this->travelTo($plan->refresh()->ends_at->addDay());
    expect(Subscriptions::renew($plan->user_id)->status->value)->toBe('active');
});

it('keeps a price that customers go on with, and says how many they are', function () {
    $studio = product(['sites' => 5], ['monthly_price' => 100, 'yearly_price' => 1000]);
    $other = product([], ['name' => 'Other', 'monthly_price' => 50]);
    $give = fn (string $name, Product $product, Interval $interval, array $values = [], bool $forever = false) => Subscriptions::start(user($name)->id, $product, $interval, $forever)->forceFill($values)->save();
    $give('Ana', $studio, Interval::Month);
    $give('Ben', $other, Interval::Month, ['next_product_id' => $studio->id, 'next_interval' => Interval::Month]); // Chose it for the next period.
    $none = ['yearly' => null, 'monthly' => 100];
    $seen = fn (): array => $this->get("{$this->url}/{$studio->id}/edit")->inertiaProps('renewing');
    expect($seen())->toBe(['monthly' => 2, 'yearly' => 0]);

    ($this->save)($studio, [...$none, 'monthly' => null])->assertSessionHasErrors(['monthly' => 'Customers on this price: 2. It can\'t be emptied: without it their plan ends. To stop selling the plan, turn off "For sale". They keep it then.']);
    expect($studio->refresh()->monthly_price)->toBe(100);
    ($this->save)($studio, $none)->assertSessionHasNoErrors(); // Nobody pays by the year.
    ($this->save)($studio, ['monthly' => 0])->assertSessionHasNoErrors();
    expect($studio->refresh()->only(['monthly_price', 'yearly_price']))->toBe(['monthly_price' => 0, 'yearly_price' => null]);

    $studio->forceFill(['yearly_price' => 1000])->save();
    $give('Cas', $studio, Interval::Year);
    ($this->save)($studio, ['yearly' => null])->assertSessionHasErrors('yearly');

    // Who has no next period at this price: cancelled, without an end, over, or going to another.
    Subscription::query()->delete();
    $give('Dee', $studio, Interval::Month, ['cancelled_at' => now()]);
    $give('Eva', $studio, Interval::Month, forever: true);
    $give('Fay', $studio, Interval::Month, ['status' => 'ended']);
    $give('Gus', $studio, Interval::Month, ['next_product_id' => $other->id, 'next_interval' => Interval::Month]);
    expect($seen())->toBe(['monthly' => 0, 'yearly' => 0]);
    ($this->save)($studio, ['monthly' => null])->assertSessionHasNoErrors();
    expect($this->get("{$this->url}/create")->inertiaProps('renewing'))->toBe(['monthly' => 0, 'yearly' => 0]);
});

it('puts them in another order, only when it is about all of them', function () {
    [$a, $b, $c] = array_map(fn (string $name): int => product([], ['name' => $name])->id, ['A', 'B', 'C']);
    $this->put("{$this->url}/order", ['ids' => [$c, $a, $b]])->assertSessionHasNoErrors();
    expect(($this->names)())->toBe(['C', 'A', 'B'])->and(($this->values)())->toEqual(['order' => ['from' => 'A, B, C', 'to' => 'C, A, B']]);

    foreach ([[], [$a, $b], [$a, $b, $b], [$a, $b, $c, $c], [$a, $b, 999], ["{$a}", $b, $c], 'all'] as $ids) {
        $this->put("{$this->url}/order", ['ids' => $ids])->assertSessionHasErrors('ids');
    }
    expect(($this->names)())->toBe(['C', 'A', 'B']);
});

it('deletes only one that nobody ever had or chose', function () {
    plan(user('Olga'), ['sites' => 5]);
    $studio = Product::query()->sole();
    Subscription::query()->delete(); // Even then.
    $this->delete("{$this->url}/{$studio->id}")->assertSessionHasErrors('product');
    $new = product([], ['name' => 'New']);
    $this->delete("{$this->url}/{$new->id}")->assertSessionHasNoErrors()->assertRedirect($this->url);
    expect(($this->names)())->toBe(['Studio'])->and(($this->values)()['name'])->toEqual(['from' => 'New', 'to' => 'none']);
});

it('lists who has what, and leaves someone who may not see the list where they are', function () {
    plan(user('Olga'), ['sites' => null, 'custom_domain' => 1]);
    $this->get($this->url)->assertInertia(fn ($page) => $page->where('products.rows.0.customers', 1)->where('products.rows.0.used', true)
        ->where('products.rows.0.includes', [['label' => 'Sites', 'feature' => false, 'value' => null], ['label' => 'Custom domain', 'feature' => true, 'value' => 1]]));
    $this->actingAs(staff('Nina', 'saas.products.create'))->from("{$this->url}/create")->post($this->url, productForm())->assertRedirect("{$this->url}/create");
});

it('pages the catalogue but keeps the whole order for moves across pages', function () {
    foreach (range(1, 26) as $i) {
        product([], ['name' => "Plan {$i}"]);
    }
    $url = $this->url.'?page=2';
    $page = $this->get($url)->assertOk();
    expect($page->inertiaProps('products.from'))->toBe(26)
        ->and($page->inertiaProps('products.to'))->toBe(count($page->inertiaProps('order')));
    $this->actingAs(staff('View', 'saas.products.view'))->get($url)->assertInertia(fn ($page) => $page->where('order', []));
    $this->actingAs(staff('Other', 'saas.products.update'))->get($url)->assertForbidden();
});
