<?php

declare(strict_types=1);

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->adi = user('Adi');
    $this->adiRow = admit($this->adi, $this->bakery, Role::Admin);
    $this->mira = user('Mira');
    $this->miraRow = admit($this->mira, $this->bakery);
    $this->roles = fn (): array => $this->bakery->members()->orderBy('id')->get()->map(fn (Member $m) => [$m->user?->name ?? $m->email, $m->role->value])->all();
    $this->people = [['Adi', 'admin'], ['Mira', 'member']];
});

/** One owner, who isn't also a member, and nobody with the role "owner". */
afterEach(function () {
    if (! Workspace::query()->whereKey($this->bakery->id)->exists()) {
        return;
    }
    expect(User::query()->whereKey($this->bakery->refresh()->owner_id)->exists())->toBeTrue()
        ->and($this->bakery->members()->where('user_id', $this->bakery->owner_id)->exists())->toBeFalse()
        ->and($this->bakery->members()->where('role', 'owner')->exists())->toBeFalse();
});

describe('creating', function () {
    it('makes the person the owner, and gives a taken address a number', function () {
        $second = workspaces()->create($this->mira, 'Bakery');

        expect($second->owner_id)->toBe($this->mira->id)
            ->and($this->bakery->slug)->toBe('bakery')
            ->and($second->slug)->toMatch('/^bakery-\d+$/')
            ->and(workspaces()->create($this->mira, '面包店 !!')->slug)->not->toBe('');
    });

    it('is refused for a guest and an unverified person', function () {
        $this->mira->update(['email_verified_at' => null]);

        expect(fn () => workspaces()->create(null, 'X'))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->create($this->mira, 'X'))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->create($this->olga, ' '))->toThrow(ValidationException::class);
    });

    it('takes no owner, address or state from a form', function () {
        $this->bakery->fill(['name' => 'New', 'owner_id' => $this->mira->id, 'slug' => 'x', 'inactive_reason' => 'staff', 'id' => 99]);

        expect(array_keys($this->bakery->getDirty()))->toBe(['name'])
            ->and(fn () => Member::query()->create(['workspace_id' => $this->bakery->id, 'user_id' => $this->mira->id, 'role' => 'admin']))->toThrow(Exception::class);
    });
});

describe('roles', function () {
    it('lets nobody but the owner change one, their own included', function () {
        $attempts = [
            [$this->mira, $this->miraRow, Role::Admin], // raise yourself
            [$this->mira, $this->adiRow, Role::Member],
            [$this->adi, $this->miraRow, Role::Admin], // raise another
            [$this->adi, $this->adiRow, Role::Member],
            [$this->adi, $this->adiRow, Role::Owner],
            [$this->olga, $this->miraRow, Role::Owner], // only a transfer makes an owner
        ];
        foreach ($attempts as [$who, $row, $role]) {
            expect(fn () => workspaces()->changeRole($who, $this->bakery, $row, $role))->toThrow(AuthorizationException::class);
        }
        expect(($this->roles)())->toBe($this->people);

        workspaces()->changeRole($this->olga, $this->bakery, $this->miraRow, Role::Admin);
        workspaces()->changeRole($this->olga, $this->bakery, $this->adiRow, Role::Member);
        expect(($this->roles)())->toBe([['Adi', 'member'], ['Mira', 'admin']]);
    });

    it('lets a workspace admin invite and remove members only', function () {
        $budi = admit(user('Budi'), $this->bakery, Role::Admin);
        $adminInvitation = workspaces()->invite($this->olga, $this->bakery, 'cici@example.com', Role::Admin);

        expect(fn () => workspaces()->invite($this->adi, $this->bakery, 'new@example.com', Role::Admin))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->invite($this->adi, $this->bakery, 'new@example.com', Role::Owner))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->remove($this->adi, $this->bakery, $budi))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->remove($this->adi, $this->bakery, $this->adiRow))->toThrow(AuthorizationException::class)
            // An invitation for an admin is an admin too: not revoked, nor replaced by a lower one.
            ->and(fn () => workspaces()->remove($this->adi, $this->bakery, $adminInvitation->id))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->invite($this->adi, $this->bakery, 'CICI@example.com'))->toThrow(AuthorizationException::class)
            ->and($adminInvitation->fresh())->not->toBeNull();

        workspaces()->remove($this->adi, $this->bakery, $this->miraRow);
        workspaces()->remove($this->adi, $this->bakery, workspaces()->invite($this->adi, $this->bakery, 'new@example.com')->id);
        expect(array_column(($this->roles)(), 0))->toBe(['Adi', 'Budi', 'cici@example.com']);
    });

    it('answers a member who may not remove the same for any id', function () {
        $answers = array_map(function (int $id): string {
            try {
                workspaces()->remove($this->mira, $this->bakery, $id);
            } catch (Throwable $e) {
                return $e::class.$e->getMessage();
            }
        }, [$this->adiRow, $this->miraRow, 999_999]);

        expect(array_unique($answers))->toHaveCount(1)->and($answers[0])->toStartWith(AuthorizationException::class);
    });

    it('finds no row of another workspace through one\'s own', function () {
        $garage = workspaces()->create($this->mira, 'Garage');

        expect(fn () => workspaces()->remove($this->mira, $garage, $this->adiRow))->toThrow(ModelNotFoundException::class)
            ->and(fn () => workspaces()->changeRole($this->mira, $garage, $this->miraRow, Role::Admin))->toThrow(ModelNotFoundException::class)
            ->and(fn () => workspaces()->transfer($this->mira, $garage, $this->adiRow))->toThrow(ModelNotFoundException::class)
            ->and(($this->roles)())->toBe($this->people);
    });

    it('believes the database, not the workspace it is given', function () {
        $this->bakery->owner_id = $this->mira->id;
        $this->bakery->syncOriginal();

        expect(fn () => workspaces()->changeRole($this->mira, $this->bakery, $this->miraRow, Role::Admin))->toThrow(AuthorizationException::class);
    });

    it('gives nothing to a member row that says "owner"', function () {
        DB::table('saas_members')->where('id', $this->miraRow)->update(['role' => 'owner']);

        expect($this->bakery->roleOf($this->mira))->toBeNull()
            ->and(Workspace::query()->accessibleTo($this->mira)->count())->toBe(0);
        DB::table('saas_members')->where('id', $this->miraRow)->update(['role' => 'member']);
    });
});

