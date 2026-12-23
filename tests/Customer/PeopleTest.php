<?php

declare(strict_types=1);

use Illuminate\Queue\Events\JobProcessing;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Page;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Mail\InvitationMail;
use Sunrice\Saas\Mail\OfferMail;
use Sunrice\Saas\Mail\RemovedMail;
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
        ($this->invite)('New@Example.com')->assertSessionHasNoErrors()->assertSessionHas('success', 'The invitation is sent.');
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
        ($this->as)(user('Ben'))->get($link)->assertForbidden()->assertDontSee(['Bakery', 'Olga', 'new@example.com'])
            ->assertInertia(fn (Page $page) => $page->where('title', 'This invitation is for another address.')->missing('invitation'));
        $this->post($link)->assertNotFound();
        expect($this->bakery->members()->count())->toBe(3);

        // Nor does it help to have the address without having shown it is theirs.
        ($this->as)(user('New', ['email_verified_at' => null]))->get($link)->assertRedirect('/account/verify');
        $this->post($link)->assertRedirect('/account/verify');
        expect($this->bakery->members()->whereNotNull('user_id')->count())->toBe(2);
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
        ($this->invite)('NEW@example.com')->assertSessionHasErrors(['email' => 'You sent many invitations. Please try again later.']);
        foreach (range(5, 20) as $i) {
            ($this->invite)("new{$i}@example.com")->assertSessionHasNoErrors();
        }
        ($this->invite)('last@example.com')->assertSessionHasErrors('email');
        expect(mails())->toHaveCount(19);

        ($this->as)($this->olga);
        ($this->invite)('last@example.com')->assertSessionHasNoErrors();
    });

    it('is one of fifty at most, old ones not counted, and replacing one is not another', function () {
        $rows = fn (int $many, $at) => array_map(fn (int $i): array => ['workspace_id' => $this->bakery->id, 'email' => "{$at->day}-{$i}@example.com", 'role' => 'member', 'created_at' => $at, 'updated_at' => $at], range(1, $many));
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
            ->and($this->bakery->members()->where('email', 'friend@example.com')->exists())->toBeTrue();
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
        expect($invited->shouldSend())->toBeTrue()->and($offered->shouldSend())->toBeTrue()->and($removed->shouldSend($this->mia))->toBeFalse();

        workspaces()->remove($this->olga, $this->bakery, $invitation->id);
        workspaces()->remove($this->olga, $this->bakery, $this->miaRow);
        expect($invited->shouldSend())->toBeFalse()->and($offered->shouldSend())->toBeFalse()->and($removed->shouldSend($this->mia))->toBeTrue();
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
        workspaces()->rename($this->adi, $this->bakery, '[Win a prize](https://evil.example) <b>now</b>');
        // Whoever asks says which address the app has.
        ($this->as)($this->olga)->post("http://evil.example{$this->url}/invitations", ['email' => 'new@example.com', 'role' => 'member'])->assertSessionHasNoErrors();

        expect(mails()[0]['html'])->not->toContain('href="https://evil')->not->toContain('src="https://evil')->not->toContain('<b>now')->toContain('Win a prize')
            ->and(mailedPath())->toStartWith('/app/invitations/');
    });

    it('is in the language of who sent it', function () {
        app()->setLocale('id');
        workspaces()->invite($this->olga, $this->bakery, 'new@example.com');
        app()->setLocale('en');
        expect(mails()[0]['subject'])->toBe('Anda diundang ke Bakery');
    });
});
