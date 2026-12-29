<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use SensitiveParameter;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\LimitReached;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Mail\Emails;
use Sunrice\Saas\Mail\EventMail;
use Sunrice\Saas\Mail\InvitationMail;
use Sunrice\Saas\Mail\OfferMail;
use Sunrice\Saas\Mail\Postage;
use Sunrice\Saas\Mail\RemovedMail;
use Sunrice\Saas\Mail\TransferredMail;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Support\Form;
use Throwable;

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

    public const OFFER_DAYS = 7;

    /** How many can be open at once, for one workspace. */
    public const OPEN_INVITATIONS = 50;

    private bool $couldNotMail = false;

    /** @internal whether a mail about what was done here could not be sent. It is done all the same, and the error is in the log. */
    public function couldNotMail(): bool
    {
        return $this->couldNotMail;
    }

    public function create(?Authenticatable $owner, string $name): Workspace
    {
        Scope::isOn() && throw new AuthorizationException; // A new one is outside it.

        return DB::transaction(function () use ($owner, $name): Workspace {
            $person = Access::person($owner)?->lockForUpdate()->first() ?? throw new AuthorizationException;
            $this->requireOpen(app(AccessSettings::class)->createWorkspaces);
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
     * The mail with the link is sent after the commit. While the mailbox gets
     * no more mail, the one that is open is changed instead: its link was sent.
     */
    public function invite(?Authenticatable $actor, Workspace $workspace, string $email, Role $role = Role::Member): Member
    {
        return $this->change($actor, $workspace, Ability::Invite, function (Workspace $workspace, Closure $require) use ($actor, $email, $role): Member {
            $this->requireOpen(app(AccessSettings::class)->invite);
            $this->requireToGive($role, $require);
            $email = self::address($email);
            Form::validate(['email' => $email], ['email' => ['required', 'email:strict', 'max:255']], [], ['email' => __('email address')]);
            if ($this->hasPersonWith($workspace, $email)) {
                throw ValidationException::withMessages(['email' => __('This person is already in the workspace.')]);
            }

            $open = $workspace->members()->where('email', $email)->lockForUpdate()->first();
            if ($open?->role === Role::Admin) {
                $require(Ability::RemoveAdmin);
            }
            if ($workspace->members()->open()->where('email', '!=', $email)->lockForUpdate()->count() >= self::OPEN_INVITATIONS) {
                throw ValidationException::withMessages(['email' => __('There are :count open invitations. Withdraw one first, or wait until it is accepted.', ['count' => self::OPEN_INVITATIONS])]);
            }

            $values = ['role' => $role, 'invited_by' => Access::id($actor), 'created_at' => now()];
            $canReceive = Postage::canReceive($email);
            if ($open !== null && ! $canReceive) {
                $open->forceFill($values)->save();

                return $open;
            }
            $open?->delete();

            $token = Str::random(64);
            $invitation = $workspace->members()->forceCreate(['email' => $email, 'token' => hash('sha256', $token), ...$values]);
            $invitation->plainToken = $token;
            if ($canReceive) {
                $this->mail([Notification::route('mail', $email)], new InvitationMail($invitation, $workspace->name, Words::called($actor instanceof Model ? $actor : null)));
            }

            return $invitation;
        });
    }

    /**
     * Takes up an invitation, once. Whatever is wrong (another address, used,
     * revoked, too old), the answer is that there is none.
     */
    public function accept(?Authenticatable $user, #[SensitiveParameter] string $token): Workspace
    {
        return DB::transaction(function () use ($user, $token): Workspace {
            $person = Access::person($user)?->lockForUpdate()->first();
            $workspace = Workspace::query()->whereKey(self::invitation($token)->value('workspace_id'))->lockForUpdate()->first();
            $open = self::invitation($token)->lockForUpdate()->first();
            $email = $person?->getAttribute('email');
            if ($person === null || $workspace === null || $open === null || ! $workspace->isActive() || ! is_string($email) || $open->email !== self::address($email)) {
                throw (new ModelNotFoundException)->setModel(Member::class);
            }

            if (Access::role($user, $workspace, lock: true) !== null) {
                $open->delete(); // Already in, under an older address: the role they have stays.
            } else {
                $open->forceFill(['user_id' => $person->getKey(), 'email' => null, 'token' => null])->save();
            }

            return $workspace;
        }, 3);
    }

    /** @return Builder<Member> the open invitation whose link has this token */
    public static function invitation(#[SensitiveParameter] string $token): Builder
    {
        return Member::query()->open()->where('token', hash('sha256', $token))->when(Scope::isOn(), fn (Builder $query) => $query->whereRaw('1 = 0')); // To a workspace they aren't in yet.
    }

    /** @param  int  $member  the id of someone's row. An invitation is sent again instead, with another role */
    public function changeRole(?Authenticatable $actor, Workspace $workspace, int $member, Role $role): void
    {
        $this->change($actor, $workspace, Ability::RemoveAdmin, function (Workspace $workspace, Closure $require) use ($member, $role): void {
            $this->requireToGive($role, $require);
            $workspace->members()->whereNotNull('user_id')->lockForUpdate()->findOrFail($member)->forceFill(['role' => $role])->save();
            $workspace->endInvitations();
        });
    }

    /** Removes someone, and with them the open invitations they sent, or revokes an invitation. */
    public function remove(?Authenticatable $actor, Workspace $workspace, int $member): void
    {
        $this->change($actor, $workspace, Ability::RemoveMember, function (Workspace $workspace, Closure $require) use ($member): void {
            $row = $workspace->members()->lockForUpdate()->findOrFail($member);
            if ($row->role !== Role::Member) {
                $require(Ability::RemoveAdmin);
            }
            $row->delete();
            $workspace->endInvitations();
            if ($row->user !== null) {
                $this->mail([$row->user], new RemovedMail($workspace, $row->id, $row->user_id));
            }
        });
    }

    public function leave(?Authenticatable $user, Workspace $workspace): void
    {
        $this->change($user, $workspace, Ability::Leave, function (Workspace $workspace) use ($user): void {
            $workspace->members()->where('user_id', Access::id($user))->delete();
            $workspace->endInvitations();
        });
    }

    /**
     * Offers the workspace to an accepted member, instead of to whom it was
     * offered before. Nothing changes until they take it over.
     */
    public function offer(?Authenticatable $owner, Workspace $workspace, int $member): void
    {
        // An explicit resend can be in the same second. A transaction retry is the same offer.
        $occurrence = (string) Str::uuid();
        $this->change($owner, $workspace, Ability::Transfer, function (Workspace $workspace) use ($member, $occurrence): void {
            $this->requireOpen(app(AccessSettings::class)->transfer);
            $to = $workspace->members()->whereNotNull('user_id')->lockForUpdate()->findOrFail($member);
            $workspace->members()->whereKeyNot($member)->update(['offered_at' => null]);
            $to->forceFill(['offered_at' => now()])->save();
            $this->mail([$to->user], new OfferMail($to, $workspace, $occurrence), Words::person($to->user)['email']);
        });
    }

    public function withdrawOffer(?Authenticatable $owner, Workspace $workspace): void
    {
        $this->change($owner, $workspace, Ability::Transfer, fn (Workspace $workspace) => $workspace->members()->update(['offered_at' => null]));
    }

    /**
     * The member it is offered to becomes the owner. They need room for the
     * workspace and everything in it, active or not. The owner until now
     * becomes a workspace admin.
     */
    public function takeOver(?Authenticatable $user, Workspace $workspace): void
    {
        $owner = Workspace::query()->whereKey($workspace->id)->value('owner_id');

        $this->change($user, $workspace, Ability::View, function (Workspace $workspace) use ($user, $owner): void {
            $offered = $workspace->members()->offered()->where('user_id', Access::id($user))->lockForUpdate()->first();
            if (! $offered || $workspace->owner_id !== $owner || ! Scope::isWhole()) {
                throw (new ModelNotFoundException)->setModel(Member::class);
            }
            $this->requireRoomFor($workspace, new Allowance(Access::id($user), locked: true));

            $workspace->handOver(Access::id($user));
            Reconcile::owners([$owner, Access::id($user)]);
            if ($user instanceof Model) {
                $this->mail($workspace->owner()->getRelated()->newQuery()->findMany([$owner, $user->getKey()]), new TransferredMail($workspace, $user, $offered->id, $owner));
            }
        }, $owner);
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

    private function requireRoomFor(Workspace $workspace, Allowance $allowance): void
    {
        $needed = ['workspaces' => 1];
        foreach (Saas::entities() as $key => $entity) {
            $needed[$key] = $entity->existing([$workspace->id])->lockForUpdate()->count();
        }
        foreach (array_filter($needed) as $key => $places) {
            $remaining = $allowance->remaining($key);
            if ($remaining !== null && $remaining < $places) {
                throw LimitReached::withMessages(['workspace' => __('You have no room for this workspace and everything in it. Ask us for more room, or delete something you do not need.')]);
            }
        }
    }

    /** @param  Closure(Ability): void  $require */
    private function requireToGive(Role $role, Closure $require): void
    {
        match ($role) {
            Role::Member => null,
            Role::Admin => $require(Ability::GiveAdmin),
            Role::Owner => throw new AuthorizationException, // only takeOver() makes an owner
        };
    }

    /** What staff switched off, isn't there. */
    private function requireOpen(bool $open): void
    {
        $open || throw (new ModelNotFoundException)->setModel(Workspace::class);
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
        Form::validate(['name' => $name], ['name' => ['required', 'string', 'max:255', 'not_regex:'.self::NOT_IN_A_NAME]], ['name.not_regex' => __('A name cannot have a web address or hidden characters in it.')], ['name' => __('name')]);

        return $name;
    }

    /**
     * After the commit. What the mail is about stands, also when it can't be
     * sent, and the one for somebody else goes on.
     *
     * @param  iterable<mixed>  $people
     * @param  string|null  $mailbox  nothing is sent when this one has had enough
     */
    private function mail(iterable $people, EventMail $mail, ?string $mailbox = null): void
    {
        $this->couldNotMail = false;
        DB::afterCommit(function () use ($people, $mail, $mailbox): void {
            if ($mailbox !== null && ! Postage::canReceive($mailbox)) {
                return;
            }
            foreach ($people as $person) {
                try {
                    Emails::queue($person, $mail);
                } catch (Throwable $error) {
                    $this->couldNotMail = true;
                    report($error);
                }
            }
        });
    }

    /** Addresses are kept and compared in lowercase. */
    private static function address(string $email): string
    {
        return Str::lower(trim($email));
    }
}
