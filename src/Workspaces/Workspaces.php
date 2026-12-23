<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Limits\Reconcile;

/**
 * Everything that changes who belongs to a workspace. Each change runs in a
 * transaction that first locks the people it is about, by id, then the
 * workspace, and only then looks at who may do it. So two of them never
 * decide on the same old state, and a workspace always has one owner, who is
 * never also a member.
 *
 * Someone who doesn't belong to the workspace gets the same
 * ModelNotFoundException as for one that doesn't exist, someone who does but
 * may not do this an AuthorizationException.
 *
 * @api
 */
final class Workspaces
{
    /** It is in our mail to strangers: no web address, no control characters, and nothing that turns the text around. */
    private const NOT_IN_A_NAME = '~://|www\.|[\p{Cc}\x{202A}-\x{202E}\x{2066}-\x{2069}]~iu';

    public const INVITATION_DAYS = 7;

    public function create(?Authenticatable $owner, string $name): Workspace
    {
        return DB::transaction(function () use ($owner, $name): Workspace {
            $person = Access::person($owner)?->lockForUpdate()->first() ?? throw new AuthorizationException;
            app(AccessSettings::class)->createWorkspaces || throw (new ModelNotFoundException)->setModel(Workspace::class);
            $name = self::name($name);

            $workspace = Workspace::open($person->getKey(), $name);

            // After it is written: counting none locks the place where the next new customer's would go.
            (new Allowance($person->getKey(), locked: true))->requireRoom('workspaces', 'name', $owner, written: true);

            return $workspace;
        }, 3);
    }

    /** Its address stays: links to it go on working. */
    public function rename(?Authenticatable $actor, Workspace $workspace, string $name): void
    {
        $this->change($actor, $workspace, Ability::Rename, fn (Workspace $workspace) => $workspace->forceFill(['name' => self::name($name)])->save());
    }

    /** Only an empty one: nothing of a customer is deleted along with it. */
    public function delete(?Authenticatable $actor, Workspace $workspace): void
    {
        $this->change($actor, $workspace, Ability::Delete, function (Workspace $workspace): void {
            foreach (Saas::entities() as $entity) {
                if ($entity->in($workspace->id)->lockForUpdate()->exists()) {
                    throw ValidationException::withMessages(['workspace' => __('This workspace is not empty. Move or delete what is in it for good first, also what is in the trash.')]);
                }
            }
            $workspace->delete();
            Reconcile::owner($workspace->owner_id);
        });
    }

    /**
     * Invites an address, or again: that replaces the open invitation, and
     * its link stops working. Says nothing about whether it has an account.
     */
    public function invite(?Authenticatable $actor, Workspace $workspace, string $email, Role $role = Role::Member): Member
    {
        return $this->change($actor, $workspace, Ability::Invite, function (Workspace $workspace, Closure $require) use ($email, $role): Member {
            $this->requireToGive($role, $require);
            $email = self::address($email);
            Validator::validate(['email' => $email], ['email' => ['required', 'email', 'max:255']]);
            if ($this->hasPersonWith($workspace, $email)) {
                throw ValidationException::withMessages(['email' => __('This person is already in the workspace.')]);
            }

            $open = $workspace->members()->where('email', $email)->lockForUpdate()->first();
            if ($open?->role === Role::Admin) {
                $require(Ability::RemoveAdmin);
            }
            $open?->delete();

            return $workspace->members()->forceCreate(['email' => $email, 'role' => $role]);
        });
    }

    /**
     * Takes up an invitation, once. Whatever is wrong (another address, used,
     * revoked, too old), the answer is that there is none.
     */
    public function accept(?Authenticatable $user, int $invitation): Workspace
    {
        return DB::transaction(function () use ($user, $invitation): Workspace {
            $person = Access::person($user)?->lockForUpdate()->first();
            $workspace = Workspace::query()->whereKey(Member::query()->whereKey($invitation)->value('workspace_id'))->lockForUpdate()->first();
            $open = Member::query()->whereNull('user_id')->where('created_at', '>', now()->subDays(self::INVITATION_DAYS))
                ->lockForUpdate()->find($invitation);
            $email = $person?->getAttribute('email');
            if ($person === null || $workspace === null || $open === null || ! $workspace->isActive() || ! is_string($email) || $open->email !== self::address($email)) {
                throw (new ModelNotFoundException)->setModel(Member::class, [$invitation]);
            }

            if (Access::role($user, $workspace, lock: true) !== null) {
                $open->delete(); // Already in, under an older address: the role they have stays.
            } else {
                $open->forceFill(['user_id' => $person->getKey(), 'email' => null])->save();
            }

            return $workspace;
        }, 3);
    }

