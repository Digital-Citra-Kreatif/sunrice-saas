<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/** @internal */
final class RemovedMail extends EventMail
{
    private readonly int $workspaceId;

    private readonly string $workspace;

    public function __construct(Workspace $workspace, int $member = 0, private readonly ?int $removed = null)
    {
        parent::__construct('workspace.removed', "{$workspace->id}:{$member}");
        [$this->workspaceId, $this->workspace] = [$workspace->id, $workspace->name];
    }

    /** Not when they are back already. */
    protected function isTrue(object $person): bool
    {
        return $person instanceof Authenticatable && Access::role($person, Workspace::query()->find($this->workspaceId)) === null;
    }

    public function allows(object $person): bool
    {
        return $this->user === $this->removed && Scope::holds($this->workspaceId) && Scope::isWhole();
    }

    public function toMail(): MailMessage
    {
        $words = ['workspace' => self::workspace($this->workspace)];

        return $this->message(__('You are no longer in :workspace', $words))
            ->line(new HtmlString(__('You were removed from :workspace, so you cannot open it any more. What you made there stays in it.', self::coded($words))))
            ->line(__('Do you think this is a mistake? Then ask the owner of the workspace.'));
    }
}
