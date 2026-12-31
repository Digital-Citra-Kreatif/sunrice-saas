<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Activation;
use Sunrice\Saas\Limits\ActivationChanged;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/** What each change does: tests/Staff/GateTest.php is about who may make it. */
beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => 3, 'sites' => 3]]);
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->sites = array_map(fn (string $name): Site => site($name, $this->bakery), ['One', 'Two', 'Three']);
    $this->rina = staff('Rina', 'saas.customers.view', 'saas.customers.overrides', 'saas.workspaces.view', 'saas.workspaces.update', 'saas.workspaces.transfer');
    $this->actingAs($this->rina);
    $this->limits = "/admin/saas/customers/{$this->olga->id}/limits";
    $this->form = ['key' => 'sites', 'to' => 'number', 'value' => 5, 'until' => null, 'reason' => 'A favour'];
});

/** The reason why each site is not in use, by name. */
function whyOff(): array
{
    return Site::query()->orderBy('id')->pluck('inactive_reason', 'name')->all();
}

/** Compare it with toEqual(): MySQL keeps the keys of JSON in an order of its own. */
function lastLine(): array
{
    $line = Activity::query()->latest('id')->firstOrFail();

    return [$line->user_name, $line->action, $line->subject_label, $line->properties['values'], $line->note()];
}

