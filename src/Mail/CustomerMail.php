<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Sunrice\Admin\Panel;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\Facades\Saas;

/**
 * A mail about somebody's workspace. It is sent after the commit, and only if
 * the app is still multi-tenant and it is still true by then. A queued one is
 * encrypted, since the table of the queue would show the link of an invitation.
 *
 * @internal
 */
abstract class CustomerMail extends Notification implements ShouldBeEncrypted, ShouldQueue
{
    use Queueable;

    /** Characters of a name in a mail. */
    private const LONGEST = 60;

    /** Not private: what a subclass inherits privately is lost in the queue. */
    protected readonly string $brand;

    public function __construct()
    {
        $this->brand = app(Panel::class)->mailBrand()->name; // A job has the staff's panel.
        $this->afterCommit();
        $this->locale = app()->getLocale();
    }

    /** @return list<string> */
    final public function via(): array
    {
        return ['mail'];
    }

    final public function shouldSend(object $person): bool
    {
        return Saas::multiTenant() && $this->isTrue($person);
    }

    /** @param  object  $person  who gets it: an account, or only an address */
    protected function isTrue(object $person): bool
    {
        return true;
    }

    final protected function message(string $subject): MailMessage
    {
        return (new MailMessage)->subject($subject)->greeting(__('Hello,'))->salutation(__('Regards,')."  \n".$this->brand);
    }

    /** A name somebody typed: one line, and not a story. */
    final protected static function plain(string $name): string
    {
        return Str::limit(Str::squish((string) preg_replace('/[\p{Cc}\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', ' ', $name)), self::LONGEST, '…');
    }

    /** That of a person can be anything, so one with an address in it isn't in our mail. */
    final protected static function person(string $name): string
    {
        return preg_match('~://|www\.|@~i', $name) === 1 ? __('Someone without a name') : self::plain($name);
    }

    /**
     * Names for in a sentence: new HtmlString(__($text, self::coded($names))).
     * The text of a mail is Markdown, and as entities they are what was typed
     * and nothing else.
     *
     * @param  array<string, string>  $names
     * @return array<string, string>
     */
    final protected static function coded(array $names): array
    {
        return array_map(fn (string $name): string => (string) preg_replace_callback('/[^\p{L}\p{N} ]/u', fn (array $sign): string => '&#'.mb_ord($sign[0]).';', $name), $names);
    }

    /**
     * On the app's own address: a request can claim to be for any other.
     *
     * @param  array<string, mixed>  $parameters
     */
    final protected function url(string $route, array $parameters): string
    {
        $name = 'sunrice.'.CustomerPanelProvider::ID.'.'.$route;
        $app = config('app.url');

        return rtrim(is_string($app) ? $app : '', '/').(Route::has($name) ? route($name, $parameters, absolute: false) : '');
    }
}
