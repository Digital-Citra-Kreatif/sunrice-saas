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

/**
 * A mail about somebody's workspace. It is sent after the commit, and only if
 * it is still true by then: `shouldSend()` asks again. A queued one is
 * encrypted, since the table of the queue would show the link of an invitation.
 *
 * @internal
 */
abstract class CustomerMail extends Notification implements ShouldBeEncrypted, ShouldQueue
{
    use Queueable;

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

    final protected function message(string $subject): MailMessage
    {
        return (new MailMessage)->subject($subject)->greeting(__('Hello,'))->salutation(__('Regards,')."  \n".$this->brand);
    }

    /** A name somebody typed. The text of a mail is Markdown: brackets could make a link of it. */
    final protected static function plain(string $name): string
    {
        return str_replace(['[', ']'], ['(', ')'], Str::squish($name));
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