describe('a limit of their own', function () {
    it('gives a number, no limit, or takes it back, and writes down both values', function () {
        $this->post($this->limits, $this->form)->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->limit('sites'))->toBe(5)
            ->and(lastLine())->toEqual(['Rina', 'changed the limits of', 'Olga', ['sites' => ['from' => 'the default', 'to' => '5 without an end']], 'A favour'])
            ->and((array) DB::table('saas_overrides')->first(['reason', 'created_by', 'expires_at']))->toBe(['reason' => 'A favour', 'created_by' => $this->rina->id, 'expires_at' => null]);

        $this->post($this->limits, [...$this->form, 'to' => 'unlimited', 'until' => '2027-03-01', 'reason' => 'A test for a month'])->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->limit('sites'))->toBeNull()
            ->and(lastLine()[3])->toEqual(['sites' => ['from' => '5 without an end', 'to' => 'unlimited until 2027-03-01']]);

        $this->post($this->limits, [...$this->form, 'to' => 'default', 'reason' => 'It is over'])->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->limit('sites'))->toBe(3)
            ->and(DB::table('saas_overrides')->count())->toBe(0)
            ->and(lastLine()[3])->toEqual(['sites' => ['from' => 'unlimited until 2027-03-01', 'to' => 'the default']]);
    });

    it('never takes a field that is empty or missing for unlimited or without an end', function (array $form) {
        $this->post($this->limits, [...$this->form, ...$form])->assertSessionHasErrors();
        expect(DB::table('saas_overrides')->count())->toBe(0);
    })->with([
        'no number' => [['value' => null]], 'an empty number' => [['value' => '']], 'a word' => [['value' => 'unlimited']], 'below zero' => [['value' => -1]],
        'a fraction' => [['value' => 1.5]], 'text' => [['value' => '5']], 'far too many' => [['value' => 10 ** 12]], 'a list' => [['value' => [5]]],
        'no choice' => [['to' => null]], 'another choice' => [['to' => 'infinite']], 'a feature\'s choice' => [['to' => 'on']],
        'nothing declared' => [['key' => 'castles']], 'a key as a list' => [['key' => ['sites']]], 'a number for a feature' => [['key' => 'custom_domain']],
        'an end in the past' => [['until' => '2020-01-01']], 'an end that is no day' => [['until' => 'soon']], 'an end the database cannot keep' => [['until' => '2099-01-01']],
    ]);

    it('asks until when, or that there is no end', function () {
        $this->post($this->limits, array_diff_key($this->form, ['until' => 1]))->assertSessionHasErrors('until');
    });

    it('counts until the end of the last day where the staff are, and not a second longer', function () {
        config(['sunrice-admin.timezone' => 'Asia/Jakarta']);
        $this->travelTo('2027-01-10 12:00:00');
        $this->post($this->limits, [...$this->form, 'until' => '2027-01-31'])->assertSessionHasNoErrors();

        $this->travelTo('2027-01-31 16:59:58');
        expect(Saas::for($this->olga)->limit('sites'))->toBe(5);
        $this->get("/admin/saas/customers/{$this->olga->id}")->assertInertia(fn ($page) => $page->where('limits.1.own.until', '2027-01-31'));

        $this->travelTo('2027-01-31 16:59:59');
        expect(Saas::for($this->olga)->limit('sites'))->toBe(3);
        $this->get("/admin/saas/customers/{$this->olga->id}")->assertInertia(fn ($page) => $page->where('limits.1.own', null)->where('limits.1.limit', 3));
        $this->get('/admin/saas/customers?show=own')->assertInertia(fn ($page) => $page->where('customers.total', 0));
    });

    it('says what becomes inactive, and does it only when that was seen', function () {
        $form = [...$this->form, 'value' => 1];
        $this->postJson($this->limits.'/impact', $form)->assertExactJson(['sites' => 2]);

        foreach ([[], ['confirmed' => null], ['confirmed' => ['sites' => 1]], ['confirmed' => ['workspaces' => 9]], ['confirmed' => 'yes'], ['confirmed' => ['sites' => 'all']]] as $seen) {
            $this->post($this->limits, [...$form, ...$seen])->assertSessionHasErrors('confirmed');
        }
        expect(whyOff())->toBe(['One' => null, 'Two' => null, 'Three' => null])
            ->and(DB::table('saas_overrides')->count() + Activity::query()->where('subject_type', 'customer')->count())->toBe(0);

        $this->post($this->limits, [...$form, 'confirmed' => ['sites' => 2]])->assertSessionHasNoErrors();
        expect(whyOff())->toBe(['One' => null, 'Two' => 'limit', 'Three' => 'limit']);

        $this->post($this->limits, [...$this->form, 'value' => 3])->assertSessionHasNoErrors();
        expect(whyOff())->toBe(['One' => null, 'Two' => null, 'Three' => null]);
    });

    it('counts what is in a workspace that goes', function () {
        workspaces()->create($this->olga, 'Second');
        $form = [...$this->form, 'key' => 'workspaces', 'value' => 0];
        $this->postJson($this->limits.'/impact', $form)->assertExactJson(['workspaces' => 2, 'sites' => 3]);
        $this->post($this->limits, [...$form, 'confirmed' => ['workspaces' => 2]])->assertSessionHasErrors('confirmed');
        $this->post($this->limits, [...$form, 'confirmed' => ['workspaces' => 2, 'sites' => 3]])->assertSessionHasNoErrors();
        expect(array_unique(array_values(whyOff())))->toBe(['workspace']);
    });

    it('turns a feature on and off for one, unless it is off for everyone', function () {
        $form = ['key' => 'custom_domain', 'to' => 'on', 'until' => null, 'reason' => 'A favour'];
        $this->post($this->limits, $form)->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->allows('custom_domain'))->toBeTrue();

        settings(['disabledFeatures' => ['custom_domain']]);
        expect(Saas::for($this->olga)->allows('custom_domain'))->toBeFalse();
        $this->get("/admin/saas/customers/{$this->olga->id}")->assertInertia(fn ($page) => $page->where('features.0.on', false)->where('features.0.off', true)->where('features.0.own.value', 1));

        settings(['disabledFeatures' => [], 'freeFeatures' => ['custom_domain']]);
        $this->post($this->limits, [...$form, 'to' => 'off'])->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->allows('custom_domain'))->toBeFalse();
    });

    it('leaves limits alone when it is about a feature, also one that expired', function () {
        override($this->olga, 'sites', 1, now()->subMinute());
        settings(['freeLimits' => ['workspaces' => 3, 'sites' => 2]]);
        $form = ['key' => 'custom_domain', 'to' => 'on', 'until' => null, 'reason' => 'A favour'];

        expect($this->postJson("{$this->limits}/impact", $form)->json())->toBe([]);
        $this->post($this->limits, $form)->assertSessionHasNoErrors();
        expect(Saas::for($this->olga)->allows('custom_domain'))->toBeTrue()->and(array_filter(whyOff()))->toBe([]);
    });

    it('is not saved again when nothing is different', function () {
        $this->post($this->limits, [...$this->form, 'to' => 'default'])->assertSessionHasErrors('to');
        $this->post($this->limits, $this->form)->assertSessionHasNoErrors();
        $this->post($this->limits, $this->form)->assertSessionHasErrors('to');
        expect(Activity::query()->where('subject_type', 'customer')->count())->toBe(1);
    });

    it('is about customers: a colleague without a workspace is not there', function () {
        $colleague = staff('Nina');
        $this->get("/admin/saas/customers/{$colleague->id}")->assertNotFound();
        $this->post("/admin/saas/customers/{$colleague->id}/limits", $this->form)->assertNotFound();
        $this->post('/admin/saas/customers/999999/limits', $this->form)->assertNotFound();
    });
});

