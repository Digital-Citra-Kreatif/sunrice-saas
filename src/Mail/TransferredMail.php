<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Saas\Customer\Contents;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Scope;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * To the owner until now, and to the new one.
 *
 * @internal
 */
final class TransferredMail extends EventMail
{
    private readonly int $workspaceId;

    private readonly string $workspace;

    /** How many of what, or the text in a mail that an older version left in the queue. */
    private readonly mixed $contents;

    private readonly string $name;

    private readonly mixed $owner;

    public function __construct(Workspace $workspace, Model&Authenticatable $owner, int $member = 0, private readonly mixed $previous = null)
    {
        parent::__construct('workspace.transferred', "{$workspace->id}:{$member}");
        $this->workspaceId = $workspace->id;
        [$this->workspace, $this->contents] = [$workspace->name, Contents::count($workspace)];
        [$this->name, $this->owner] = [Words::called($owner), Access::id($owner)];
    }

    public function allows(object $person): bool
    {
        $workspace = Workspace::query()->find($this->workspaceId);

        return Scope::isWhole() && in_array($this->user, [$this->previous, $this->owner], true) && $workspace?->owner_id === $this->owner && $person instanceof Authenticatable
            && Access::role($person, $workspace) === ($this->user === $this->owner ? Role::Owner : Role::Admin);
    }

    public function toMail(Authenticatable $person): MailMessage
    {
        $words = ['workspace' => self::workspace($this->workspace), 'contents' => Contents::said($this->contents), 'name' => self::person($this->name)];

        return Access::id($person) === $this->owner
            ? $this->message(__('You now own :workspace', $words))->line(new HtmlString(__('You now own :workspace, with everything in it: :contents. It counts for your account.', self::coded($words))))
            : $this->message(__(':name now owns :workspace', $words))->line(new HtmlString(__(':name took over :workspace, with everything in it: :contents. It no longer counts for your account. You are a workspace admin there.', self::coded($words))));
    }
}
