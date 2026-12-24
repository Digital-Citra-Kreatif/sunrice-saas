<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Staff\StaffPermission;
use Sunrice\Saas\Workspaces\Role;

/*
 * The matrix of SPEC 8.2, written out by hand: IsolationTest asks more, but
 * takes who may do what from the code. "yes" is done, "no" is refused, and
 * everyone who doesn't belong to the workspace hears that it isn't there.
 */

beforeEach(function () {
    Notification::fake(); // PeopleTest is about the mails.
    settings(['freeLimits' => ['workspaces' => null, 'sites' => null]]);
    $olga = user('Olga');
    [$bakery, $empty] = [workspaces()->create($olga, 'Bakery'), workspaces()->create($olga, 'Empty')];
    [$one, $gone] = DB::transaction(fn () => [site('One', $bakery), site('Gone', $bakery)]);
    $gone->delete();

    $inside = ['member' => user('Mia'), 'workspace admin' => user('Adi'), 'owner' => $olga];
    foreach ([$bakery, $empty] as $workspace) {
        admit($inside['member'], $workspace);
        admit($inside['workspace admin'], $workspace, Role::Admin);
    }

    // Others in the bakery, and what waits there.
    $rows = ['{mel}' => admit(user('Mel'), $bakery), '{ada}' => admit(user('Ada'), $bakery, Role::Admin), '{invited}' => workspaces()->invite($olga, $bakery, 'new@example.com')->id];
    workspaces()->offer($olga, $bakery, $rows['{mel}']);

    $strangers = [
        'former member' => user('Fay'), 'former admin' => user('Fred'), 'invited' => user('Ivy'), 'other' => user('Ben'),
        'staff' => staff('Tess', ...array_column(StaffPermission::cases(), 'value')),
        'super admin' => user('Rina')->assignRole('super-admin'),
    ];
    foreach (['former member' => Role::Member, 'former admin' => Role::Admin] as $who => $role) {
        workspaces()->remove($olga, $bakery, admit($strangers[$who], $bakery, $role));
        workspaces()->remove($olga, $empty, admit($strangers[$who], $empty, $role));
    }
    $rows['{invited admin}'] = workspaces()->invite($olga, $bakery, $strangers['invited']->email, Role::Admin)->id;
    foreach ($strangers as $who => $stranger) {
        $theirs = workspaces()->create($stranger, "Of {$who}"); // So that nothing is refused for having no workspace at all.
    }

    $rows['{of another}'] = admit(user('Max'), $theirs);

    $away = ['guest' => null, 'unverified' => user('Uma'), 'locked' => user('Leo')];
    foreach (['unverified', 'locked'] as $who) {
        admit($away[$who], $bakery, Role::Admin);
        admit($away[$who], $empty, Role::Admin);
    }
    $away['unverified']->forceFill(['email_verified_at' => null])->save();
    app(AccountGuard::class)->lock($away['locked']);

    [$this->inside, $this->strangers, $this->away] = [$inside, $strangers, $away];
    [$this->bakery, $this->one] = [$bakery, $one];
    $this->ids = ['{bakery}' => $bakery->id, '{empty}' => $empty->id, '{one}' => $one->id, '{gone}' => $gone->id, ...$rows];
    $this->stored = fn (): string => (string) json_encode(array_map(fn (string $table) => DB::table($table)->orderBy('id')->get(), ['saas_workspaces', 'saas_members', 'sites']));

    /** What someone hears, and whether anything changed by it. */
    $this->ask = function ($user, string $request, array $data): string {
        [$method, $path] = explode(' ', strtr($request, $this->ids), 2);
        array_walk_recursive($data, fn (&$value) => $value = $this->ids[$value] ?? $value);
        DB::beginTransaction();
        try {
            $this->flushSession();
            app('auth')->forgetGuards();
            $user === null || $this->actingAs($user->fresh(), 'account');
            $before = ($this->stored)();
            $response = $this->call($method, "/app/{$path}", $data);
            $answer = match (true) {
                $response->isNotFound() => 'not there',
                $response->isRedirect() && Str::contains((string) $response->headers->get('Location'), '/account/') => 'away',
                $response->isForbidden(), session()->has('error'), session()->has('errors') => 'no',
                $response->isOk(), $response->isRedirect() => 'yes',
                default => "status {$response->getStatusCode()}",
            };
            $changed = ($this->stored)() !== $before;

            return $changed === ($answer === 'yes' && $method !== 'GET') ? $answer : "{$answer}, but ".($changed ? 'something changed' : 'nothing changed');
        } finally {
            DB::rollBack();
        }
    };
});