describe('switching off and on', function () {
    beforeEach(function () {
        $this->switch = "/admin/saas/workspaces/{$this->bakery->id}/switch";
        $this->switchSite = fn (Site $site): string => "/admin/saas/workspaces/{$site->workspace_id}/sites/{$site->id}/switch";
    });

    it('takes a workspace out of use with what is in it, and the customer cannot undo it', function () {
        Event::fake([ActivationChanged::class]);
        $this->post($this->switch, ['on' => false, 'reason' => 'Spam'])->assertSessionHasNoErrors();
        expect($this->bakery->refresh()->inactive_reason)->toBe('staff')
            ->and(array_unique(array_values(whyOff())))->toBe(['workspace'])
            ->and(lastLine())->toEqual(['Rina', 'switched off', 'Bakery', ['state' => ['from' => 'In use', 'to' => 'Switched off by staff']], 'Spam']);
        Event::assertDispatchedTimes(ActivationChanged::class, 4);

        expect(fn () => app(Activation::class)->switchOn($this->olga, $this->bakery))->toThrow(ValidationException::class, 'Our staff switched this off');
        app(Activation::class)->switchOff($this->olga, $this->bakery);
        expect($this->bakery->refresh()->inactive_reason)->toBe('staff');

        $this->post($this->switch, ['on' => true, 'reason' => 'Sorted out'])->assertSessionHasNoErrors();
        expect($this->bakery->refresh()->inactive_reason)->toBeNull()
            ->and(whyOff())->toBe(['One' => null, 'Two' => null, 'Three' => null]);
    });

    it('takes one entity out of use', function () {
        $this->post(($this->switchSite)($this->sites[1]), ['on' => false, 'reason' => 'Spam'])->assertSessionHasNoErrors();
        expect(whyOff())->toBe(['One' => null, 'Two' => 'staff', 'Three' => null])
            ->and(fn () => app(Activation::class)->switchOn($this->olga, $this->sites[1]))->toThrow(ValidationException::class);

        $this->post(($this->switchSite)($this->sites[1]), ['on' => true, 'reason' => 'Sorted out'])->assertSessionHasNoErrors();
        expect(whyOff()['Two'])->toBeNull();
    });

    it('gives no place that there is no room for', function () {
        inactive($this->sites[0], 'staff');
        settings(['freeLimits' => ['workspaces' => 3, 'sites' => 2]]);
        $this->post(($this->switchSite)($this->sites[0]), ['on' => true, 'reason' => 'Sorted out'])
            ->assertSessionHasNoErrors()->assertSessionHas('success', 'No longer switched off by staff. It comes back when the owner has room for it.');
        expect(whyOff())->toBe(['One' => 'limit', 'Two' => null, 'Three' => null]);
    });

    it('waits for its workspace when that is not in use', function () {
        inactive($this->bakery, 'staff');
        inactive($this->sites[0], 'staff');
        $this->post(($this->switchSite)($this->sites[0]), ['on' => true, 'reason' => 'Sorted out'])->assertSessionHasNoErrors();
        expect(whyOff()['One'])->toBe('workspace');
    });

    it('stays off when limits had taken it, and undoes only what staff did', function () {
        inactive($this->sites[0], 'limit');
        inactive($this->sites[1], 'choice');
        $this->post(($this->switchSite)($this->sites[1]), ['on' => true, 'reason' => 'They asked'])->assertSessionHasErrors('reason');
        $this->post(($this->switchSite)($this->sites[0]), ['on' => false, 'reason' => 'Spam'])->assertSessionHasNoErrors();
        $this->post(($this->switchSite)($this->sites[0]), ['on' => false, 'reason' => 'Spam'])->assertSessionHasErrors('reason');
        expect(whyOff())->toBe(['One' => 'staff', 'Two' => 'choice', 'Three' => null]);
    });

    it('finds an entity in its own workspace only', function () {
        $other = workspaces()->create(user('Ben'), 'Second');
        foreach (["workspaces/{$other->id}/sites/{$this->sites[0]->id}", "workspaces/{$this->bakery->id}/castles/1", "workspaces/{$this->bakery->id}/sites/999999", 'workspaces/999999'] as $url) {
            $this->post("/admin/saas/{$url}/switch", ['on' => false, 'reason' => 'Spam'])->assertNotFound();
        }
        foreach ([['on' => 'false'], ['on' => null], ['on' => 2], []] as $form) {
            $this->post($this->switch, ['reason' => 'Spam', ...$form])->assertSessionHasErrors('on');
        }
        expect(array_filter(whyOff()))->toBe([]);
    });
});

