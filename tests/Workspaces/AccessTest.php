<?php

declare(strict_types=1);

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\Site;
use Workbench\App\Models\User;

/** The rule word for word, asked of every workspace: slow, and easy to check by reading. */
function reachedByTheRule(User $user, array $roles, array $only): array
{
    return DB::table('saas_workspaces as reached')
        ->whereExists(Access::person($user)->toBase())
        ->where(function (Builder $any) use ($user, $roles): void {
            $any->whereRaw('1 = 0');
            foreach ($roles as $role) {
                $role === Role::Owner
                    ? $any->orWhere('reached.owner_id', $user->id)
                    : $any->orWhereExists(fn (Builder $members) => $members->from('saas_members as membership')
                        ->whereColumn('membership.workspace_id', 'reached.id')
                        ->where('membership.user_id', $user->id)
                        ->where('membership.role', $role->value));
            }
        })
        ->when($only !== [], fn (Builder $query) => $query->whereIn('reached.id', count(array_unique($only)) === 1 ? $only : []))
        ->orderBy('reached.id')->pluck('reached.id')->all();
}

it('reaches what the rule says, for anybody, with any roles and in any scope', function (int $seed) {
    mt_srand($seed); // The same people every run.
    $people = array_map(fn (int $i): User => user("Person {$i}"), range(1, 16));
    $one = fn (array $of): mixed => $of[mt_rand(0, count($of) - 1)];
    $workspaces = [];
    foreach (range(1, 20) as $i) {
        $workspaces[] = $workspace = Workspace::open($one($people)->id, "Workspace {$i}");
        inactive($workspace, $one([null, null, 'limit']));
        mt_rand(0, 2) === 0 && $workspace->handOver($one($people)->id);
        foreach (range(1, 5) as $n) {
            // Also the owner's own row, one that says "owner", and invitations: none of them makes an owner or a member.
            $who = mt_rand(0, 4) === 0 ? ['email' => "{$n}@example.com"] : ['user_id' => $one($people)->id];
            DB::table('saas_members')->insertOrIgnore(['workspace_id' => $workspace->id, 'role' => $one(['member', 'member', 'admin', 'admin', 'owner']), ...$who]);
        }
        mt_rand(0, 2) === 0 && Member::query()->where('workspace_id', $workspace->id)->limit(1)->delete();
    }
    app(AccountGuard::class)->lock($people[0]);
    $people[1]->update(['email_verified_at' => null]);

    $reached = 0;
    [$first, $second] = [$workspaces[0]->id, $workspaces[1]->id];
    foreach ($people as $person) {
        foreach ([[], [Role::Member], [Role::Admin], [Role::Owner], [Role::Member, Role::Admin], [Role::Owner, Role::Member], [Role::Admin, Role::Owner], Role::cases()] as $roles) {
            $ask = fn (): array => Access::workspaces($person, $roles)->orderBy('reached.id')->pluck('id')->all();
            expect($all = $ask())->toBe(reachedByTheRule($person, $roles, []))
                ->and(Saas::only($first, null, $ask))->toBe(reachedByTheRule($person, $roles, [$first]))
                ->and(Saas::only($first, null, fn () => Saas::only($second, null, $ask)))->toBe([]);
            $roles === [] || in_array($person, [$people[0], $people[1]], true) ? expect($all)->toBe([]) : $reached += count($all);
        }
    }
    expect($reached)->toBeGreaterThan(100);
})->with([1, 2]);

it('finds the workspaces of a person by index, and never goes through all of them', function () {
    $ana = user('Ana');
    foreach ([Workspace::query(), Member::query(), Site::query()] as $query) {
        $query->accessibleTo($ana);
        $plan = implode("\n", array_column(DB::select('explain query plan '.$query->toSql(), $query->getBindings()), 'detail'));
        expect($plan)->toContain('SEARCH saas_workspaces')->not->toMatch('/^SCAN (saas_|sites)/m');
    }
})->skip(fn (): bool => DB::getDriverName() !== 'sqlite', 'MySQL chooses by the number of rows, and here are few.');
