<?php

declare(strict_types=1);

use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Http\UploadedFile;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\HtmlString;
use Illuminate\Validation\ValidationException;
use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Mail\CustomerMail;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Support\PrivateFiles;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Workbench\App\Models\User;

/** What a package that isn't this one can do with what is public here. */
final class LetterFiles extends PrivateFiles
{
    protected static function diskSetting(): string
    {
        return 'letters.disk';
    }

    public static function add(mixed $file, string $field = 'attachment', int $kilobytes = 100): string
    {
        [$bytes, $kind] = self::take($file, $field, $kilobytes);

        return self::store('letters/7', $bytes, $kind);
    }

    public static function send(?string $path): StreamedResponse
    {
        return self::respond($path, "Letter 7\r\n../\"x");
    }
}

final class LetterMail extends CustomerMail
{
    public function __construct(private readonly string $from)
    {
        parent::__construct();
    }

    protected function isTrue(object $person): bool
    {
        return $person instanceof User && Saas::isCustomer($person);
    }

    public function toMail(object $person): MailMessage
    {
        return $this->message('A letter')->line(new HtmlString(__(':name wrote to you.', self::coded(['name' => self::person($this->from)]))))->action('Read it', $this->url('dashboard', []));
    }
}

beforeEach(function () {
    config(['letters.disk' => 'local']);
    Storage::fake('local');
    $this->file = fn (string $name, string $bytes): UploadedFile => UploadedFile::fake()->createWithContent($name, $bytes);
    $this->ana = user('Ana');
});

it('says that they are public', function (string $class) {
    expect((new ReflectionClass($class))->getDocComment())->toContain('@api')->not->toContain('@internal');
})->with([PrivateFiles::class, CustomerMail::class, Allowance::class, Saas::class]);

describe('who may be a customer', function () {
    it('is who the panel lets in', function (Closure $change, bool $may) {
        $change($this->ana);
        expect(Saas::isCustomer($this->ana))->toBe($may);
        $this->actingAs(User::query()->findOrFail($this->ana->id), Account::guard())->get('/app')->assertStatus($may ? 200 : 302);
    })->with([
        'anybody, also without a workspace' => [fn () => null, true],
        'not without a verified address, whatever the model in memory says' => [fn () => User::query()->update(['email_verified_at' => null]), false],
        'not when locked' => [fn (User $user) => app(AccountGuard::class)->lock($user), false],
    ]);

    it('is nobody without an account, and nobody in single tenant', function () {
        expect([Saas::isCustomer(null), Saas::isCustomer(new User)])->toBe([false, false]);
        config(['sunrice-saas.multi_tenant' => false]);
        expect(Saas::isCustomer($this->ana))->toBeFalse();
    });
});

describe('the name of a plan', function () {
    it('is that of the plan that counts now', function (SubscriptionStatus $status, ?string $name) {
        plan($this->ana, [], $status);
        expect(Saas::for($this->ana)->planName())->toBe($name)->and(Saas::for(user('Ben'))->planName())->toBeNull();
    })->with([[SubscriptionStatus::Trialing, 'Studio'], [SubscriptionStatus::Active, 'Studio'], [SubscriptionStatus::Grace, 'Studio'], [SubscriptionStatus::Ended, null]]);

    it('is there for a free one, and not for nobody or in single tenant', function () {
        plan($this->ana, []);
        DB::table('saas_products')->update(['name' => 'Free', 'monthly_price' => 0]);
        expect([Saas::for($this->ana)->planName(), Saas::for(null)->planName()])->toBe(['Free', null]);
        config(['sunrice-saas.multi_tenant' => false]);
        expect(Saas::for($this->ana)->planName())->toBeNull();
    });
});