describe('a new owner', function () {
    beforeEach(function () {
        $this->ben = user('Ben');
        $this->transfer = "/admin/saas/workspaces/{$this->bakery->id}/transfer";
    });

    it('needn\'t be in it, and the one before stays as a workspace admin', function () {
        admit($this->ben, $this->bakery);
        $this->post($this->transfer, ['email' => ' BEN@example.com ', 'reason' => 'Sold'])->assertSessionHasNoErrors();
        expect($this->bakery->refresh()->owner_id)->toBe($this->ben->id)
            ->and($this->bakery->members()->get()->map(fn ($member) => [$member->user_id, $member->role->value])->all())->toBe([[$this->olga->id, 'admin']])
            ->and(lastLine())->toEqual(['Rina', 'transferred', 'Bakery', ['owner' => ['from' => 'Olga', 'to' => 'Ben']], 'Sold']);

        $this->post($this->transfer, ['email' => 'olga@example.com', 'reason' => 'Bought back'])->assertSessionHasNoErrors();
        expect($this->bakery->refresh()->owner_id)->toBe($this->olga->id);
    });

    it('gets what they have no room for too, and it becomes inactive once that was seen', function () {
        override($this->ben, 'sites', 1);
        $this->postJson($this->transfer.'/impact', ['email' => 'ben@example.com'])->assertExactJson(['sites' => 2]);
        $this->post($this->transfer, ['email' => 'ben@example.com', 'reason' => 'Sold'])->assertSessionHasErrors('confirmed');
        expect($this->bakery->refresh()->owner_id)->toBe($this->olga->id);

        $this->post($this->transfer, ['email' => 'ben@example.com', 'reason' => 'Sold', 'confirmed' => ['sites' => 2]])->assertSessionHasNoErrors();
        expect(whyOff())->toBe(['One' => null, 'Two' => 'limit', 'Three' => 'limit']);
    });

    it('is someone with a verified account that is not locked', function () {
        user('New', ['email_verified_at' => null]);
        user('Lou');
        app(AccountGuard::class)->lock(User::query()->firstWhere('email', 'lou@example.com'));
        foreach (['new@example.com', 'lou@example.com', 'nobody@example.com', 'olga@example.com', '%', '', null, ['ben@example.com']] as $email) {
            $this->post($this->transfer, ['email' => $email, 'reason' => 'Sold'])->assertSessionHasErrors('email');
        }
        expect($this->bakery->refresh()->owner_id)->toBe($this->olga->id);
    });
});

it('gives the bounds of an end date in words', function () {
    $this->travelTo('2027-01-10 10:00');
    foreach (['2027-01-09' => 'Choose today or a later date.', '2037-01-10' => 'Choose a date before 10 Jan 2037.', 'soon' => 'Choose a valid date.'] as $until => $message) {
        $this->post($this->limits, [...$this->form, 'until' => $until])->assertSessionHasErrors(['until' => $message]);
    }
});
