<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Panels;
use Sunrice\Admin\Preferences\Preferences;
use Sunrice\Admin\Support\PanelLocale;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\Facades\Saas;

/**
 * A mail about somebody's workspace. It is sent after the commit, and only if
 * the app is still multi-tenant and it is still true by then. A queued one is
 * encrypted, since the table of the queue would show the link of an invitation.
 *
 * Another package can extend it: answer in isTrue() whether they may still
 * have it, and make the text in toMail() with message(), and with coded() for
 * every name. A mail to the people who sell says so in isForStaff().
 *
 * It is in the language that the person who gets it chose in their panel. Who
 * chose none, or has only an address, gets that of who causes it. So make
 * every text in toMail(), and none in the constructor. locale() goes before both.
 *
 * @api
 */
abstract class CustomerMail extends Notification implements ShouldBeEncrypted, ShouldQueue
{
    use Queueable;

    /** Characters of a name in a mail. */
    private const LONGEST = 60;

    /** Not private: what a subclass inherits privately is lost in the queue. */
    protected readonly string $brand;

    /** Of who causes it. */
    protected readonly string $language;

    protected bool $hasLocale = false;

    public function __construct()
    {
        $this->brand = $this->panel()->mailBrand()->name;
        $this->afterCommit();
        $this->language = app()->getLocale();
    }

    /** @param  string  $locale */
    public function locale($locale): static
    {
        $this->hasLocale = true;

        return parent::locale($locale);
    }

    /**
     * Laravel asks this for each person before it queues theirs, so here the
     * mail gets their language.
     *
     * @return list<string>
     */
    final public function via(object $person): array
    {
        if (! $this->hasLocale) {
            $this->locale = $this->chosenBy($person) ?? $this->language;
        }

        return [$this instanceof EventMail && isset($this->address) ? PinnedMailChannel::class : 'mail'];
    }

    private function chosenBy(object $person): ?string
    {
        // Each panel keeps its own choice.
        $chosen = $person instanceof Authenticatable
            ? Panels::run($this->panel()->getId(), fn (): mixed => app(Preferences::class)->get($person, PanelLocale::PREFERENCE)) : null;

        return PanelLocale::valid($chosen) ? $chosen : null;
    }

    final public function shouldSend(object $person): bool
    {
        // Jobs queued before the registry was installed have no pinned address.
        return (Saas::multiTenant() || $this->isForSeller())
            && (! $this instanceof EventMail || ! isset($this->address) || Emails::matches($person, $this))
            && $this->isTrue($person);
    }

    /** Whether it is about money, for the one who sells: that is sent in single tenant too. */
    protected function isForSeller(): bool
    {
        return false;
    }

    /** Whether it is to the people who sell. It is then signed with the name of their panel, and else with that of the customer panel. */
    protected function isForStaff(): bool
    {
        return $this->isForSeller();
    }

    /** Of who gets it. Not the panel of now: a job always has that of staff, and a customer can cause a mail to staff. */
    private function panel(): Panel
    {
        $customers = array_find(Panels::all(), fn (Panel $panel): bool => $panel->getId() === CustomerPanelProvider::ID);

        return $this->isForStaff() ? Panels::default() : $customers ?? Panels::default();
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

    /** The name of a workspace, as its owner typed it. */
    final protected static function workspace(string $name): string
    {
        return self::plain($name) ?? __('a workspace');
    }

    final protected static function person(string $name): string
    {
        return self::plain($name) ?? __('Someone without a name');
    }

    /**
     * One line, and not a story. Null for one that a mail program could make
     * a link of, or that has something in it nobody sees. "J. Jansen" and
     * "Jansen B.V." are names: after the dot of an address come two letters.
     */
    private static function plain(string $name): ?string
    {
        $address = '~[\p{L}\p{M}\p{N}-][.\x{2024}\x{3002}\x{FF0E}\x{FF61}]\p{L}[\p{L}\p{M}\p{N}-]|[/\\\\@\x{2044}\x{2215}\x{FF0F}\x{FF20}\x{FE6B}]~u';
        $unseen = '/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\x{034F}\x{115F}\x{1160}\x{2800}\x{3164}\x{FFA0}]/u';

        return preg_match($address, $name) === 0 && preg_match($unseen, $name) === 0 ? Str::limit(Str::squish($name), self::LONGEST, '…') : null;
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
    final protected function url(string $route, array $parameters, string $panel = CustomerPanelProvider::ID): string
    {
        $name = "sunrice.{$panel}.{$route}";
        $app = config('app.url');

        return rtrim(is_string($app) ? $app : '', '/').(Route::has($name) ? route($name, $parameters, absolute: false) : '');
    }
}
