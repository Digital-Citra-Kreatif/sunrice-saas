<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\ProofFiles;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Mail\ProofMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\Tick;

/** A black picture that is as small as a file as it can be. */
function wide(int $width, int $height): string
{
    $part = fn (string $type, string $data): string => pack('N', strlen($data)).$type.$data.pack('N', crc32($type.$data));

    return "\x89PNG\r\n\x1a\n".$part('IHDR', pack('NN', $width, $height)."\1\0\0\0\0").$part('IDAT', (string) gzcompress(str_repeat("\0", (1 + intdiv($width, 8)) * $height))).$part('IEND', '');
}

/** Two pictures of eight by eight, one after the other. */
const MOVES = 'UklGRq4AAABXRUJQVlA4WAoAAAACAAAABwAABwAAQU5JTQYAAAD/////AABBTk1GPgAAAAAAAAAAAAcAAAcAAGQAAAJWUDggJgAAAHABAJ0BKggACAAMwM4loAJ0AUAAAP7cUdJdLkN/q787fqe2AAAAQU5NRjwAAAAAAAAAAAAHAAAHAABkAAAAVlA4ICQAAAB0AQCdASoIAAgAAADOJaACdAF1AAD+6Wkfq787fqe85coAAAA=';

/** A picture that loads in so many steps. */
function steps(int $count): string
{
    $picture = imagecreatetruecolor(60, 80);
    imageinterlace($picture, true);
    ob_start();
    imagejpeg($picture);
    $bytes = (string) ob_get_clean();
    [$last, $end] = [(int) strrpos($bytes, "\xFF\xDA"), (int) strrpos($bytes, "\xFF\xD9")];

    return substr($bytes, 0, $end).str_repeat(substr($bytes, $last, $end - $last), $count - substr_count($bytes, "\xFF\xDA"))."\xFF\xD9";
}

/** Proofs of a transfer: which files there are, and when. */
beforeEach(function () {
    $this->travelTo('2027-01-10 09:00');
    Notification::fake();
    Storage::fake('local');
    rules(['plans' => true]);
    billing();
    $this->ana = user('Ana');
    $this->files = fn (): array => Storage::disk('local')->allFiles();
    $this->file = fn (string $name, string $bytes): UploadedFile => UploadedFile::fake()->createWithContent($name, $bytes);
});

it('keeps a picture drawn again, without what was hidden in it', function (string $format) {
    ob_start();
    ("image{$format}")(imagecreatetruecolor(3000, 90));
    $payment = payment($this->ana, proof: ($this->file)('whatever.txt', ob_get_clean().'<?php secret'));

    expect($payment->status)->toBe(PaymentStatus::Review)->and($payment->proof_path)->toMatch('#^saas/proofs/\d+/\w{40}\.jpg$#')->and(($this->files)())->toBe([$payment->proof_path]);
    $kept = Storage::disk('local')->get($payment->proof_path);
    expect($kept)->not->toContain('secret')->and(getimagesizefromstring($kept))->toMatchArray([0 => 2400, 1 => 72, 'mime' => 'image/jpeg']);
})->with(['jpeg', 'png', 'webp']);

it('keeps a PDF as it was sent, whatever it is called', function () {
    $payment = payment($this->ana, proof: ($this->file)('photo.jpg', "%PDF-1.4\nhello"));
    expect($payment->proof_path)->toEndWith('.pdf')->and(Storage::disk('local')->get($payment->proof_path))->toBe("%PDF-1.4\nhello");
});

