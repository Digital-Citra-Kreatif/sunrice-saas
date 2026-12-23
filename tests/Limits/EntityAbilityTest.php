<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\BelongsToWorkspace;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\EntityAbility;
use Sunrice\Saas\Workspaces\Role;
use Workbench\App\Models\Site;

/** The same without a trash. */
final class LastingSite extends Model
{
    use BelongsToWorkspace;

    protected $table = 'sites';

    protected $guarded = [];
}

beforeEach(function () {
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->people = ['member' => user('Mira'), 'admin' => user('Adi'), 'owner' => $this->olga];
    admit($this->people['member'], $this->bakery);
    admit($this->people['admin'], $this->bakery, Role::Admin);
    $this->site = site('One', $this->bakery);
});

/** SPEC 8.2: who may, then whether in an inactive workspace, then whether an inactive entity. */
$matrix = [
    'view' => [['member', 'admin', 'owner'], true, true],
    'update' => [['member', 'admin', 'owner'], false, false],
    'create' => [['admin', 'owner'], false, true],
    'delete' => [['admin', 'owner'], true, true],
    'export' => [['admin', 'owner'], true, true],
    'force_delete' => [['owner'], true, true],
    'move' => [['owner'], false, false],
];

it('has a row for every ability', function () use ($matrix) {
    expect(array_column(EntityAbility::cases(), 'value'))->toEqualCanonicalizing(array_keys($matrix));
});

it('allows and refuses every cell', function (string $ability, array $who, bool $inInactiveWorkspace, bool $whenInactive) {
    $ability = EntityAbility::from($ability);
    $check = function (bool $workspace, bool $entity) use ($ability, $who): void {
        foreach ($this->people as $role => $person) {
            expect($this->bakery->allowsEntity($person, 'sites', $ability))->toBe($workspace && in_array($role, $who, true), "{$role}, in the workspace")
                ->and($this->site->allows($person, $ability))->toBe($workspace && $entity && in_array($role, $who, true), "{$role}, on the site");
        }
    };

    $check(true, true);

    inactive($this->site, 'choice');
    $check(true, $whenInactive);

    inactive($this->site, null);
    inactive($this->bakery, 'choice');
    $check($inInactiveWorkspace, true);
})->with(array_map(fn (string $ability, array $row): array => [$ability, ...$row], array_keys($matrix), $matrix));

it('leaves deleting to the owner when there is no trash, whatever the app declares', function () {
    Saas::entity('lasting', LastingSite::class, 'Lasting', member: ['view', 'delete']);
    settings(['freeLimits' => ['lasting' => null]]);
    $site = DB::transaction(fn () => LastingSite::query()->create(['name' => 'Two', 'workspace_id' => $this->bakery->id]));
    foreach ($this->people as $role => $person) {
        expect($site->allows($person, EntityAbility::Delete))->toBe($role === 'owner', $role)
            ->and($this->bakery->allowsEntity($person, 'lasting', EntityAbility::Delete))->toBe($role === 'owner', $role);
    }
});

it('allows nothing to anyone else', function () {
    $superAdmin = user('Sari')->assignRole('super-admin');
    $unverified = user('Una');
    admit($unverified, $this->bakery, Role::Admin);
    $unverified->update(['email_verified_at' => null]);
    $locked = user('Lock');
    admit($locked, $this->bakery, Role::Admin);
    app(AccountGuard::class)->lock($locked);
    $former = user('Former');
    workspaces()->remove($this->olga, $this->bakery, admit($former, $this->bakery, Role::Admin));
    $other = user('Other');
    workspaces()->create($other, 'Other');

    foreach ([null, $superAdmin, $unverified, $locked, $former, $other] as $person) {
        foreach (EntityAbility::cases() as $ability) {
            expect($this->site->allows($person, $ability))->toBeFalse()
                ->and($this->bakery->allowsEntity($person, 'sites', $ability))->toBeFalse();
        }
    }
});

it('believes the database, not the model it is asked on', function () {
    $mira = $this->people['member'];
    $hers = workspaces()->create($mira, 'Hers');
    $this->site->forceFill(['workspace_id' => $hers->id])->syncOriginal();
    $this->site->setRelation('workspace', $hers);
    expect($this->site->allows($mira, EntityAbility::Delete))->toBeFalse();

    $site = $this->site->fresh();
    Site::query()->whereKey($site->id)->update(['inactive_reason' => 'staff']);
    expect($site->allows($this->olga, EntityAbility::Update))->toBeFalse();

    $site->forceDelete();
    expect($site->allows($this->olga, EntityAbility::View))->toBeFalse()
        ->and((new Site)->forceFill(['workspace_id' => $this->bakery->id])->allows($this->olga, EntityAbility::View))->toBeFalse()
        ->and(orphan('Orphan')->allows($this->olga, EntityAbility::View))->toBeFalse()
        ->and($this->bakery->allowsEntity($this->olga, 'shops', EntityAbility::View))->toBeFalse();
});

describe('what members may do', function () {
    /** Another type on the same table, with this list. */
    $declare = function (array $member): Site {
        $model = new class extends Site
        {
            protected $table = 'sites';
        };
        Saas::entity('shops', $model::class, 'Shops', $member);

        return $model;
    };

    it('is lengthened by the app on purpose', function () use ($declare) {
        $shop = $declare(['view', 'update', 'create', 'delete', 'export'])->newQuery()->find($this->site->id);
        $mira = $this->people['member'];

        foreach (EntityAbility::cases() as $ability) {
            expect($shop->allows($mira, $ability))->toBe(! in_array($ability, [EntityAbility::ForceDelete, EntityAbility::Move], true));
        }
        expect($this->site->allows($mira, EntityAbility::Delete))->toBeFalse(); // the other type keeps its own list
    });

    it('is shortened to seeing', function () use ($declare) {
        $shop = $declare(['view'])->newQuery()->find($this->site->id);

        expect($shop->allows($this->people['member'], EntityAbility::View))->toBeTrue()
            ->and($shop->allows($this->people['member'], EntityAbility::Update))->toBeFalse()
            ->and($shop->allows($this->people['admin'], EntityAbility::Update))->toBeTrue();
    });

    it('is shortened to nothing: the type isn\'t there for them', function () use ($declare) {
        $shop = $declare([]);

        expect($shop->newQuery()->accessibleTo($this->people['member'])->count())->toBe(0)
            ->and($shop->newQuery()->accessibleTo($this->people['admin'])->count())->toBe(1)
            ->and($shop->newQuery()->accessibleTo($this->olga)->count())->toBe(1);
    });

    it('is never what only owners do, nor something unknown or blind', function (array $member) use ($declare) {
        expect(fn () => $declare($member))->toThrow(InvalidArgumentException::class);
    })->with([[['view', 'move']], [['view', 'force_delete']], [['view', 'everything']], [['View']], [['update']], [['delete']]]);
});
