<?php

declare(strict_types=1);

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Queue\Events\JobExceptionOccurred;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Panels;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Mail\CustomerMail;
use Sunrice\Saas\Mail\InvitationMail;
use Sunrice\Saas\Mail\InvoiceMail;
use Sunrice\Saas\Mail\MidtransMail;
use Sunrice\Saas\Mail\OfferMail;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Mail\ProofMail;
use Sunrice\Saas\Mail\RemovedMail;
use Sunrice\Saas\Mail\TransferredMail;
use Workbench\App\Models\User;

/** As a package writes one, for customers. */
final class NewsMail extends CustomerMail
{
    public function toMail(): MailMessage
    {
        return $this->message('News')->line('There is news.');
    }
}

/** As a package writes one for the people who sell. */
final class StaffNewsMail extends CustomerMail
{
    protected function isForStaff(): bool
    {
        return true;
    }

    public function toMail(): MailMessage
    {
        return $this->message('News')->line('There is news.');
    }
}

/** Work in the queue that sends one of our mails, as the tick, a settled payment or a job of the app does. */
final class SendsMail implements ShouldQueue
{
    use Queueable;

    /** @param  class-string<CustomerMail>  $mail */
    public function __construct(private string $mail) {}

    public function handle(): void
    {
        sendMail($this->mail);
    }
}

/** Sends one that is true, to Ana. */
function sendMail(string $mail): void
{
    $ana = User::query()->firstWhere('name', 'Ana');
    [$ben, $cleo] = [user('Ben'), user('Cleo')];
    $bakery = workspaces()->create($ben, 'Bakery');
    $waits = fn (): Payment => tap(payment($ana), fn (Payment $payment) => $payment->forceFill(['status' => PaymentStatus::Review])->save());
    Notification::send($ana, match ($mail) {
        InvitationMail::class => new InvitationMail(workspaces()->invite($ben, $bakery, 'dina@example.com'), 'Bakery', 'Ben'),
        OfferMail::class => new OfferMail($bakery->members()->findOrFail(tap(admit($cleo, $bakery), fn (int $row) => workspaces()->offer($ben, $bakery, $row))), $bakery),
        RemovedMail::class => new RemovedMail($bakery),
        TransferredMail::class => new TransferredMail($bakery, $ben),
        InvoiceMail::class => new InvoiceMail(invoice($ana), isMade: true),
        PaymentMail::class => new PaymentMail(payment($ana)),
        ProofMail::class => new ProofMail($waits()),
        MidtransMail::class => new MidtransMail(payment($ana), 'new'),
        default => new $mail,
    });
}

/** Works through the queue as a server does, and gives the names that mails to Ana are signed with. The tests before it use memory too, so it may have more. */
function signedBy(): array
{
    test()->artisan('queue:work', ['--stop-when-empty' => true, '--tries' => 1, '--sleep' => 0, '--memory' => 4096])->assertSuccessful();
    expect(DB::table('jobs')->count())->toBe(0);

    return Mail::mailer()->getSymfonyTransport()->messages()
        ->map(fn ($sent) => $sent->getOriginalMessage())->filter(fn ($sent): bool => $sent->getTo()[0]->getAddress() === 'ana@example.com')
        ->map(fn ($sent): string => preg_match('/Regards,\s+(\S+)/', (string) $sent->getTextBody(), $name) === 1 ? $name[1] : '?')->values()->all();
}

beforeEach(function () {
    Storage::fake('local');
    config(['queue.default' => 'database', 'mail.default' => 'array']);
    rules(['plans' => true]);
    billing();
    user('Ana');
    Event::listen(JobExceptionOccurred::class, fn (JobExceptionOccurred $event) => $this->fail((string) $event->exception));
});

dataset('mails', [
    [InvitationMail::class, 'Acme'], [OfferMail::class, 'Acme'], [RemovedMail::class, 'Acme'], [TransferredMail::class, 'Acme'], [InvoiceMail::class, 'Acme'], [PaymentMail::class, 'Acme'],
    [ProofMail::class, 'Admin'], [MidtransMail::class, 'Admin'], [NewsMail::class, 'Acme'], [StaffNewsMail::class, 'Admin'],
]);

it('is signed by the panel of who gets it, when a job sends it', function (string $mail, string $name) {
    dispatch(new SendsMail($mail));
    expect(signedBy())->toBe([$name]);
})->with('mails');

it('is so too when somebody is in the customer panel', function (string $mail, string $name) {
    Route::get('/app/send', ['uses' => fn () => sendMail($mail), 'middleware' => ['web'], Panels::ROUTE => 'customer']);
    $this->get('/app/send')->assertOk();
    expect(signedBy())->toBe([$name]);
})->with('mails');

it('knows of every mail there is', function () {
    $all = array_map(fn ($file): string => 'Sunrice\\Saas\\Mail\\'.$file->getBasename('.php'), File::files(__DIR__.'/../../src/Mail'));
    $mails = array_values(array_filter($all, fn (string $class): bool => is_subclass_of($class, CustomerMail::class) && ! (new ReflectionClass($class))->isAbstract()));
    expect($mails)->toEqualCanonicalizing([InvitationMail::class, OfferMail::class, RemovedMail::class, TransferredMail::class, InvoiceMail::class, PaymentMail::class, ProofMail::class, MidtransMail::class]);
});

it('has the name of the staff\'s panel in an app without customers', function () {
    $this->deploy();
    config(['mail.default' => 'array']);
    expect((new MidtransMail(payment(User::query()->sole()), 'new'))->toMail()->salutation)->toContain('Admin')
        ->and((new NewsMail)->toMail()->salutation)->toContain(app(Panel::class)->brandName());
});