it('refuses what is no picture and no PDF, and then keeps nothing', function (Closure $make, string $why) {
    config(['sunrice-saas.proofs.max_kilobytes' => 1024]);
    $payment = payment($this->ana);
    expect(fn () => Transfers::submit($payment->invoice, $make($this->file)))->toThrow(ValidationException::class, $why)
        ->and($payment->refresh()->status)->toBe(PaymentStatus::Pending)->and(($this->files)())->toBe([]);
})->with([
    'nothing' => [fn () => null, 'Choose a file first.'],
    'a text' => [fn () => 'proof.jpg', 'Choose a file first.'],
    'a page called a picture' => [fn ($file) => $file('proof.jpg', '<!doctype html><html><script>alert(1)</script></html>'), 'Send a picture'],
    'SVG' => [fn ($file) => $file('proof.svg', '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><script/></svg>'), 'Send a picture'],
    'PHP called a PDF' => [fn ($file) => $file('proof.pdf', '<?php echo 1;'), 'Send a picture'],
    'a GIF' => [fn ($file) => $file('proof.png', "GIF89a\x01\x00\x01\x00\x00\x00\x00;"), 'Send a picture'],
    'an empty file' => [fn ($file) => $file('proof.pdf', ''), 'Send a picture'],
    'half a picture' => [fn ($file) => $file('proof.png', substr(base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), 0, 45)), 'can\'t be read'],
    'a small file with 17 million points' => [fn ($file) => $file('proof.png', wide(4248, 4000)), 'too large'],
    'a picture that moves' => [fn ($file) => $file('proof.webp', base64_decode(MOVES)), 'This picture moves.'],
    'a picture in far more steps than one has' => [fn ($file) => $file('proof.jpg', steps(51)), 'can\'t be read'],
    'too many bytes' => [fn () => UploadedFile::fake()->create('proof.pdf', 1025), 'It can have 1 MB at most.'],
]);

it('takes a picture that loads in steps, and only the first of a PNG that moves', function (string $bytes) {
    $payment = payment($this->ana, proof: ($this->file)('proof', $bytes));
    expect(getimagesizefromstring(Storage::disk('local')->get($payment->proof_path)))->toMatchArray([0 => 60, 1 => 80]);
})->with([
    'in steps' => [fn (): string => steps(10)],
    'a PNG that moves' => [function (): string {
        ob_start();
        imagepng(imagecreatetruecolor(60, 80));
        $bytes = (string) ob_get_clean();
        $part = fn (string $type, string $data): string => pack('N', strlen($data)).$type.$data.pack('N', crc32($type.$data));

        return substr($bytes, 0, 33).$part('acTL', pack('NN', 9, 0)).$part('fcTL', pack('NNNNNnnCC', 0, 60, 80, 0, 0, 1, 10, 0, 0)).substr($bytes, 33);
    }],
]);

it('writes to who staff named for each new proof, with the number and nothing else', function () {
    payment(user('Ben'), proof: picture());
    Notification::assertNothingSent();
    billing(['proofEmail' => 'finance@example.com']);
    $payment = payment($this->ana, 123_456, picture());
    Notification::assertSentOnDemandTimes(ProofMail::class, 1);
    Notification::assertSentOnDemand(ProofMail::class, fn (ProofMail $mail, array $channels, object $to): bool => $to->routes === ['mail' => 'finance@example.com']);
    $mail = (new ProofMail($payment))->toMail();
    expect($mail->subject)->toContain($payment->invoice->number)->and($mail->render()->toHtml())->toContain("http://localhost/admin/saas/payments/{$payment->id}")->not->toContain('123')->not->toContain('Ana')
        ->and($mail->attachments)->toBe([]);

    // Not once a colleague was faster, and a mail server that fails takes no proof back.
    expect((new ProofMail($payment))->shouldSend($this->ana))->toBeTrue();
    SettlePayment::run($payment->id);
    expect((new ProofMail($payment))->shouldSend($this->ana))->toBeFalse();
    Notification::swap(new ChannelManager(app()));
    config(['mail.default' => 'broken']);
    expect(payment(user('Sue'), proof: picture())->status)->toBe(PaymentStatus::Review);
});