describe('files', function () {
    it('are drawn again, or leave as a download', function () {
        $picture = LetterFiles::add(picture('x.php'));
        $pdf = LetterFiles::add(($this->file)('x.jpg', "%PDF-1.4\nhello"));
        expect($picture)->toMatch('~^letters/7/\w{40}\.jpg$~')->and(Storage::disk('local')->get($picture))->not->toContain('secret')->and($pdf)->toEndWith('.pdf');
        foreach ([[$picture, 'image/jpeg', 'inline; filename=Letter-7-x.jpg'], [$pdf, 'application/pdf', 'attachment; filename=Letter-7-x.pdf']] as [$path, $type, $as]) {
            $headers = LetterFiles::send($path)->headers;
            expect([$headers->get('Content-Type'), $headers->get('Content-Disposition'), $headers->get('X-Content-Type-Options'), $headers->get('Content-Security-Policy')])
                ->toBe([$type, $as, 'nosniff', "default-src 'none'; sandbox"])->and($headers->get('Cache-Control'))->toContain('no-store');
        }
        LetterFiles::delete($picture);
        LetterFiles::delete(null);
        expect(Storage::disk('local')->allFiles())->toBe([$pdf])->and(fn () => LetterFiles::send($picture))->toThrow(NotFoundHttpException::class)
            ->and(fn () => LetterFiles::send(null))->toThrow(NotFoundHttpException::class);
    });

    it('are refused where the form reads it, by the size of the caller', function (string $field, Closure $file) {
        try {
            LetterFiles::add($file->call($this), $field);
            $this->fail('It was taken.');
        } catch (ValidationException $refused) {
            expect(array_keys($refused->errors()))->toBe([$field])->and(Storage::disk('local')->allFiles())->toBe([]);
        }
    })->with(['attachment', 'files.0'])->with([
        'nothing' => [fn () => null], 'a text' => [fn () => 'letters/8/x.pdf'], 'HTML' => [fn () => ($this->file)('x.jpg', '<html><script>1</script>')],
        'SVG' => [fn () => ($this->file)('x.png', '<svg xmlns="http://www.w3.org/2000/svg"/>')], 'one that is too large' => [fn () => ($this->file)('x.pdf', "%PDF-1.4\n".str_repeat('x', 101 * 1024))],
        'a broken picture' => [fn () => ($this->file)('x.jpg', substr((string) picture()->get(), 0, 60))],
    ]);

    it('are drawn without Imagick too', function () {
        // The function that says so is found by the namespace of who asks. This fails when that is another one, and all tests without Imagick would be with it.
        $drawn = [];
        foreach ([false, true] as $GLOBALS['withoutImagick']) {
            $drawn[] = Storage::disk('local')->get(LetterFiles::add(picture()));
        }
        unset($GLOBALS['withoutImagick']);
        expect($drawn[0])->not->toBe($drawn[1])->and($drawn[1])->toContain('CREATOR: gd-jpeg');
    })->skip(! \extension_loaded('imagick'), 'Without Imagick all tests are without it.');

    it('never go to a disk that everybody can read', function () {
        config(['filesystems.disks.open' => ['driver' => 'local', 'root' => public_path()], 'letters.disk' => 'open']);
        expect(fn () => LetterFiles::add(picture()))->toThrow(LogicException::class, 'letters.disk')->and(is_dir(public_path('letters')))->toBeFalse();
    });
});

describe('a mail', function () {
    it('has the name as it was typed, and the address of the app', function () {
        $this->ana->notify(new LetterMail('*Ben*'));
        $sent = Mail::mailer()->getSymfonyTransport()->messages()->sole()->getOriginalMessage();
        expect($sent->getTextBody())->toContain('*Ben* wrote to you.')->and($sent->getHtmlBody())->toContain('*Ben* wrote to you.')->toContain('/app"');
    });

    it('waits encrypted, and isn\'t sent when it isn\'t true any more', function () {
        $mail = unserialize(serialize(new LetterMail('Ben'))); // As the queue has it.
        expect($mail)->toBeInstanceOf(ShouldBeEncrypted::class)->toBeInstanceOf(ShouldQueue::class)->and($mail->afterCommit)->toBeTrue()->and($mail->shouldSend($this->ana))->toBeTrue();
        User::query()->update(['email_verified_at' => null]);
        expect($mail->shouldSend($this->ana))->toBeFalse();
        $this->ana->notify($mail);
        expect(Mail::mailer()->getSymfonyTransport()->messages())->toBeEmpty();
    });
});
