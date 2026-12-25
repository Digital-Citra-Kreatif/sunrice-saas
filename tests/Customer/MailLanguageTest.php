<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Sunrice\Admin\Panels;
use Sunrice\Admin\Preferences\Preferences;
use Sunrice\Admin\Support\PanelLocale;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Mail\RemovedMail;
use Workbench\App\Models\User;

/** A mail is in the language that who gets it chose, whoever or whatever causes it. */
beforeEach(function () {
    Storage::fake('local');
    config(['mail.default' => 'array', 'sunrice-admin.locales' => ['en' => 'English', 'id' => 'Indonesia']]);
    $this->travelTo(CarbonImmutable::parse('2027-04-01 02:00'));
    [$this->olga, $this->mia] = [user('Olga'), user('Mia')];
    $this->chooses = fn (User $user, string $locale, string $panel = 'customer') => Panels::run($panel, fn () => app(Preferences::class)->set($user, PanelLocale::PREFERENCE, $locale));
    /** What was sent to this address since the last time: subject and text. */
    $this->read = function (string $address): string {
        $sent = Mail::mailer()->getSymfonyTransport()->messages()->map(fn ($sent) => $sent->getOriginalMessage())
            ->filter(fn ($mail): bool => $mail->getTo()[0]->getAddress() === $address);

        return $sent->map(fn ($mail): string => $mail->getSubject()."\n".html_entity_decode((string) $mail->getTextBody(), ENT_QUOTES | ENT_HTML5))->implode("\n");
    };
});

it('has the text, the dates and the amounts in that language, also from the scheduler', function (string $app, string $chosen, array $says) {
    app()->setLocale($app);
    rules(['plans' => true]);
    billing();
    ($this->chooses)($this->olga, $chosen);
    SettlePayment::run(payment($this->olga)->id);
    $this->travelTo('2027-04-25 02:00');
    $this->artisan('saas:tick')->assertSuccessful();
    expect(($this->read)('olga@example.com'))->toContain(...$says);
    expect(app()->getLocale())->toBe($app);
})->with([
    'Indonesian in an English app' => ['en', 'id', ['1 Mei 2027', 'Rp', 'Periode Studio Anda berakhir pada']],
    'English in an Indonesian app' => ['id', 'en', ['1 May 2027', 'IDR', 'Your period of Studio ends on']],
]);

it('writes each of two people in their own', function () {
    ($this->chooses)($this->mia, 'id');
    $bakery = workspaces()->create($this->olga, 'Bakery');
    site('One', $bakery);
    $row = admit($this->mia, $bakery);
    app()->setLocale('en');
    transfer($this->olga, $bakery, $row);
    expect(($this->read)('mia@example.com'))->toContain('Anda ditawari', 'Bakery sekarang milik Anda')->not->toContain('You now own')
        ->and(($this->read)('olga@example.com'))->toContain('Mia now owns Bakery')->not->toContain('mengambil alih');
});

it('is as before for who chose none, who has only an address, and when the sender says which', function () {
    $bakery = workspaces()->create($this->olga, 'Bakery');
    ($this->chooses)($this->mia, 'en', 'admin'); // For the panel of staff: another one.
    app()->setLocale('id');
    Notification::send($this->mia, new RemovedMail($bakery));
    expect(($this->read)('mia@example.com'))->toContain('Anda tidak lagi bergabung di Bakery');

    ($this->chooses)(user('Dina'), 'en');
    workspaces()->invite($this->olga, $bakery, 'dina@example.com');
    expect(($this->read)('dina@example.com'))->toContain('Anda diundang ke Bakery');

    ($this->chooses)($this->olga, 'id');
    $away = workspaces()->create($this->mia, 'Garage');
    Notification::send($this->olga, (new RemovedMail($away))->locale('en'));
    expect(($this->read)('olga@example.com'))->toContain('You are no longer in Garage');
});

it('has a day in the language of the text, whatever the clock speaks', function () {
    CarbonImmutable::setLocale('id');
    expect(Paper::day(CarbonImmutable::parse('2027-05-01')))->toBe('1 May 2027');
});