describe('a picture, with and without Imagick', function () {
    beforeEach(function () {
        $this->draw = fn (string $bytes): GdImage => imagecreatefromstring(ProofFiles::read(($this->file)('proof', $bytes))[0]);
        $this->jpeg = function (int $width, int $height): string {
            $picture = imagecreatetruecolor($width, $height);
            imagefilledrectangle($picture, 0, 0, intdiv($width, 2), intdiv($height, 2), 0xFF0000); // red at the top left
            ob_start();
            imagejpeg($picture, null, 95);

            return (string) ob_get_clean();
        };
        /** With one more part in front. */
        $this->with = fn (string $jpeg, string $part): string => "\xFF\xD8{$part}".substr($jpeg, 2);
    });
    afterEach(function () {
        unset($GLOBALS['withoutImagick']);
    });

    it('is kept upright, as the phone says it was held', function (bool $without) {
        $GLOBALS['withoutImagick'] = $without;
        $turned = "Exif\0\0MM\0*\0\0\0\x08\0\x01\x01\x12\0\x03\0\0\0\x01\0\x06\0\0\0\0\0\0";
        $kept = ($this->draw)(($this->with)(($this->jpeg)(3000, 1500), "\xFF\xE1".pack('n', strlen($turned) + 2).$turned));
        expect([imagesx($kept), imagesy($kept)])->toBe([1200, 2400])->and(imagecolorat($kept, 1100, 100) >> 16)->toBeGreaterThan(200)->and(imagecolorat($kept, 100, 100) >> 16)->toBeLessThan(50);
    })->with([false, true]);

    it('has no side that takes long to draw', function (bool $without) {
        $GLOBALS['withoutImagick'] = $without;
        $read = fn (int $width, int $height): array => ProofFiles::read(($this->file)('proof.png', wide($width, $height)));
        // Imagick can refuse the first one by itself, after many seconds.
        $began = hrtime(true);
        expect(fn () => $read(1, 16_000_000))->toThrow(ValidationException::class)
            ->and((hrtime(true) - $began) / 1e9)->toBeLessThan(1.0)
            ->and(fn () => $read(16_001, 1))->toThrow(ValidationException::class)
            ->and($read(16_000, 1)[1])->toBe('jpg');
    })->with([false, true]);

    it('has one size, whoever reads it', function (bool $without) {
        $GLOBALS['withoutImagick'] = $without;
        $jpeg = ($this->jpeg)(64, 48);
        $at = (int) strpos($jpeg, "\xFF\xC0");
        $webp = function (int $width, int $height): string {
            ob_start();
            imagewebp(imagecreatetruecolor(64, 48));
            $parts = 'VP8X'.pack('V', 10)."\0\0\0\0".substr(pack('V', $width - 1), 0, 3).substr(pack('V', $height - 1), 0, 3).substr((string) ob_get_clean(), 12);

            return 'RIFF'.pack('V', 4 + strlen($parts)).'WEBP'.$parts;
        };
        expect(imagesx(($this->draw)($jpeg)))->toBe(64)->and(imagesx(($this->draw)($webp(64, 48))))->toBe(64);
        foreach ([($this->with)($jpeg, "\xFF\x01"), ($this->with)($jpeg, "\xFF\xFE\0\4ab\0\0"), ($this->with)($jpeg, "\xFF\xE1\0\0"), substr($jpeg, 0, $at), $webp(65, 48)] as $bytes) {
            expect(fn () => ProofFiles::read(($this->file)('proof', $bytes)))->toThrow(ValidationException::class, 'can\'t be read');
        }
    })->with([false, true]);

    it('has sixteen million points at most', function (bool $without) {
        $GLOBALS['withoutImagick'] = $without;
        expect(imagesx(($this->draw)(wide(4000, 4000))))->toBe(2400);
    })->with([false, true]);

    it('is read without the parts of a PNG that draw nothing', function (bool $without) {
        $GLOBALS['withoutImagick'] = $without;
        $png = wide(16, 16);
        $text = fn (string $type, string $data): string => pack('N', strlen($data)).$type.$data.pack('N', crc32($type.$data));
        $long = substr($png, 0, 33).$text('zTXt', "c\0\0".gzcompress('hidden')).$text('iCCP', 'nothing').$text('tEXt', "a\0b").$text('ABCD', 'what no reader knows').substr($png, 33);
        expect((new ReflectionMethod(ProofFiles::class, 'bare'))->invoke(null, "{$long}after"))->toBe($png)->and(imagesx(($this->draw)($long)))->toBe(16);
    })->with([false, true]);

    it('leaves Imagick with the limits it had, also after one that fails', function () {
        $limits = fn (): array => array_map(Imagick::getResourceLimit(...), [Imagick::RESOURCETYPE_MEMORY, Imagick::RESOURCETYPE_MAP, Imagick::RESOURCETYPE_DISK]);
        $before = $limits();
        $set = fn (array $to): array => array_map(Imagick::setResourceLimit(...), [Imagick::RESOURCETYPE_MEMORY, Imagick::RESOURCETYPE_MAP, Imagick::RESOURCETYPE_DISK], $to);
        $set([600_000_000, 700_000_000, 800_000_000]);
        $had = $limits();
        $during = null;
        (new ReflectionMethod(ProofFiles::class, 'limited'))->invoke(null, function () use ($limits, &$during): string {
            $during = $limits();

            return '';
        });
        expect($during[0])->toBeLessThanOrEqual(512 * 1024 * 1024)->and($during[1])->toBeLessThanOrEqual(512 * 1024 * 1024)->and($during[2])->toEqual(0)->and($limits())->toBe($had);
        ($this->draw)(wide(3000, 16));
        expect(fn () => ProofFiles::read(($this->file)('proof', substr(wide(300, 300), 0, 60))))->toThrow(ValidationException::class)->and($limits())->toBe($had);
        $set($before);
    })->skip(! \extension_loaded('imagick'), 'Without Imagick there are no limits of it.');
});

