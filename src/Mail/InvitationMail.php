<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Workspaces;

/** @internal */
final class InvitationMail extends EventMail
{
    private readonly string $token;

    private readonly string $workspace;

    private readonly string $inviter;

    public function __construct(Member $invitation, string $workspace, string $inviter)
    {
        parent::__construct('workspace.invited', (string) $invitation->id);
        [$this->workspace, $this->inviter] = [self::workspace($workspace), self::person($inviter)];
        $this->token = (string) $invitation->plainToken;
    }

    protected function isTrue(object $person): bool
    {
        return Workspaces::invitation($this->token)->exists();
    }

    public function allows(object $person): bool
    {
        return Workspaces::invitation($this->token)->where('email', $this->address)->exists();
    }

    public function toMail(): MailMessage
    {
        return $this->message(__('You are invited to :workspace', ['workspace' => $this->workspace]))
            ->line(new HtmlString(__(':name invites you to work together in :workspace.', self::coded(['name' => $this->inviter, 'workspace' => $this->workspace]))))
            ->action(__('See the invitation'), $this->url('invitations.show', ['token' => $this->token]))
            ->line(__('Sign in with this email address, or make an account with it. The link works once, for :days days.', ['days' => Workspaces::INVITATION_DAYS]))
            ->line(__('If you do not know this person, you can ignore this email.'));
    }
}