describe('invitations', function () {
    it('are kept once for an address, whatever its case', function () {
        $first = workspaces()->invite($this->adi, $this->bakery, ' New@Example.com ');
        $second = workspaces()->invite($this->adi, $this->bakery, 'NEW@example.COM');

        expect($second->email)->toBe('new@example.com')
            ->and($this->bakery->members()->whereNull('user_id')->pluck('id')->all())->toBe([$second->id])
            ->and(fn () => workspaces()->accept(user('New'), $first->id))->toThrow(ModelNotFoundException::class);
    });

    it('are refused for people already in, and for what is no address', function () {
        foreach (['mira@example.com', 'OLGA@example.com', 'nope', ''] as $email) {
            expect(fn () => workspaces()->invite($this->adi, $this->bakery, $email))->toThrow(ValidationException::class);
        }
    });

    it('answer the same whether or not the address has an account', function () {
        user('Known');
        $shape = fn (Member $member): array => array_keys($member->getAttributes());

        expect($shape(workspaces()->invite($this->adi, $this->bakery, 'known@example.com')))
            ->toBe($shape(workspaces()->invite($this->adi, $this->bakery, 'unknown@example.com')));
    });

    it('work once, for the verified address in any case', function () {
        $new = user('New', ['email' => 'New@Example.com']);
        $invitation = workspaces()->invite($this->adi, $this->bakery, 'new@example.com');

        expect(workspaces()->accept($new, $invitation->id)->id)->toBe($this->bakery->id)
            ->and($this->bakery->roleOf($new))->toBe(Role::Member)
            ->and($invitation->refresh()->email)->toBeNull()
            ->and(fn () => workspaces()->accept($new, $invitation->id))->toThrow(ModelNotFoundException::class);

        // Used, then removed: the old link doesn't let them back in.
        workspaces()->remove($this->adi, $this->bakery, $invitation->id);
        expect(fn () => workspaces()->accept($new, $invitation->id))->toThrow(ModelNotFoundException::class)
            ->and($this->bakery->roleOf($new))->toBeNull();
    });

    it('answer everyone else as if they did not exist', function (Closure $spoil) {
        $new = user('New');
        $invitation = workspaces()->invite($this->olga, $this->bakery, 'new@example.com', Role::Admin);
        $message = function (?User $user, int $id): string {
            try {
                workspaces()->accept($user, $id);
            } catch (ModelNotFoundException $e) {
                return str_replace((string) $id, '{id}', $e->getMessage());
            }
        };
        $who = $spoil->call($this, $new, $invitation);

        expect($message($who, $invitation->id))->toBe($message($new, 999_999))
            ->and($this->bakery->members()->where('user_id', $new->id)->exists())->toBeFalse();
    })->with([
        'a guest' => [fn () => null],
        'a stranger' => [fn () => user('Stranger')],
        'a member, for someone else' => [fn () => $this->mira],
        'an address that isn\'t verified' => [fn ($new) => tap($new)->update(['email_verified_at' => null])],
        'an address lost since they signed in' => [function ($new) {
            User::query()->whereKey($new->id)->update(['email' => 'changed@example.com']);

            return $new;
        }],
        'an address claimed only in memory' => [fn () => user('Liar')->forceFill(['email' => 'new@example.com'])],
        'a look-alike address' => [fn ($new) => tap($new)->update(['email' => 'néw@example.com'])],
        'after seven days' => [function ($new) {
            $this->travel(7)->days();

            return $new;
        }],
        'revoked' => [function ($new, $invitation) {
            workspaces()->remove($this->olga, $this->bakery, $invitation->id);

            return $new;
        }],
        'an inactive workspace' => [function ($new) {
            inactive($this->bakery, 'limit');

            return $new;
        }],
        'another member\'s row' => [fn ($new, $invitation) => tap($new, fn () => $invitation->forceFill(['user_id' => user('Taken')->id])->save())],
    ]);

    it('never raise someone who is already in', function () {
        $invitation = workspaces()->invite($this->olga, $this->bakery, 'later@example.com', Role::Admin);
        $this->mira->update(['email' => 'later@example.com', 'email_verified_at' => now()->addSecond()]); // And proven.

        workspaces()->accept($this->mira, $invitation->id);

        expect($this->bakery->roleOf($this->mira))->toBe(Role::Member)
            ->and($invitation->fresh())->toBeNull();
    });

    it('never make the owner a member too', function () {
        $invitation = workspaces()->invite($this->adi, $this->bakery, 'later@example.com');
        $this->olga->update(['email' => 'later@example.com', 'email_verified_at' => now()->addSecond()]); // And proven.

        workspaces()->accept($this->olga, $invitation->id);

        expect($this->bakery->roleOf($this->olga))->toBe(Role::Owner);
    });
});

