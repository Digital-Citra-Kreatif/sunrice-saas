<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Workspace;

/** @internal */
final class RemovedMail extends CustomerMail
{
    private readonly int $workspaceId;

    private readonly string $workspace;

    public function __construct(Workspace $workspace)
    {
        parent::__construct();
        [$this->workspaceId, $this->workspace] = [$workspace->id, self::workspace($workspace->name)];
    }

    /** Not when they are back already. */
    protected function isTrue(object $person): bool
    {
        return $person instanceof Authenticatable && Access::role($person, Workspace::query()->find($this->workspaceId)) === null;
    }

    public function toMail(): MailMessage
    {
        return $this->message(__('You are no longer in :workspace', ['workspace' => $this->workspace]))
            ->line(new HtmlString(__('You were removed from :workspace, so you cannot open it any more. What you made there stays in it.', self::coded(['workspace' => $this->workspace]))))
            ->line(__('Do you think this is a mistake? Then ask the owner of the workspace.'));
    }
}
