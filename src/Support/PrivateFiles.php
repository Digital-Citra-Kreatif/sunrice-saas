<?php

declare(strict_types=1);

namespace Sunrice\Saas\Support;

use Closure;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Imagick;
use ImagickException;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;
use Intervention\Image\Exceptions\DecoderException;
use Intervention\Image\Exceptions\RuntimeException as ImageException;
use Intervention\Image\ImageManager;
use Intervention\Image\Interfaces\DriverInterface;
use LogicException;
use RuntimeException;
use Sunrice\Admin\Support\FileStream;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Files that strangers send, on a private disk. What a file is, its bytes say
 * and not its name. A picture is drawn again, so nothing hidden in it is kept.
 * A PDF is kept as it was sent, and therefore only ever leaves as a download.
 *
 * Extend it for each kind of file, and say who may see one before you send it:
 *
 *     final class LetterFiles extends PrivateFiles
 *     {
 *         protected static function diskSetting(): string
 *         {
 *             return 'letters.disk';
 *         }
 *
 *         public static function add(Letter $letter, mixed $file): string
 *         {
 *             [$bytes, $kind] = self::take($file, 'attachment', 5120);
 *
 *             return self::store("letters/{$letter->id}", $bytes, $kind);
 *         }
 *     }
 *
 * @api
 */
