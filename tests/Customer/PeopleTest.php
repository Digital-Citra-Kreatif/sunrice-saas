<?php

declare(strict_types=1);

use Illuminate\Queue\Events\JobProcessing;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Mail\CustomerMail;
use Sunrice\Saas\Mail\InvitationMail;
use Sunrice\Saas\Mail\OfferMail;
use Sunrice\Saas\Mail\Postage;
use Sunrice\Saas\Mail\RemovedMail;
use Sunrice\Saas\Mail\TransferredMail;
use Sunrice\Saas\Staff\StaffChanges;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspaces;
use Symfony\Component\Mime\Email;

beforeEach(function () {
    settings(['freeLimits' => ['workspaces' => 5, 'sites' => 5]]);
    [$this->olga, $this->adi, $this->mia] = [user('Olga'), user('Adi'), user('Mia')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->adiRow = admit($this->adi, $this->bakery, Role::Admin);
    $this->miaRow = admit($this->mia, $this->bakery);
    $this->url = "/app/workspaces/{$this->bakery->id}";
    $this->as = fn ($user) => $this->actingAs($user->fresh(), 'account');
    $this->invite = fn (string $email, string $role = 'member') => $this->from($this->url)->post("{$this->url}/invitations", ['email' => $email, 'role' => $role]);
    app('mailer')->getSymfonyTransport()->flush();
});

/** @return list<array{to: string, subject: string, html: string}> what was sent, as it arrives */
function mails(): array
{
    return app('mailer')->getSymfonyTransport()->messages()->map(function ($sent): array {
        /** @var Email $mail */
        $mail = $sent->getOriginalMessage();

        return ['to' => $mail->getTo()[0]->getAddress(), 'subject' => (string) $mail->getSubject(), 'html' => (string) $mail->getHtmlBody()];
    })->all();
}

/** The path of the link in the last mail. */
function mailedPath(): string
{
    preg_match('#href="'.preg_quote(config('app.url'), '#').'(/app/[^"]+)"#', array_last(mails())['html'], $link);

    return $link[1];
}

describe('an invitation', function () {
    it('goes from the page to the mail to the workspace, and works once', function () {
        ($this->as)($this->adi);
        ($this->invite)('New@Example.com')->assertSessionHasNoErrors()->assertSessionHas('success', 'The invitation is sent. If it does not arrive, invite them again tomorrow.');
        expect(mails())->toHaveCount(1)->and(mails()[0])->to->toBe('new@example.com')->subject->toBe('You are invited to Bakery');
        $link = mailedPath();

        // Somebody new: they make an account first, and come back to the invitation.
        $this->app['auth']->forgetGuards();
        $this->flushSession();
        $this->get($link)->assertRedirect('/account/login');
        $new = user('New');
        $this->post('/account/login', ['email' => 'new@example.com', 'password' => 'secret-pass'])->assertRedirect($link);
        $this->get($link)->assertOk()->assertInertia(fn (Page $page) => $page->component('Saas/Invitation')->where('title', 'You are invited to Bakery')->where('invitation.by', 'Adi')->where('invitation.role', 'member'));
        expect($this->bakery->roleOf($new))->toBeNull(); // Looking is not accepting.

        $this->post($link)->assertRedirect($this->url);
        expect($this->bakery->roleOf($new))->toBe(Role::Member);
        $this->post($link)->assertNotFound();
        $this->get($link)->assertNotFound()->assertInertia(fn (Page $page) => $page->where('title', 'This invitation does not work any more')->missing('invitation'));
    });

    it('leaves the token in the mail only: not in the table, nor in the queue, nor on a page', function () {
        $queued = [];
        Event::listen(JobProcessing::class, function (JobProcessing $event) use (&$queued): void {
            $queued[] = $event->job->getRawBody();
        });
        ($this->as)($this->olga);
        ($this->invite)('new@example.com');
        $token = Str::afterLast(mailedPath(), '/');

        expect($token)->toMatch('/^[A-Za-z0-9]{64}$/')
            ->and(DB::table('saas_members')->where('email', 'new@example.com')->value('token'))->toBe(hash('sha256', $token))
            ->and(json_encode(DB::table('saas_members')->get()))->not->toContain($token)
            ->and($queued)->toHaveCount(1)->and($queued[0])->not->toContain($token)->not->toContain('new@example.com')->not->toContain('Bakery')
            ->and(Member::query()->where('email', 'new@example.com')->sole()->toArray())->not->toHaveKey('token');
        $this->get($this->url)->assertDontSee([$token, hash('sha256', $token)]);
    });

    it('refuses a link that does not work, to everyone in the same words', function (Closure $spoil) {
        $new = user('New');
        $invitation = workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        $link = "/app/invitations/{$invitation->plainToken}";
        ($this->as)($new)->get($link)->assertOk();
        $spoil->call($this, $invitation);

        $say = fn (string $link) => [$this->get($link)->assertNotFound()->inertiaPage()['props']['title'], $this->post($link)->assertNotFound()->status()];
        expect($say($link))->toBe($say('/app/invitations/'.Str::random(64)))
            ->and($this->bakery->roleOf($new))->toBeNull();
        $this->get($link)->assertDontSee('Bakery');
    })->with([
        'withdrawn' => [fn ($invitation) => workspaces()->remove($this->olga, $this->bakery, $invitation->id)],
        'replaced by a new one' => [fn () => workspaces()->invite($this->olga, $this->bakery, 'new@example.com')],
        'after seven days' => [fn () => $this->travel(7)->days()],
        'to a workspace out of use' => [fn () => inactive($this->bakery, 'choice')],
        'to a deleted workspace' => [fn () => workspaces()->delete($this->olga, $this->bakery)],
        'while staff closed inviting' => [fn () => settings(['invite' => false])],
    ]);

    it('says to another account only that it is for another address', function () {
        $link = '/app/invitations/'.workspaces()->invite($this->olga, $this->bakery, 'new@example.com')->plainToken;
        ($this->as)(user('Ben'))->get($link)->assertNotFound()->assertDontSee(['Bakery', 'Olga', 'new@example.com'])
            ->assertInertia(fn (Page $page) => $page->where('title', 'This invitation is for another address.')->missing('invitation'));
        $this->post($link)->assertNotFound();
        expect($this->bakery->members()->count())->toBe(3);

        // Nor does it help to have the address without having shown it is theirs.
        ($this->as)(user('New', ['email_verified_at' => null]))->get($link)->assertRedirect('/account/verify');
        $this->post($link)->assertRedirect('/account/verify');
        expect($this->bakery->members()->whereNotNull('user_id')->count())->toBe(2);
    });

    it('never brings its token into the activity log', function () {
        $link = '/app/invitations/'.workspaces()->invite($this->olga, $this->bakery, 'new@example.com')->plainToken;
        ($this->as)(user('Ben'))->get($link);
        $this->post($link);
        $this->getJson($link);
        ($this->as)(user('New', ['email_verified_at' => null]))->get($link);
        $this->getJson($link)->assertNotFound(); // Any other page answers a 403, which Sunrice Admin keeps with its address.
        $this->postJson($link)->assertNotFound();
        // Nor where there is no such page.
        $this->putJson($link)->assertNotFound();
        $this->getJson("{$link}/more")->assertNotFound();
        $this->getJson('/app/workspaces')->assertForbidden();

        $log = Activity::query()->get()->toJson(JSON_UNESCAPED_SLASHES);
        expect($log)->toContain('/app/workspaces')->not->toContain('/app/invitations');
    });

    it('answers the same whether or not the address has an account', function () {
        user('Known');
        app(AccountGuard::class)->lock(user('Closed'));
        ($this->as)($this->adi);
        $answers = array_map(function (string $name): array {
            $answer = ($this->invite)("{$name}@example.com")->assertRedirect();
            $said = [$answer->headers->get('Location'), session('success'), session('errors')];
            $row = collect($this->get($this->url)->inertiaPage()['props']['invitations']['rows'])->firstWhere('email', "{$name}@example.com");

            return [$said, collect($row)->except(['id', 'email'])->all()];
        }, ['known', 'closed', 'nobody']);

        expect($answers[1])->toBe($answers[0])->and($answers[2])->toBe($answers[0]);
    });

    it('goes three times a day to one address, and twenty times an hour from one person', function () {
        ($this->as)($this->adi);
        foreach (range(1, 3) as $time) {
            ($this->invite)('new@example.com')->assertSessionHasNoErrors();
        }
        ($this->invite)('NEW@example.com')->assertSessionHasErrors(['email' => 'You sent many emails. Please try again later.']);
        foreach (range(5, 20) as $i) {
            ($this->invite)("new{$i}@example.com")->assertSessionHasNoErrors();
        }
        ($this->invite)('last@example.com')->assertSessionHasErrors('email');
        expect(mails())->toHaveCount(19);

        ($this->as)($this->olga);
        ($this->invite)('last@example.com')->assertSessionHasNoErrors();
    });

    it('goes twenty times a day to one mailbox, whoever sends it, and nobody is told', function () {
        $invite = function (string $name, string $email): void {
            $workspace = workspaces()->create($user = user($name), $name);
            ($this->as)($user)->post("/app/workspaces/{$workspace->id}/invitations", ['email' => $email, 'role' => 'member'])->assertSessionHasNoErrors()->assertSessionHas('success', 'The invitation is sent. If it does not arrive, invite them again tomorrow.');
            expect($workspace->members()->open()->count())->toBe(1);
        };
        foreach (range(1, 20) as $i) {
            $invite("Sender {$i}", 'New+'.$i.'@example.com');
        }
        expect(mails())->toHaveCount(20);
        $invite('Sender 21', 'new@example.com');
        expect(mails())->toHaveCount(20);
        $invite('Sender 22', 'newer@example.com');
        $this->travel(25)->hours();
        $invite('Sender 23', 'new@example.com');
        expect(mails())->toHaveCount(22);
    });

    it('keeps its link while the mailbox gets no more mail, and is otherwise as asked', function () {
        workspaces()->invite($this->adi, $this->bakery, 'new@example.com');
        $link = mailedPath();
        foreach (range(2, 20) as $i) {
            Postage::canReceive('new@example.com');
        }
        $this->travel(1)->hours();
        ($this->as)($this->olga);
        ($this->invite)('new@example.com', 'admin')->assertSessionHasNoErrors()->assertSessionHas('success', 'The invitation is sent. If it does not arrive, invite them again tomorrow.');
        expect(mails())->toHaveCount(1)->and($this->bakery->members()->open()->sole())->role->toBe(Role::Admin)->invited_by->toBe($this->olga->id);

        ($this->as)($new = user('New'))->post($link)->assertRedirect($this->url);
        expect($this->bakery->roleOf($new))->toBe(Role::Admin);
    });

    it('is not for an address that can be written in many ways', function (string $email) {
        ($this->as)($this->adi);
        ($this->invite)($email)->assertSessionHasErrors('email');
        expect(mails())->toBe([]);
    })->with(['"new"@example.com', '"\\new"@example.com', 'new(x)@example.com']);

    it('counts what goes to one mailbox under several names as one address', function (array $names, string $another) {
        ($this->as)($this->adi);
        foreach (array_slice($names, 0, 3) as $name) {
            ($this->invite)($name)->assertSessionHasNoErrors();
        }
        ($this->invite)($names[3])->assertSessionHasErrors('email');
        ($this->invite)($another)->assertSessionHasNoErrors();
        expect(mails())->toHaveCount(4);
    })->with([
        'a tag' => [['new+1@example.com', 'new+2@example.com', 'new@example.com', 'new+4@example.com'], 'n.ew@example.com'],
        'dots at Gmail' => [['new.one@gmail.com', 'n.ewone@gmail.com', 'newone@googlemail.com', 'new.on.e+4@googlemail.com'], 'newtwo@gmail.com'],
    ]);

    it('is one of fifty at most, old ones not counted, and replacing one is not another', function () {
        $rows = fn (int $many, $at) => array_map(fn (int $i): array => ['workspace_id' => $this->bakery->id, 'email' => "{$at->day}-{$i}@example.com", 'role' => 'member', 'invited_by' => $this->olga->id, 'created_at' => $at, 'updated_at' => $at], range(1, $many));
        DB::table('saas_members')->insert([...$rows(Workspaces::OPEN_INVITATIONS - 1, now()), ...$rows(3, now()->subDays(8))]);
        ($this->as)($this->olga);
        ($this->invite)('new@example.com')->assertSessionHasNoErrors();
        ($this->invite)('new@example.com')->assertSessionHasNoErrors();
        ($this->invite)('other@example.com')->assertSessionHasErrors(['email' => 'There are 50 open invitations. Withdraw one first, or wait until it is accepted.']);
    });
});

describe('who is in it', function () {
    it('keeps an admin away from other admins, the owner and their own role', function () {
        $budi = admit(user('Budi'), $this->bakery, Role::Admin);
        ($this->as)($this->adi);
        foreach ([$budi, $this->adiRow, $this->miaRow] as $row) {
            foreach (['admin', 'member'] as $role) {
                $this->put("{$this->url}/people/{$row}", ['role' => $role])->assertForbidden();
            }
        }
        $this->delete("{$this->url}/people/{$budi}")->assertForbidden();
        $this->delete("{$this->url}/people/{$this->adiRow}")->assertForbidden(); // They can leave.
        $this->post("{$this->url}/offer", ['member' => $this->adiRow])->assertForbidden();
        $this->get($this->url)->assertInertia(fn (Page $page) => $page->where('people.rows', fn ($rows) => $rows->map(fn ($row) => [$row['name'], $row['promote'], $row['demote'], $row['remove']])->all() === [['Adi', false, false, false], ['Mia', false, false, true], ['Budi', false, false, false]]));
        expect($this->bakery->refresh()->owner_id)->toBe($this->olga->id)->and($this->bakery->members()->count())->toBe(3);
    });

    it('is asked again on the next request of an open session', function () {
        $site = DB::transaction(fn () => site('One', $this->bakery));
        ($this->as)($this->adi)->get('/app/sites/create')->assertOk();
        $this->get($this->url)->assertInertia(fn (Page $page) => $page->has('invitations'));

        workspaces()->changeRole($this->olga, $this->bakery, $this->adiRow, Role::Member);
        $this->delete("/app/sites/{$site->id}")->assertForbidden();
        ($this->invite)('new@example.com')->assertForbidden();
        $this->get($this->url)->assertDontSee('olga@example.com')->assertInertia(fn (Page $page) => $page->where('role', 'member')->where('invitations', null));

        workspaces()->remove($this->olga, $this->bakery, $this->adiRow);
        $this->get("/app/sites/{$site->id}/edit")->assertStatus($this->get('/app/sites/999999/edit')->assertForbidden()->status()); // They are in no workspace now.
        $this->put("/app/sites/{$site->id}", ['name' => 'Mine'])->assertForbidden();
        $this->get($this->url)->assertNotFound();
        $this->get('/app/workspaces')->assertDontSee('Bakery');
        expect($site->refresh()->name)->toBe('One');
    });

    it('tells who is removed, and before that which invitations they leave open', function () {
        ($this->as)($this->adi);
        ($this->invite)('friend@example.com');
        ($this->as)($this->olga)->get($this->url)->assertInertia(fn (Page $page) => $page->where('people.rows.0.invited', ['friend@example.com'])->where('people.rows.1.invited', []));
        ($this->as)($this->mia)->get($this->url)->assertDontSee('friend@example.com');
        ($this->as)($this->olga);

        $this->delete("{$this->url}/people/{$this->adiRow}")->assertSessionHasNoErrors();
        expect(array_last(mails()))->to->toBe('adi@example.com')->subject->toBe('You are no longer in Bakery')
            ->and($this->bakery->members()->where('email', 'friend@example.com')->exists())->toBeFalse();
    });

    it('ends the invitations of someone with their right to send them', function (Closure $ends, array $stay) {
        foreach ([[$this->olga, 'by-olga', Role::Member], [$this->olga, 'by-olga-admin', Role::Admin], [$this->adi, 'by-adi', Role::Member]] as [$by, $name, $role]) {
            $links[$name] = '/app/invitations/'.workspaces()->invite($by, $this->bakery, "{$name}@example.com", $role)->plainToken;
        }
        $elsewhere = workspaces()->create(user('Ben'), 'Garden');
        admit($this->adi, $elsewhere, Role::Admin);
        workspaces()->invite($this->adi, $elsewhere, 'friend@example.com');
        $ends->call($this);

        expect($this->bakery->members()->whereNull('user_id')->pluck('email')->map(fn ($email) => Str::before($email, '@'))->all())->toBe($stay)
            ->and($elsewhere->members()->where('email', 'friend@example.com')->exists())->toBeTrue();
        foreach ($links as $name => $link) {
            ($this->as)(user($name))->post($link)->assertStatus(in_array($name, $stay, true) ? 302 : 404);
        }
    })->with([
        'removed' => [fn () => workspaces()->remove($this->olga, $this->bakery, $this->adiRow), ['by-olga', 'by-olga-admin']],
        'left' => [fn () => workspaces()->leave($this->adi, $this->bakery), ['by-olga', 'by-olga-admin']],
        'made a member' => [fn () => workspaces()->changeRole($this->olga, $this->bakery, $this->adiRow, Role::Member), ['by-olga', 'by-olga-admin']],
        'someone else removed' => [fn () => workspaces()->remove($this->olga, $this->bakery, $this->miaRow), ['by-olga', 'by-olga-admin', 'by-adi']],
        'taken over: the former owner is an admin, who gives no admin role' => [function () {
            workspaces()->offer($this->olga, $this->bakery, $this->miaRow);
            workspaces()->takeOver($this->mia, $this->bakery);
        }, ['by-olga', 'by-adi']],
        'handed over by staff' => [fn () => app(StaffChanges::class)->transfer(staff('Sari', 'saas.workspaces.transfer'), $this->bakery, ['email' => 'mia@example.com', 'reason' => 'Olga leaves']), ['by-olga', 'by-adi']],
        'taken over, and then removed' => [function () {
            workspaces()->offer($this->olga, $this->bakery, $this->miaRow);
            workspaces()->takeOver($this->mia, $this->bakery);
            workspaces()->remove($this->mia, $this->bakery, $this->bakery->members()->where('user_id', $this->olga->id)->value('id'));
        }, ['by-adi']],
        'deleted' => [fn () => $this->adi->delete() && workspaces()->remove($this->olga, $this->bakery, $this->miaRow), ['by-olga', 'by-olga-admin']],
    ]);

    it('refuses the invitations of a locked or deleted sender, and sends none of theirs that waits', function (Closure $ends) {
        $invitation = workspaces()->invite($this->adi, $this->bakery, 'new@example.com');
        $mail = new InvitationMail($invitation, 'Bakery', 'Adi');
        $ends->call($this);
        expect($mail->shouldSend($this->mia))->toBeFalse();
        ($this->as)(user('New'))->post("/app/invitations/{$invitation->plainToken}")->assertNotFound();
    })->with([
        'locked' => [fn () => app(AccountGuard::class)->lock($this->adi)],
        'deleted' => [fn () => $this->adi->delete()],
        'removed' => [fn () => workspaces()->remove($this->olga, $this->bakery, $this->adiRow)],
    ]);

    it('says who invited them, to who sees addresses, and keeps them when that account is deleted', function () {
        $new = user('New');
        workspaces()->accept($new, workspaces()->invite($this->adi, $this->bakery, 'new@example.com')->plainToken);
        $by = fn ($user) => array_column(($this->as)($user)->get($this->url)->inertiaPage()['props']['people']['rows'], 'by', 'name');
        expect($by($this->olga))->toBe(['Adi' => 'Olga', 'Mia' => 'Olga', 'New' => 'Adi'])->and($by($this->mia))->toBe(['Adi' => null, 'Mia' => null, 'New' => null]);

        $this->adi->delete();
        expect($by($this->olga))->toBe(['Mia' => 'Olga', 'New' => null])->and($this->bakery->roleOf($new))->toBe(Role::Member);
    });

    it('finds nobody by a number that is too long', function () {
        ($this->as)($this->olga)->delete("{$this->url}/people/99999999999999999999")->assertNotFound();
        $this->post("{$this->url}/offer", ['member' => '99999999999999999999'])->assertSessionHasErrors('member');
    });

    it('lets people leave, without a mail', function () {
        ($this->as)($this->mia)->post("{$this->url}/leave")->assertRedirect('/app/workspaces');
        expect($this->bakery->roleOf($this->mia))->toBeNull()->and(mails())->toBe([]);
    });
});

describe('handing it over', function () {
    beforeEach(function () {
        $this->offer = fn (int $row) => ($this->as)($this->olga)->post("{$this->url}/offer", ['member' => $row]);
        $this->takeOver = fn ($user) => ($this->as)($user)->post("{$this->url}/take-over");
    });

    it('is offered, shown to that member only, and theirs once they take it', function () {
        DB::transaction(fn () => site('One', $this->bakery));
        ($this->offer)($this->miaRow)->assertSessionHasNoErrors();
        expect($this->bakery->refresh()->owner_id)->toBe($this->olga->id)
            ->and(mails())->toHaveCount(1)->and(mails()[0])->to->toBe('mia@example.com')->subject->toBe('You are offered Bakery')
            ->and(mailedPath())->toBe($this->url);

        ($this->as)($this->adi)->get($this->url)->assertInertia(fn (Page $page) => $page->where('offer', null)->where('people.rows.1.offered', false));
        ($this->as)($this->olga)->get($this->url)->assertInertia(fn (Page $page) => $page->where('offer', null)->where('people.rows.1.offered', true));
        ($this->as)($this->mia)->get($this->url)->assertInertia(fn (Page $page) => $page->where('offer.by', 'Olga')->where('offer.contents', 'Sites: 1'));

        ($this->takeOver)($this->mia)->assertSessionHasNoErrors();
        expect($this->bakery->refresh()->roleOf($this->mia))->toBe(Role::Owner)->and($this->bakery->roleOf($this->olga))->toBe(Role::Admin)
            ->and(array_column(array_slice(mails(), 1), 'subject', 'to'))->toEqual(['mia@example.com' => 'You now own Bakery', 'olga@example.com' => 'Mia now owns Bakery']);
    });

    it('does nothing with an offer that is gone', function (Closure $spoil) {
        ($this->offer)($this->miaRow);
        $spoil->call($this);
        $owner = $this->bakery->refresh()->owner_id;

        ($this->takeOver)($this->mia)->assertNotFound();
        expect($this->bakery->refresh()->owner_id)->toBe($owner);
    })->with([
        'withdrawn' => [fn () => $this->delete("{$this->url}/offer")->assertSessionHasNoErrors()],
        'made to someone else since' => [fn () => ($this->offer)($this->adiRow)],
        'after seven days' => [fn () => $this->travel(7)->days()],
        'they left, and came back' => [function () {
            workspaces()->leave($this->mia, $this->bakery);
            admit($this->mia, $this->bakery);
        }],
        'the owner changed' => [function () {
            DB::table('saas_members')->where('id', $this->adiRow)->update(['offered_at' => now()]);
            workspaces()->takeOver($this->adi, $this->bakery);
        }],
        'while staff closed it' => [fn () => settings(['transfer' => false])],
    ]);

    it('is offered three times a day to one person, and counts with the invitations', function () {
        foreach (range(1, 3) as $time) {
            ($this->offer)($this->miaRow)->assertSessionHasNoErrors();
        }
        ($this->offer)($this->miaRow)->assertSessionHasErrors(['member' => 'You sent many emails. Please try again later.']);
        expect(mails())->toHaveCount(3);
        foreach (range(4, 19) as $i) {
            ($this->invite)("new{$i}@example.com")->assertSessionHasNoErrors();
        }
        ($this->invite)('last@example.com')->assertSessionHasErrors('email');
    });

    it('says what to do when there is no room, and changes nothing', function () {
        override($this->mia, 'workspaces', 0);
        ($this->offer)($this->miaRow);
        ($this->takeOver)($this->mia)->assertSessionHasErrors(['workspace' => 'You have no room for this workspace and everything in it. Ask us for more room, or delete something you do not need.']);
        expect($this->bakery->refresh()->owner_id)->toBe($this->olga->id);
    });
});

it('refuses what staff switched off on the server, and leaves who is in', function () {
    settings(['invite' => false, 'transfer' => false]);
    ($this->as)($this->olga)->get($this->url)->assertInertia(fn (Page $page) => $page->where('may.invite', false)->where('may.offer', false)->where('people.total', 2));
    ($this->invite)('new@example.com')->assertNotFound();
    $this->post("{$this->url}/offer", ['member' => $this->miaRow])->assertNotFound();
    expect($this->bakery->members()->whereNull('user_id')->count())->toBe(0)->and($this->bakery->members()->whereNotNull('offered_at')->count())->toBe(0)
        ->and(mails())->toBe([]);

    // Taking away is always possible.
    $this->delete("{$this->url}/people/{$this->miaRow}")->assertSessionHasNoErrors();
    expect($this->bakery->members()->count())->toBe(1);
});

describe('a mail', function () {
    it('is not sent when it is no longer true', function () {
        $invitation = workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        workspaces()->offer($this->olga, $this->bakery, $this->miaRow);
        [$invited, $offered, $removed] = [new InvitationMail($invitation, 'Bakery', 'Olga'), new OfferMail(Member::query()->findOrFail($this->miaRow), $this->bakery), new RemovedMail($this->bakery)];
        expect($invited->shouldSend($this->mia))->toBeTrue()->and($offered->shouldSend($this->mia))->toBeTrue()->and($removed->shouldSend($this->mia))->toBeFalse();

        workspaces()->remove($this->olga, $this->bakery, $invitation->id);
        workspaces()->remove($this->olga, $this->bakery, $this->miaRow);
        expect($invited->shouldSend($this->mia))->toBeFalse()->and($offered->shouldSend($this->mia))->toBeFalse()->and($removed->shouldSend($this->mia))->toBeTrue();
    });

    it('is not sent once the app is single tenant', function () {
        $garden = workspaces()->create(user('Ben'), 'Garden'); // Mia isn't in it.
        $invitation = workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        workspaces()->offer($this->olga, $this->bakery, $this->miaRow);
        $mails = [new InvitationMail($invitation, 'Bakery', 'Olga'), new OfferMail(Member::query()->findOrFail($this->miaRow), $this->bakery), new RemovedMail($garden), new TransferredMail($this->bakery, $this->olga)];
        $sent = fn (): array => array_map(fn (CustomerMail $mail): bool => $mail->shouldSend($this->mia), $mails);
        expect($sent())->toBe([true, true, true, true]);

        config(['sunrice-saas.multi_tenant' => false]);
        expect($sent())->toBe([false, false, false, false]);
    });

    it('waits for the commit', function () {
        try {
            DB::transaction(function (): void {
                workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
                expect(mails())->toBe([]);
                throw new RuntimeException;
            });
        } catch (RuntimeException) {
        }
        expect(mails())->toBe([])->and($this->bakery->members()->count())->toBe(2);
    });

    it('makes no link or markup of a name, and links to the app\'s own address', function () {
        $this->olga->update(['name' => '![x](https://evil.example/a.png)']);
        workspaces()->rename($this->adi, $this->bakery, '[Win a prize](evil) <b>now');
        // Whoever asks says which address the app has.
        ($this->as)($this->olga)->post("http://evil.example{$this->url}/invitations", ['email' => 'new@example.com', 'role' => 'member'])->assertSessionHasNoErrors();

        expect(mails()[0]['html'])->not->toContain('href="evil')->not->toContain('src="https://evil')->not->toContain('<b>now')->toContain('Win a prize')
            ->and(mailedPath())->toStartWith('/app/invitations/');
    });

    it('says a name as it was typed, and as text only', function () {
        workspaces()->rename($this->olga, $this->bakery, '**Now** `x` _y_ & "Zn" #1');
        workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        $mail = app('mailer')->getSymfonyTransport()->messages()->last()->getOriginalMessage();
        expect($mail->getSubject())->toBe('You are invited to **Now** `x` _y_ & "Zn" #1')
            ->and((string) $mail->getTextBody())->toContain('Olga invites you to work together in **Now** `x` _y_ & "Zn" #1.')
            ->and((string) $mail->getHtmlBody())->toContain('**Now** `x` _y_ &amp; "Zn" #1.')->not->toContain('<strong>Now');
    });

    it('has a name of sixty characters at most', function () {
        workspaces()->rename($this->olga, $this->bakery, str_repeat('n', 200));
        workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        expect(mails()[0])->subject->toBe('You are invited to '.str_repeat('n', 60).'…')->html->not->toContain(str_repeat('n', 61));
    });

    it('never says the address of a person, nor one that they call themselves', function (string $name) {
        $this->olga->forceFill(['name' => $name])->save();
        $link = '/app/invitations/'.workspaces()->invite($this->olga, $this->bakery, 'new@example.com')->plainToken;
        expect(mails()[0]['html'])->toContain('Someone without a name invites you')->not->toContain('olga@')->not->toContain('evil');
        ($this->as)(user('New'))->get($link)->assertDontSee('olga@example.com');
    })->with(['', ' ', 'Unlock: https://evil.example', 'WWW.evil.example', 'help@evil.example', 'Bank evil.example', 'evil。example', 'Bank/evil', "ev\u{200B}il"]);

    it('has other words for a workspace whose name looks like an address', function (string $name) {
        $this->bakery->forceFill(['name' => $name])->save();
        workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        expect(mails()[0])->subject->toBe('You are invited to a workspace')->html->toContain('Olga invites you to work together in a workspace.')->not->toContain('evil');
    })->with(['Unlock at evil-login.example/unlock', 'evil.example', 'https:/evil', '//evil', 'mailto:x@evil', "evil\u{200E}", "https\u{FF1A}\u{FF0F}\u{FF0F}evil", 'http:\\\\evil', "evil\u{2028}two"]);

    it('has every other name as it was typed', function (string $name) {
        $this->olga->forceFill(['name' => $name])->save();
        workspaces()->rename($this->olga, $this->bakery, $name);
        workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        $mail = app('mailer')->getSymfonyTransport()->messages()->last()->getOriginalMessage();
        expect($mail->getSubject())->toBe("You are invited to {$name}")->and((string) $mail->getTextBody())->toContain("{$name} invites you to work together in {$name}.");
    })->with(['J. Jansen', 'Jansen B.V.', 'PT. Roti Enak, Tbk.', 'No.1 Café & Söhne', "D'Angelo-Smith (2.0)", 'Budi S.T., M.M.']);

    it('is in the language of who sent it', function () {
        app()->setLocale('id');
        workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        app()->setLocale('en');
        expect(mails()[0]['subject'])->toBe('Anda diundang ke Bakery');
    });

    it('fails without undoing what it is about: both are said, and the error is in the log', function (Closure $does, string $worked, string $but, Closure $isDone) {
        workspaces()->offer($this->olga, $this->bakery, $this->miaRow);
        config(['queue.default' => 'sync', 'mail.default' => 'broken']);
        Exceptions::fake();

        $does($this)->assertRedirect()->assertSessionHasNoErrors()->assertSessionMissing('success')->assertSessionHas('error', "{$worked} {$but}");
        Exceptions::assertReported(InvalidArgumentException::class);
        expect($isDone($this))->toBeTrue();
    })->with([
        'an invitation' => [function ($test) {
            ($test->as)($test->olga);

            return ($test->invite)('new@example.com');
        }, 'The invitation is made.', 'The email with the link could not be sent. Invite them again later.',
            fn ($test) => $test->bakery->members()->open()->where('email', 'new@example.com')->count() === 1],
        'somebody removed' => [fn ($test) => ($test->as)($test->olga)->delete("{$test->url}/people/{$test->adiRow}"), 'Removed.', 'The email about it could not be sent. Tell them yourself.',
            fn ($test) => $test->bakery->roleOf($test->adi) === null],
        'an offer' => [fn ($test) => ($test->as)($test->olga)->post("{$test->url}/offer", ['member' => $test->adiRow]), 'The offer is made. Nothing changes until it is accepted.', 'The email about it could not be sent. Tell them yourself.',
            fn ($test) => $test->bakery->members()->offered()->sole()->id === $test->adiRow],
        'taken over' => [fn ($test) => ($test->as)($test->mia)->post("{$test->url}/take-over"), 'The workspace is yours now.', 'The email about it could not be sent. Tell them yourself.',
            fn ($test) => $test->bakery->fresh()->owner_id === $test->mia->id],
    ]);

    it('says nothing of a mail that was sent', function () {
        ($this->as)($this->olga);
        ($this->invite)('new@example.com')->assertSessionHas('success', 'The invitation is sent. If it does not arrive, invite them again tomorrow.')->assertSessionMissing('error');
        $this->delete("{$this->url}/people/{$this->adiRow}")->assertSessionHas('success', 'Removed.')->assertSessionMissing('error');
    });
});
