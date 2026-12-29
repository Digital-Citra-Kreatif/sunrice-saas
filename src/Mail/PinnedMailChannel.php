<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Notifications\Channels\MailChannel;

/** @internal Laravel's encrypted fallback must address only this delivery, even if the route now lists more people. */
final class PinnedMailChannel extends MailChannel
{
    /** @return array<string, string|null> */
    protected function getRecipients($notifiable, $notification, $message): array
    {
        return $notification instanceof EventMail ? [$notification->address => $notification->recipientName] : [];
    }
}
