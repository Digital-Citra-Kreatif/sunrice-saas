<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;
use Intervention\Image\Exceptions\RuntimeException as ImageException;
use Intervention\Image\ImageManager;
use LogicException;
use RuntimeException;
use Sunrice\Admin\Support\FileStream;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Proofs of payment, on a private disk. What a file is, its bytes say and
 * not its name. A picture is drawn again, so nothing hidden in it is kept. A
 * PDF is kept as it was sent, and therefore only ever leaves as a download.
 *
 * @internal
 */
final class ProofFiles
{
    /** By what the bytes say. */
    private const TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'jpg', 'image/webp' => 'jpg', 'application/pdf' => 'pdf'];

    /** A small file can be a picture that needs more memory than there is. */
    private const PIXELS = 25_000_000;

    /** One that loads in steps has about ten. Each is work for all of its points, and takes a few bytes. */
    private const SCANS = 50;

    /** Enough to read every letter of a receipt. */
    private const SIDE = 2400;

    /**
     * What is kept of an upload, once it is known to be a proof.
     *
     * @return array{string, string} the bytes, and "jpg" or "pdf"
     */
    public static function read(mixed $file): array
    {
        $refuse = fn (string $why) => throw ValidationException::withMessages(['proof' => $why]);
        $limit = self::kilobytes();
        Validator::validate(['proof' => $file], ['proof' => ['required', 'file', "max:{$limit}"]], [
            'proof.required' => __('Choose a file first.'), 'proof.file' => __('Choose a file first.'), 'proof.uploaded' => __('This file did not arrive. It may be too large.'),
            'proof.max' => __('This file is too large. It can have :size MB at most.', ['size' => round($limit / 1024, 1)]),
        ]);
        assert($file instanceof UploadedFile);

        $bytes = (string) $file->get();
        $type = (new \finfo(FILEINFO_MIME_TYPE))->buffer($bytes);
        $kind = self::TYPES[$type] ?? $refuse(__('Send a picture (JPG, PNG or WebP) or a PDF.'));
        if ($kind === 'pdf') {
            return [$bytes, $kind];
        }
        // Every picture of one that moves would be opened. The flag for it is in the header of the file; of a PNG or JPEG only the first is ever read.
        if ($type === 'image/webp' && substr($bytes, 12, 4) === 'VP8X' && (ord($bytes[20] ?? '') & 2) !== 0) {
            $refuse(__('This picture moves. Send a screenshot, or a PDF.'));
        }
        [$width, $height] = @getimagesizefromstring($bytes) ?: [0, 0];
        if ($width < 1 || $height < 1 || $width * $height > self::PIXELS || ($type === 'image/jpeg' && substr_count($bytes, "\xFF\xDA") > self::SCANS)) {
            $refuse(__('This picture can\'t be read, or it is too large. Send a screenshot, or a PDF.'));
        }
        try {
            $manager = new ImageManager(extension_loaded('imagick') ? new ImagickDriver : new GdDriver);

            return [(string) $manager->read($bytes)->scaleDown(self::SIDE, self::SIDE)->toJpeg(85), $kind];
        } catch (ImageException) {
            $refuse(__('This picture can\'t be read, or it is too large. Send a screenshot, or a PDF.'));
        }
    }

    /** @return string where it is, on the disk */
    public static function put(Invoice $invoice, string $bytes, string $kind): string
    {
        $path = "saas/proofs/{$invoice->id}/".Str::random(40).".{$kind}";
        self::disk()->put($path, $bytes) || throw new RuntimeException('The proof of a payment could not be written to its disk.');

        return $path;
    }

    /** What isn't there any more is no reason to stop. */
    public static function delete(?string $path): void
    {
        $path === null || rescue(fn () => self::disk()->delete($path));
    }

    /** To whoever may see it: the caller has checked that. A browser runs nothing of it, and keeps no copy. */
    public static function send(Payment $payment): StreamedResponse
    {
        $path = $payment->proof_path;
        abort_unless($path !== null && self::disk()->exists($path), 404);
        $isPicture = self::isPicture($payment);

        return FileStream::response(self::disk(), $path, preg_replace('/[^A-Za-z0-9-]+/', '-', $payment->invoice->number).($isPicture ? '.jpg' : '.pdf'), [
            'Content-Type' => $isPicture ? 'image/jpeg' : 'application/pdf', 'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "default-src 'none'; sandbox", 'Cache-Control' => 'no-store, private',
        ], $isPicture ? 'inline' : 'attachment');
    }

    public static function isPicture(Payment $payment): bool
    {
        return str_ends_with((string) $payment->proof_path, '.jpg');
    }

    public static function kilobytes(): int
    {
        return config()->integer('sunrice-saas.proofs.max_kilobytes');
    }

    /** Never one that the web server hands out by itself. */
    private static function disk(): FilesystemAdapter
    {
        $name = config()->string('sunrice-saas.proofs.disk');
        $disk = Storage::disk($name);
        $settings = (array) config("filesystems.disks.{$name}");
        $root = is_string($settings['root'] ?? null) ? $settings['root'] : '';
        if (($settings['visibility'] ?? null) === 'public' || ($settings['driver'] ?? null) === 'local' && array_any(
            [public_path(), storage_path('app/public')], fn (string $public): bool => str_starts_with(rtrim($root, '/').'/', rtrim($public, '/').'/'),
        )) {
            throw new LogicException("Proofs of payment need a private disk, and \"{$name}\" is public: set proofs.disk in config/sunrice-saas.php.");
        }

        return $disk;
    }
}
