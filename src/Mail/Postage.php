<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

/**
 * Our mail is not for bothering people with: how much of it one person can
 * send, and one mailbox gets. Each is counted first, so requests at once
 * don't all pass.
 *
 * @internal
 */
final class Postage
{
    /** What one person can send in an hour, and to one mailbox in a day. */
    private const PER_HOUR = 20;

    private const TO_ONE_MAILBOX = 3;

    /** What one mailbox gets in a day, whoever sends it: so much more that a few people can't use it up for the others. */
    private const FROM_ALL = 20;

    /** Whether this person can send one more to this address. They are told. */
    public static function canSend(mixed $person, string $email): bool
    {
        $person = is_scalar($person) ? (string) $person : '';

        return RateLimiter::hit("saas-mail-from:{$person}", 3600) <= self::PER_HOUR
            && RateLimiter::hit("saas-mail-from:{$person}:".self::mailbox($email), 86400) <= self::TO_ONE_MAILBOX;
    }

    /** Whether this address can get one more. Nobody is told that it can't: that would say what others sent. */
    public static function canReceive(string $email): bool
    {
        return RateLimiter::hit('saas-mail-to:'.self::mailbox($email), 86400) <= self::FROM_ALL;
    }

    /** ana+1@example.com and ana+2@example.com are both read by Ana, and Gmail reads over the dots too. */
    private static function mailbox(string $email): string
    {
        $email = (string) preg_replace(['/\+[^@]*(?=@)/', '/@googlemail\.com$/'], ['', '@gmail.com'], Str::lower(trim($email)));

        return hash('sha256', str_ends_with($email, '@gmail.com') ? str_replace('.', '', $email) : $email);
    }
}
