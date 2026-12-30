<?php

declare(strict_types=1);

namespace Sunrice\Saas\Mail;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Traits\Localizable;
use Sunrice\Admin\Panel;
use Sunrice\Notifications\Definition;
use Sunrice\Notifications\Engine;
use Sunrice\Notifications\Letter;
use Sunrice\Notifications\Registry;
use Sunrice\Notifications\RichText;
use Sunrice\Notifications\Store;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Access;
use Symfony\Component\Mime\Email;

/**
 * The channel for new mail. The encrypted delivery is the only queued copy.
 *
 * @phpstan-type Copy array{subject:string,preheader:string,heading:string,body:string}
 *
 * @internal
 */
final class Emails
{
    use Localizable;

    private const LABELS = [
        'invoice.issued' => 'New invoice',
        'plan.renewal' => 'Plan renewal invoice',
        'plan.ending' => 'Your plan ends soon',
        'plan.grace' => 'Your grace period has started',
        'plan.last_day' => 'Last day of your grace period',
        'plan.activated' => 'Payment received and plan active',
        'payment.received' => 'Renewal payment received',
        'payment.rejected' => 'Payment rejected',
        'payment.refunded' => 'Refund sent',
        'payment.proof' => 'Transfer proof to review',
        'midtrans.waits' => 'Midtrans payment to review',
        'midtrans.back' => 'Midtrans payment reversed',
        'midtrans.new' => 'Check the payment status in Midtrans',
        'workspace.invited' => 'Workspace invitation',
        'workspace.offered' => 'Workspace ownership offer',
        'workspace.transferred' => 'Workspace ownership changed',
        'workspace.removed' => 'Workspace access ended',
    ];

    public static function register(Registry $registry): void
    {
        foreach (self::LABELS as $event => $label) {
            if (! Saas::multiTenant() && ! str_starts_with($event, 'midtrans.')) {
                continue;
            }
            $key = 'saas.'.$event;
            $messages = [];
            foreach (['en', 'id'] as $language) {
                $subject = __($label, [], $language);
                $messages[$language] = ['subject' => $subject, 'preheader' => '', 'heading' => __('A message from {brand}', [], $language), 'body' => '<p>'.e($subject).'</p>'];
            }
            $registry->register(new Definition(
                key: $key, label: static fn () => __($label),
                types: ['brand' => 'text'], sample: ['brand' => 'Studio'],
                values: static fn (EventMail $mail) => ['brand' => $mail->sender()],
                identity: static fn (EventMail $mail) => $mail->occurrence,
                recipients: ['email' => static fn (EventMail $mail) => [$mail->address]],
                messages: $messages, system: true, providersOnly: true,
                locale: static fn (EventMail $mail) => $mail->locale,
                deliver: self::deliver(...),
                prepare: (new self)->prepare(...),
                fieldLabels: ['brand' => static fn () => __('Panel name')],
                recipientLabels: ['email' => static fn () => self::audience($event)],
                overlapLabel: static fn () => __('Several active notifications use this event. Only the first in the list that matches is sent.'),
            ));
        }
    }

    /** Who gets it, for the editor. */
    private static function audience(string $event): string
    {
        return match ($event) {
            'payment.proof', 'midtrans.waits', 'midtrans.back', 'midtrans.new' => __('Payment reviewer'),
            'workspace.invited' => __('Invited person'),
            'workspace.offered' => __('Proposed new owner'),
            'workspace.transferred' => __('Previous and new owner'),
            'workspace.removed' => __('Removed member'),
            default => __('Customer'),
        };
    }

    /**
     * @param  array{messages:array<string,Copy>}  $rule
     * @param  array<string,string>  $values
     * @param  non-empty-list<string>  $addresses
     */
    private static function deliver(EventMail $mail, string $id, array $rule, array $values, string $locale, array $addresses): void
    {
        $key = 'saas.'.$mail->event;
        $language = isset($rule['messages'][$locale]) ? $locale : 'en';
        $copy = $rule['messages'][$language];
        $useOriginal = $copy['subject'] === __(self::LABELS[$mail->event], [], $language);

        // With immediate delivery the caller can still report a missing mailer.
        if (config('queue.default') === 'sync') {
            Mail::mailer();
        }

        // Even overlapping rules may send this occurrence to this address only once.
        app(Engine::class)->enqueue($key, $mail->occurrence, 'system:'.$key, $addresses[0], compact('mail', 'copy', 'useOriginal', 'id'));
    }