    /** @param  int  $member  the id of a member row, invitations included */
    public function changeRole(?Authenticatable $actor, Workspace $workspace, int $member, Role $role): void
    {
        $this->change($actor, $workspace, Ability::RemoveAdmin, function (Workspace $workspace, Closure $require) use ($member, $role): void {
            $this->requireToGive($role, $require);
            $workspace->members()->lockForUpdate()->findOrFail($member)->forceFill(['role' => $role])->save();
        });
    }

    /** Removes someone, or revokes an invitation. */
    public function remove(?Authenticatable $actor, Workspace $workspace, int $member): void
    {
        $this->change($actor, $workspace, Ability::RemoveMember, function (Workspace $workspace, Closure $require) use ($member): void {
            $row = $workspace->members()->lockForUpdate()->findOrFail($member);
            if ($row->role !== Role::Member) {
                $require(Ability::RemoveAdmin);
            }
            $row->delete();
        });
    }

    public function leave(?Authenticatable $user, Workspace $workspace): void
    {
        $this->change($user, $workspace, Ability::Leave, fn (Workspace $workspace) => $workspace->members()
            ->where('user_id', Access::id($user))->delete());
    }

    /**
     * Makes an accepted member the owner. They need room for the workspace
     * and everything in it, active or not. The owner until now becomes a
     * workspace admin.
     */
    public function transfer(?Authenticatable $owner, Workspace $workspace, int $member): void
    {
        $user = app(Panel::class)->getUserModel()::query()
            ->whereKey(Member::query()->whereKey($member)->where('workspace_id', $workspace->id)->value('user_id'))->first();

        $this->change($owner, $workspace, Ability::Transfer, function (Workspace $workspace) use ($member, $user): void {
            $workspace->members()->where('user_id', $user?->getKey())->whereNotNull('user_id')->lockForUpdate()->findOrFail($member);
            if (! $user instanceof Authenticatable || Access::role($user, $workspace, lock: true) === null) {
                throw ValidationException::withMessages(['member' => __('This person cannot take over the workspace now.')]);
            }
            $this->requireRoomFor($workspace, new Allowance($user->getKey(), locked: true));

            $before = $workspace->owner_id;
            $workspace->handOver($user->getKey());
            Reconcile::owners([$before, $user->getKey()]);
        }, $user?->getKey());
    }

    /**
     * @template TResult
     *
     * @param  Closure(Workspace, Closure(Ability): void): TResult  $change  given the locked workspace, and a check for more abilities
     * @param  mixed  $other  the id of another user it is about
     * @return TResult
     */
    private function change(?Authenticatable $actor, Workspace $workspace, Ability $ability, Closure $change, mixed $other = null): mixed
    {
        return DB::transaction(function () use ($actor, $workspace, $ability, $change, $other): mixed {
            [$locked, $role] = Access::lock($actor, $workspace->id, $other);
            if ($locked === null || $role === null) {
                throw (new ModelNotFoundException)->setModel(Workspace::class, [$workspace->id]);
            }
            $require = function (Ability $ability) use ($role, $locked): void {
                $ability->isFor($role, $locked->isActive()) || throw new AuthorizationException;
            };
            $require($ability);

            return $change($locked, $require);
        }, 3);
    }

    /** Says only that there is no room: how much they have is not for the one who offers. */
    private function requireRoomFor(Workspace $workspace, Allowance $allowance): void
    {
        $needed = ['workspaces' => 1];
        foreach (Saas::entities() as $key => $entity) {
            $needed[$key] = $entity->existing([$workspace->id])->lockForUpdate()->count();
        }
        foreach (array_filter($needed) as $key => $places) {
            $remaining = $allowance->remaining($key);
            if ($remaining !== null && $remaining < $places) {
                throw LimitReached::withMessages(['member' => __('This person has no room for the workspace and everything in it.')]);
            }
        }
    }

    /** @param  Closure(Ability): void  $require */
    private function requireToGive(Role $role, Closure $require): void
    {
        match ($role) {
            Role::Member => null,
            Role::Admin => $require(Ability::GiveAdmin),
            Role::Owner => throw new AuthorizationException, // only transfer() makes an owner
        };
    }

    private function hasPersonWith(Workspace $workspace, string $email): bool
    {
        $users = app(Panel::class)->getUserModel()::query();

        return $users->whereRaw('lower(email) = ?', [$email])
            ->whereKey([$workspace->owner_id, ...$workspace->members()->whereNotNull('user_id')->pluck('user_id')->all()])->exists();
    }

    private static function name(string $name): string
    {
        $name = trim($name);
        Validator::validate(['name' => $name], ['name' => ['required', 'string', 'max:255', 'not_regex:'.self::NOT_IN_A_NAME]], ['name.not_regex' => __('A name cannot have a web address or hidden characters in it.')]);

        return $name;
    }

    /** Addresses are kept and compared in lowercase. */
    private static function address(string $email): string
    {
        return Str::lower(trim($email));
    }
}