it('reads no file that has nowhere to go, and ten in an hour', function () {
    $payment = payment($this->ana, proof: picture());
    // Not even whether it is one.
    expect(fn () => Transfers::submit($payment->invoice, 'nothing'))->toThrow(ValidationException::class, 'not possible now');
    $payment = payment($ben = user('Ben'));
    foreach (range(1, 10) as $_) {
        expect(fn () => Transfers::submit($payment->invoice, 'nothing'))->toThrow(ValidationException::class, 'Choose a file first.');
    }
    expect(fn () => Transfers::submit($payment->invoice, picture()))->toThrow(ValidationException::class, 'You sent many files just now.');
    $this->travel(61)->minutes();
    Transfers::submit($payment->invoice, picture());
    expect($payment->refresh()->status)->toBe(PaymentStatus::Review);
});

it('takes one at a time, and five in all', function () {
    $payment = payment($this->ana, proof: picture());
    $invoice = $payment->invoice;
    expect(Transfers::takesProof($invoice, $payment))->toBeFalse()->and(fn () => Transfers::submit($invoice, picture()))->toThrow(ValidationException::class, 'not possible now')->and(($this->files)())->toHaveCount(1);

    foreach (range(2, 5) as $i) {
        Transfers::last($invoice)->forceFill(['status' => PaymentStatus::Failed])->save();
        Transfers::submit($invoice, picture());
    }
    Transfers::last($invoice)->forceFill(['status' => PaymentStatus::Failed])->save();
    expect(fn () => Transfers::submit($invoice, picture()))->toThrow(ValidationException::class, 'not possible now')
        ->and(Payment::query()->count())->toBe(5)->and(Payment::query()->distinct()->count('reference'))->toBe(5)
        ->and(Payment::query()->pluck('amount')->unique()->all())->toBe([100_000]);
});

it('takes none for an invoice that is paid or replaced', function () {
    $paid = payment($this->ana);
    SettlePayment::run($paid->id);
    $void = payment(user('Ben'));
    Invoices::issue($void->invoice->user_id, $void->invoice->product_id, Interval::Month);
    foreach ([$paid, $void] as $payment) {
        expect(fn () => Transfers::submit($payment->invoice, picture()))->toThrow(ValidationException::class, 'not possible now');
    }
    expect(($this->files)())->toBe([])->and($void->refresh()->status)->toBe(PaymentStatus::Failed);
});

it('keeps no file of what could not be saved', function () {
    $payment = payment($this->ana);
    Payment::saving(fn () => throw new RuntimeException('Full'));
    try {
        expect(fn () => Transfers::submit($payment->invoice, picture()))->toThrow(RuntimeException::class);
    } finally {
        Payment::flushEventListeners();
        Payment::clearBootedModels();
    }
    expect(($this->files)())->toBe([])->and($payment->refresh()->proof_path)->toBeNull();
});

it('keeps the account that the customer was told, whatever staff change', function () {
    $payment = payment($this->ana);
    billing(['bankName' => 'Bank Lain', 'bankNumber' => '999']);
    Transfers::submit($payment->invoice, picture());
    Transfers::last($payment->invoice)->forceFill(['status' => PaymentStatus::Failed])->save();
    Transfers::submit($payment->invoice, picture());
    expect(Payment::query()->get()->map(fn (Payment $each): string => $each->details['account']['number'])->all())->toBe(['000-111-222', '000-111-222'])
        ->and(payment(user('Ben'))->details['account']['number'])->toBe('999');
});