    public static function queue(mixed $person, EventMail $mail): void
    {
        if (! is_object($person)) {
            return;
        }
        $mail = clone $mail;
        if (! Schema::hasTable('sn_deliveries') || ! Schema::hasTable('sn_rules')) {
            foreach (self::recipients($person, $mail) as $copy) {
                Notification::send($person, $copy);
            }

            return;
        }
        $mail->via($person);
        Notification::sendNow($person, $mail, [self::class]);
    }

    public function send(object $person, EventMail $mail): void
    {
        foreach (self::recipients($person, $mail) as $copy) {
            app(Engine::class)->dispatch('saas.'.$copy->event, $copy);
        }
    }

    /** @return iterable<EventMail> */
    private static function recipients(object $person, EventMail $mail): iterable
    {
        if (! $person instanceof AnonymousNotifiable) {
            if (! $person instanceof Model || ! is_int($person->getKey())) {
                return;
            }
            $mail->user = $person->getKey();
        }
        foreach (self::addresses($person, $mail) as $address => $name) {
            $copy = clone $mail;
            $copy->address = $address;
            $copy->recipientName = $name;
            yield $copy;
        }
    }

    public static function matches(object $person, EventMail $mail): bool
    {
        return ($mail->user === null ? $person instanceof AnonymousNotifiable
            : $person instanceof Authenticatable && Access::id($person) === $mail->user && Saas::isCustomer($person))
            && array_key_exists($mail->address, self::addresses($person, $mail)) && $mail->allows($person);
    }

    /** @return array<string, string|null> */
    private static function addresses(object $person, EventMail $mail): array
    {
        $route = method_exists($person, 'routeNotificationFor') ? $person->routeNotificationFor('mail', $mail) : null;
        $addresses = [];
        foreach (is_array($route) ? $route : [$route] as $address => $name) {
            if (is_numeric($address)) {
                $address = is_object($name) ? ($name->email ?? null) : $name;
                $name = null;
            }
            if (! is_string($address) || strlen($address) > 254 || ! filter_var($address, FILTER_VALIDATE_EMAIL)
                || ($name !== null && (! is_string($name) || preg_match('/[\r\n]/', $name)))) {
                continue;
            }
            $addresses[strtolower($address)] ??= $name;
        }

        return $addresses;
    }

    /** @param array{mail:EventMail,copy:Copy,useOriginal:bool,id:string} $payload */
    private function prepare(array $payload, string $address): ?Closure
    {
        $rule = app(Store::class)->rules()[$payload['id']] ?? null;
        if (! is_array($rule) || ($rule['enabled'] ?? false) !== true) {
            return null;
        }
        $mail = $payload['mail'];
        $person = $mail->user === null ? (new AnonymousNotifiable)->route('mail', $address)
            : app(Panel::class)->getUserModel()::query()->find($mail->user);
        if ($address !== $mail->address || $person === null || ! $mail->shouldSend($person)) {
            return null;
        }

        $letter = $this->withLocale($mail->locale, static function () use ($mail, $person, $payload): Letter {
            $details = $mail->toMail($person);
            $copy = $payload['copy'];
            $tags = ['{brand}' => $mail->sender()];
            $subject = $payload['useOriginal'] ? $details->subject : strtr($copy['subject'], $tags);
            $html = view()->file(__DIR__.'/../../resources/views/email.blade.php', [
                'details' => $details->data(), 'brand' => ['name' => $mail->sender()], 'locale' => $mail->locale,
                'heading' => strtr($copy['heading'], $tags), 'preheader' => strtr($copy['preheader'], $tags),
                'body' => strtr(RichText::clean($copy['body']), ['{brand}' => e($mail->sender())]),
            ])->render();
            $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5).($details->actionUrl ? "\n".$details->actionUrl : '');

            return (new Letter((string) preg_replace('/[\r\n]+/', ' ', (string) $subject), $html))
                ->withSymfonyMessage(static fn (Email $email) => $email->text($text));
        });

        $mailer = Mail::to([['email' => $address, 'name' => $mail->recipientName]]);

        return static function () use ($mailer, $letter): void {
            if ($mailer->send($letter) === null && ! Mail::isFake()) {
                throw new \RuntimeException;
            }
        };
    }
}
