<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Saas\Customer\Contents;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;

/** @internal */
final class OfferMail extends EventMail
{
    private readonly ?string $offeredAt;

    private readonly int $member;

    private readonly int $workspaceId;

    private readonly string $workspace;

    /** How many of what, or the text in a mail that an older version left in the queue. */
    private readonly mixed $contents;

    public function __construct(Member $to, Workspace $workspace, ?string $occurrence = null)
    {
        $this->offeredAt = $to->offered_at?->toDateTimeString();
        parent::__construct('workspace.offered', $to->id.':'.($occurrence ?? $this->offeredAt));
        [$this->member, $this->workspaceId, $this->workspace, $this->contents] = [$to->id, $workspace->id, $workspace->name, Contents::count($workspace)];
    }

    protected function isTrue(object $person): bool
    {
        return Member::query()->offered()->whereKey($this->member)->exists();
    }

    public function allows(object $person): bool
    {
        return Scope::isWhole() && Scope::holds($this->workspaceId) && Member::query()->offered()->whereKey($this->member)->where('user_id', $this->user)->where('workspace_id', $this->workspaceId)->where('offered_at', $this->offeredAt)->exists();
    }

    public function toMail(): MailMessage
    {
        $words = ['workspace' => self::workspace($this->workspace), 'contents' => Contents::said($this->contents)];

        return $this->message(__('You are offered :workspace', $words))
            ->line(new HtmlString(__('The owner of :workspace would like you to take it over. In it: :contents.', self::coded($words))))
            ->line(__('It then counts for your account, and the owner until now stays in it as a workspace admin.'))
            ->action(__('See the offer'), $this->url('workspaces.show', ['workspace' => $this->workspaceId]))
            ->line(__('Nothing changes until you take it over. The offer stands for :days days.', ['days' => Workspaces::OFFER_DAYS]));
    }
}