abstract class PrivateFiles
{
    /** By what the bytes say. */
    private const TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'jpg', 'image/webp' => 'jpg', 'application/pdf' => 'pdf'];

    /** A small file can be a picture that needs more memory than there is. A photo of a phone has twelve million. */
    private const PIXELS = 16_000_000;

    /** A line of so many points is a tiny file, and takes many seconds to draw. A long screenshot has fewer. */
    private const LONGEST = 16_000;

    /** Of a PNG, what draws it. The rest is texts and colours for other programs, and can be packed. */
    private const DRAWS = ['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND'];

    /** What Imagick can take for one picture, in bytes. It is outside the limit of PHP. */
    private const MEMORY = 512 * 1024 * 1024;

    /** One that loads in steps has about ten. Each is work for all of its points, and takes a few bytes. */
    private const SCANS = 50;

    /** Enough to read every letter of a receipt. */
    private const SIDE = 2400;

    /** Where the config has the name of the disk, such as "letters.disk". A public one is refused. */
    abstract protected static function diskSetting(): string;

    /**
     * What is kept of an upload, once it is known to be a picture or a PDF.
     * It is slow: count what somebody sends before, and take no lock yet.
     *
     * @param  string  $field  where the form reads what is wrong, such as "attachment" or "files.0"
     * @return array{string, string} the bytes, and "jpg" or "pdf"
     */
    final protected static function take(mixed $file, string $field, int $kilobytes): array
    {
        $refuse = fn (string $why) => throw ValidationException::withMessages([$field => $why]);
        Validator::validate(Arr::undot([$field => $file]), [$field => ['required', 'file', "max:{$kilobytes}"]], [
            "{$field}.required" => __('Choose a file first.'), "{$field}.file" => __('Choose a file first.'), "{$field}.uploaded" => __('This file did not arrive. It may be too large.'),
            "{$field}.max" => __('This file is too large. It can have :size MB at most.', ['size' => round($kilobytes / 1024, 1)]),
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
        try {
            return [self::drawn($bytes, $type), $kind];
        } catch (ImageException|ImagickException) {
            $refuse(__('This picture can\'t be read, or it is too large. Send a screenshot, or a PDF.'));
        }
    }

    /** A picture, drawn again and upright. How large it is, is known before any of it is unpacked. */
    private static function drawn(string $bytes, string $type): string
    {
        $bytes = $type === 'image/png' ? self::bare($bytes) : $bytes;
        $found = @getimagesizefromstring($bytes);
        [$width, $height] = $said = $found === false ? [0, 0] : [$found[0], $found[1]];
        // What draws it has to see the same picture, and not another one in the same file.
        if ($width < 1 || $height < 1 || $width * $height > self::PIXELS || max($said) > self::LONGEST || ($type === 'image/jpeg' && ($said !== self::frame($bytes) || substr_count($bytes, "\xFF\xDA") > self::SCANS))) {
            throw new DecoderException('Not a picture that we read.');
        }
        if (! extension_loaded('imagick')) {
            return self::draw(new GdDriver, $bytes);
        }

        return self::limited(function () use ($bytes, $said): string {
            $seen = new Imagick;
            $seen->pingImageBlob($bytes);
            if ([$seen->getImageWidth(), $seen->getImageHeight()] !== $said) {
                throw new DecoderException('Not a picture that we read.');
            }

            $picture = new Imagick; // One that has only looked at the size never reads more.
            $picture->readImageBlob($bytes);
            // Before anything makes a copy of it.
            max($said) <= self::SIDE || $picture->scaleImage(self::SIDE, self::SIDE, true);

            return self::draw(new ImagickDriver, $picture);
        });
    }

    /** Turned after it is made small: that takes less memory. */
    private static function draw(DriverInterface $driver, string|Imagick $picture): string
    {
        return (string) (new ImageManager($driver, autoOrientation: false))->read($picture)->scaleDown(self::SIDE, self::SIDE)->orient()->toJpeg(85, strip: true);
    }

    private static function bare(string $png): string
    {
        [$bare, $at] = [substr($png, 0, 8), 8];
        do {
            $type = substr($png, $at + 4, 4);
            $length = 12 + self::number(substr($png, $at, 4));
            $bare .= in_array($type, self::DRAWS, true) ? substr($png, $at, $length) : '';
            $at += $length;
        } while ($type !== 'IEND' && $at < strlen($png));

        return $bare;
    }

    /**
     * The size in the header that draws a JPEG. Nothing is skipped over to
     * find one: what isn't as it should be on the way there is refused.
     *
     * @return array{int, int}
     */
    private static function frame(string $jpeg): array
    {
        $at = 2;
        while (preg_match('/\G\xFF+([\xC0-\xCF\xDB-\xFE])(..)(?:.(..)(..))?/s', $jpeg, $part, 0, $at) === 1) {
            [$marker, $length] = [ord($part[1]), self::number($part[2])];
            if ($marker < 0xD0 && ! in_array($marker, [0xC4, 0xC8, 0xCC], true)) {
                return [self::number($part[4] ?? ''), self::number($part[3] ?? '')];
            }
            if ($length < 2) {
                break;
            }
            $at += strlen($part[0]) - (isset($part[3]) ? 7 : 2) + $length;
        }

        return [0, 0];
    }

    private static function number(string $bytes): int
    {
        return (int) hexdec(bin2hex($bytes));
    }

    /**
     * With less than Imagick may take otherwise, and nothing on the disk. Put
     * back afterwards: the same process answers others.
     *
     * @param  Closure(): string  $do
     */
    private static function limited(Closure $do): string
    {
        $was = [];
        foreach ([Imagick::RESOURCETYPE_MEMORY => self::MEMORY, Imagick::RESOURCETYPE_MAP => self::MEMORY, Imagick::RESOURCETYPE_DISK => 0] as $what => $limit) {
            $was[$what] = Imagick::getResourceLimit($what);
            Imagick::setResourceLimit($what, min($was[$what], $limit));
        }
        try {
            return $do();
        } finally {
            foreach ($was as $what => $limit) {
                Imagick::setResourceLimit($what, $limit);
            }
        }
    }

    /** @return string where it is, on the disk */
    final protected static function store(string $directory, string $bytes, string $kind): string
    {
        $path = "{$directory}/".Str::random(40).".{$kind}";
        self::disk()->put($path, $bytes) || throw new RuntimeException('A file could not be written to the private disk of '.static::class.'.');

        return $path;
    }

    /** What isn't there any more is no reason to stop. */
    final public static function delete(?string $path): void
    {
        $path === null || rescue(fn () => self::disk()->delete($path));
    }

    /**
     * To whoever may see it: the caller has checked that. A browser runs
     * nothing of it, and keeps no copy.
     *
     * @param  string  $name  what it is called there, without ".jpg" or ".pdf"
     */
    final protected static function respond(?string $path, string $name): StreamedResponse
    {
        abort_unless($path !== null && self::disk()->exists($path), 404);
        $isPicture = self::isDrawn($path);

        return FileStream::response(self::disk(), $path, preg_replace('/[^A-Za-z0-9-]+/', '-', $name).($isPicture ? '.jpg' : '.pdf'), [
            'Content-Type' => $isPicture ? 'image/jpeg' : 'application/pdf', 'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "default-src 'none'; sandbox", 'Cache-Control' => 'no-store, private',
        ], $isPicture ? 'inline' : 'attachment');
    }

    /** Whether it is a picture, which a page can show. */
    final protected static function isDrawn(?string $path): bool
    {
        return str_ends_with((string) $path, '.jpg');
    }

    /** Never one that the web server hands out by itself. */
    private static function disk(): FilesystemAdapter
    {
        $name = config()->string(static::diskSetting());
        $disk = Storage::disk($name);
        $settings = (array) config("filesystems.disks.{$name}");
        $root = is_string($settings['root'] ?? null) ? $settings['root'] : '';
        if (($settings['visibility'] ?? null) === 'public' || ($settings['driver'] ?? null) === 'local' && array_any(
            [public_path(), storage_path('app/public')], fn (string $public): bool => str_starts_with(rtrim($root, '/').'/', rtrim($public, '/').'/'),
        )) {
            throw new LogicException("Files of customers need a private disk, and \"{$name}\" is public: change ".static::diskSetting().' in the config.');
        }

        return $disk;
    }
}