it('refuses a disk that everybody can read', function (array $disk) {
    config(['filesystems.disks.open' => $disk, 'sunrice-saas.proofs.disk' => 'open']);
    $payment = payment($this->ana);
    expect(fn () => Transfers::submit($payment->invoice, picture()))->toThrow(LogicException::class, 'need a private disk')->and($payment->refresh()->status)->toBe(PaymentStatus::Pending);
})->with([
    'by its name' => [fn (): array => ['driver' => 'local', 'root' => storage_path('app/other'), 'visibility' => 'public']],
    'under public' => [fn (): array => ['driver' => 'local', 'root' => public_path('files')]],
    'public itself' => [fn (): array => ['driver' => 'local', 'root' => public_path()]],
    'what storage:link opens' => [fn (): array => ['driver' => 'local', 'root' => storage_path('app/public/x')]],
]);

it('lets no new invoice take the place of one that is looked at', function () {
    $payment = payment($this->ana, proof: picture());
    expect(fn () => Invoices::issue($this->ana->id, $payment->invoice->product_id, Interval::Month))->toThrow(ValidationException::class, 'still looking at your payment of INV/2027/0001')
        ->and(Invoice::query()->sole()->status)->toBe(InvoiceStatus::Open)->and(DB::table('saas_sequences')->value('value'))->toEqual(1);
});

it('lets grace go on while somebody looks at a payment, and leaves days to try again when it is rejected', function () {
    Subscriptions::start($this->ana->id, product(['sites' => 2]), Interval::Month);
    $status = function (string $at): string {
        $this->travelTo($at);
        $this->artisan('saas:tick')->assertSuccessful();

        return Subscription::query()->sole()->status->value;
    };
    expect($status('2027-02-12 09:00'))->toBe('grace');
    $payment = payment($this->ana, proof: picture());
    payment(user('Ben'));
    expect($status('2027-04-01 09:00'))->toBe('grace')->and(Subscription::query()->sole()->isOver())->toBeFalse()->and(Tick::isLate())->toBeFalse();
    $payment->forceFill(['status' => PaymentStatus::Failed])->save();
    // Their grace was over long ago. As with all that is noticed late, that isn't the end of the same day.
    expect($status('2027-04-01 09:05'))->toBe('grace')->and($status('2027-04-08 09:00'))->toBe('grace')->and($status('2027-04-09 00:05'))->toBe('ended');
});

it('keeps no proof of somebody whose data goes', function () {
    $paid = payment($this->ana, proof: picture());
    SettlePayment::run($paid->id);
    $open = payment($this->ana, 200_000, picture());
    $other = payment(user('Ben'), proof: picture());
    Transfers::forget($this->ana->id);
    expect(($this->files)())->toBe([$other->proof_path])->and([$paid->refresh()->status, $open->refresh()->status])->toBe([PaymentStatus::Paid, PaymentStatus::Failed])
        ->and([$paid->invoice->status, $open->invoice->status])->toBe([InvoiceStatus::Paid, InvoiceStatus::Void]);
});

it('says which file it is by its own name, and lets a browser run nothing of it', function (string $name, string $type, string $as) {
    $payment = payment($this->ana, proof: $name === 'pdf' ? ($this->file)('x.pdf', "%PDF-1.4\nhello") : picture());
    $response = ProofFiles::send($payment);
    $headers = $response->headers;
    expect([$headers->get('Content-Type'), $headers->get('Content-Disposition'), $headers->get('X-Content-Type-Options'), $headers->get('Content-Security-Policy')])
        ->toBe([$type, $as, 'nosniff', "default-src 'none'; sandbox"])->and($headers->get('Cache-Control'))->toContain('no-store');
    ob_start();
    $response->sendContent();
    expect(ob_get_clean())->toBe(Storage::disk('local')->get($payment->proof_path));
})->with([['pdf', 'application/pdf', 'attachment; filename=INV-2027-0001.pdf'], ['picture', 'image/jpeg', 'inline; filename=INV-2027-0001.jpg']]);

it('is said to whoever makes a new invoice that the proof of money already sent belongs with the old one', function (string $page, int $times) {
    expect(substr_count((string) file_get_contents(__DIR__."/../../resources/js/pages/{$page}.tsx"), $page === 'Plan' ? ' replaced,' : 'ask them to send the proof there'))->toBe($times);
})->with(['to buy, and for the next period' => ['Plan', 2], 'by staff' => ['Customers/Invoices', 1]]);