describe('leaving and handing over', function () {
    it('lets everyone leave but the owner', function () {
        workspaces()->leave($this->mira, $this->bakery);
        workspaces()->leave($this->adi, $this->bakery);

        expect(($this->roles)())->toBe([])
            ->and(fn () => workspaces()->leave($this->olga, $this->bakery))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->leave($this->mira, $this->bakery))->toThrow(ModelNotFoundException::class);
    });

    it('swaps the owner and the member', function () {
        workspaces()->transfer($this->olga, $this->bakery, $this->miraRow);

        expect($this->bakery->roleOf($this->mira))->toBe(Role::Owner)
            ->and(($this->roles)())->toBe([['Adi', 'admin'], ['Olga', 'admin']])
            ->and(fn () => workspaces()->transfer($this->olga, $this->bakery, $this->adiRow))->toThrow(AuthorizationException::class);
    });

    it('is refused by anyone but the owner, and to anyone but a member who can use it', function () {
        $invitation = workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        user('New');

        expect(fn () => workspaces()->transfer($this->adi, $this->bakery, $this->adiRow))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->transfer($this->mira, $this->bakery, $this->miraRow))->toThrow(AuthorizationException::class)
            ->and(fn () => workspaces()->transfer($this->olga, $this->bakery, $invitation->id))->toThrow(ModelNotFoundException::class)
            ->and(fn () => workspaces()->transfer($this->olga, $this->bakery, 999_999))->toThrow(ModelNotFoundException::class);

        $this->mira->update(['email_verified_at' => null]);
        expect(fn () => workspaces()->transfer($this->olga, $this->bakery, $this->miraRow))->toThrow(ValidationException::class)
            ->and($this->bakery->refresh()->owner_id)->toBe($this->olga->id);
    });

    it('keeps an owner from being deleted, and takes a deleted member out', function () {
        expect(fn () => $this->olga->delete())->toThrow(ValidationException::class, 'Olga still owns')
            ->and(fn () => DB::transaction(fn () => $this->olga->deleteQuietly()))->toThrow(QueryException::class); // and past the model

        $this->mira->delete();
        expect(($this->roles)())->toBe([['Adi', 'admin']]);
    });
});

it('gives no invitation, role change or acceptance in an inactive workspace, but lets people out', function () {
    inactive($this->bakery, 'staff');

    expect(fn () => workspaces()->invite($this->olga, $this->bakery, 'new@example.com'))->toThrow(AuthorizationException::class)
        ->and(fn () => workspaces()->changeRole($this->olga, $this->bakery, $this->miraRow, Role::Admin))->toThrow(AuthorizationException::class);

    workspaces()->changeRole($this->olga, $this->bakery, $this->adiRow, Role::Member);
    workspaces()->remove($this->olga, $this->bakery, $this->miraRow);
    expect(($this->roles)())->toBe([['Adi', 'member']]);
});