const BY_NOBODY = ['no', 'no', 'no'];
const BY_OWNER = ['no', 'no', 'yes'];
const BY_MANAGERS = ['no', 'yes', 'yes'];
const BY_EVERYONE = ['yes', 'yes', 'yes'];

it('answers each as the matrix says', function (string $request, array $data, array $active, array $siteOff, array $workspaceOff, string $stranger = 'not there') {
    $states = [
        'all in use' => [$active, fn () => null],
        'the site not in use' => [$siteOff, fn () => inactive($this->one, 'choice')],
        'the workspace not in use' => [$workspaceOff, function () {
            foreach (['{bakery}', '{empty}'] as $id) {
                DB::table('saas_workspaces')->where('id', $this->ids[$id])->update(['inactive_reason' => 'choice']);
            }
            inactive($this->one, 'workspace');
        }],
    ];
    [$heard, $expected] = [[], []];
    foreach ($states as $state => [$answers, $make]) {
        $make();
        foreach (array_combine(array_keys($this->inside), $answers) + array_fill_keys(array_keys($this->strangers), $stranger) + array_fill_keys(array_keys($this->away), 'away') as $who => $answer) {
            $expected["{$state}: {$who}"] = $answer;
            $heard["{$state}: {$who}"] = ($this->ask)(($this->inside + $this->strangers + $this->away)[$who], $request, $data);
        }
    }
    expect($heard)->toBe($expected);
})->with([
    // What is asked, with what, and who may: member, workspace admin and owner, for each state.
    'see the workspace' => ['GET workspaces/{bakery}', [], BY_EVERYONE, BY_EVERYONE, BY_EVERYONE],
    'rename it' => ['PUT workspaces/{bakery}', ['name' => 'Bread'], BY_MANAGERS, BY_MANAGERS, BY_NOBODY],
    'switch it off' => ['POST workspaces/{empty}/switch', ['on' => false], BY_OWNER, BY_OWNER, ['no', 'no', 'yes, but nothing changed']], // It is off.
    'delete it' => ['DELETE workspaces/{empty}', [], BY_OWNER, BY_OWNER, BY_OWNER],
    'invite a member' => ['POST workspaces/{bakery}/invitations', ['email' => 'nora@example.com', 'role' => 'member'], BY_MANAGERS, BY_MANAGERS, BY_NOBODY],
    'invite an admin' => ['POST workspaces/{bakery}/invitations', ['email' => 'nora@example.com', 'role' => 'admin'], BY_OWNER, BY_OWNER, BY_NOBODY],
    'invite an owner' => ['POST workspaces/{bakery}/invitations', ['email' => 'nora@example.com', 'role' => 'owner'], BY_NOBODY, BY_NOBODY, BY_NOBODY],
    'withdraw an invitation' => ['DELETE workspaces/{bakery}/people/{invited}', [], BY_MANAGERS, BY_MANAGERS, BY_MANAGERS],
    'withdraw one for an admin' => ['DELETE workspaces/{bakery}/people/{invited admin}', [], BY_OWNER, BY_OWNER, BY_OWNER],
    'raise a member' => ['PUT workspaces/{bakery}/people/{mel}', ['role' => 'admin'], BY_OWNER, BY_OWNER, BY_NOBODY],
    'make a member the owner' => ['PUT workspaces/{bakery}/people/{mel}', ['role' => 'owner'], BY_NOBODY, BY_NOBODY, BY_NOBODY],
    'lower an admin' => ['PUT workspaces/{bakery}/people/{ada}', ['role' => 'member'], BY_OWNER, BY_OWNER, BY_OWNER],
    'remove a member' => ['DELETE workspaces/{bakery}/people/{mel}', [], BY_MANAGERS, BY_MANAGERS, BY_MANAGERS],
    'remove an admin' => ['DELETE workspaces/{bakery}/people/{ada}', [], BY_OWNER, BY_OWNER, BY_OWNER],
    'remove someone of another workspace' => ['DELETE workspaces/{bakery}/people/{of another}', [], ...array_fill(0, 3, ['no', 'not there', 'not there'])],
    'leave' => ['POST workspaces/{bakery}/leave', [], ...array_fill(0, 3, ['yes', 'yes', 'no'])],
    'offer the workspace' => ['POST workspaces/{bakery}/offer', ['member' => '{ada}'], BY_OWNER, BY_OWNER, BY_OWNER],
    'offer it to who is only invited' => ['POST workspaces/{bakery}/offer', ['member' => '{invited}'], ...array_fill(0, 3, ['no', 'no', 'not there'])],
    'withdraw the offer' => ['DELETE workspaces/{bakery}/offer', [], BY_OWNER, BY_OWNER, BY_OWNER],
    'take over what is offered to another' => ['POST workspaces/{bakery}/take-over', [], ...array_fill(0, 3, ['not there', 'not there', 'not there'])],
    'open a site' => ['GET sites/{one}/edit', [], BY_EVERYONE, BY_NOBODY, BY_NOBODY],
    'edit it' => ['PUT sites/{one}', ['name' => 'Two'], BY_EVERYONE, BY_NOBODY, BY_NOBODY],
    'delete a site' => ['DELETE sites/{one}', [], BY_MANAGERS, BY_MANAGERS, BY_MANAGERS],
    'delete a few' => ['POST sites/bulk', ['action' => 'delete', 'ids' => ['{one}']], BY_MANAGERS, BY_MANAGERS, BY_MANAGERS, 'no'],
    'change a few' => ['POST sites/bulk', ['action' => 'mark', 'ids' => ['{one}']], BY_EVERYONE, BY_NOBODY, BY_NOBODY, 'no'],
    'switch a site off' => ['POST sites/{one}/actions/switch-off', [], BY_MANAGERS, BY_NOBODY, BY_NOBODY],
    'switch a site on' => ['POST sites/{one}/actions/switch-on', [], BY_NOBODY, BY_MANAGERS, BY_NOBODY],
    // The trash is for who may delete: a member doesn't hear what is in it.
    'restore a site' => ['POST sites/{gone}/restore', [], ['not there', 'yes', 'yes'], ['not there', 'yes', 'yes'], ['not there', 'no', 'no']],
    'restore a few' => ['POST sites/bulk', ['action' => 'restore', 'ids' => ['{gone}']], BY_MANAGERS, BY_MANAGERS, BY_NOBODY, 'no'],
    'delete for good' => ['DELETE sites/{gone}/force', [], ...array_fill(0, 3, ['not there', 'no', 'yes'])],
    'delete a few for good' => ['POST sites/bulk', ['action' => 'force-delete', 'ids' => ['{gone}']], BY_OWNER, BY_OWNER, BY_OWNER, 'no'],
    // Strangers have a workspace of their own, where they may, and where a new one goes whatever they send.
    'list the sites' => ['GET sites', [], BY_EVERYONE, BY_EVERYONE, BY_EVERYONE, 'yes'],
    'export the list' => ['GET sites/export', [], BY_MANAGERS, BY_MANAGERS, BY_MANAGERS, 'yes'],
    'ask for a new site' => ['GET sites/create', [], BY_MANAGERS, BY_MANAGERS, BY_NOBODY, 'yes'],
    'make a new site' => ['POST sites', ['name' => 'New', 'workspace_id' => '{bakery}'], BY_MANAGERS, BY_MANAGERS, BY_NOBODY, 'yes'],
]);
