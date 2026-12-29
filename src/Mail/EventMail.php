<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Notifications\Messages\MailMessage;

/**
 * Built-in events only. Jobs queued before the upgrade still call toMail
 * through Laravel's mail channel and need none of these properties.
 *
 * @method MailMessage toMail(object $person)
 *
 * @internal
 */
abstract class EventMail extends CustomerMail
{
    public string $address;

    public ?string $recipientName = null;

    public ?int $user = null;

    public function __construct(public readonly string $event, public readonly string $occurrence)
    {
        parent::__construct();
    }

    abstract public function allows(object $person): bool;

    public function sender(): string
    {
        return $this->brand;
    }
}
