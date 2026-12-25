<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Illuminate\Http\UploadedFile;
use Sunrice\Saas\Support\PrivateFiles;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Proofs of payment.
 *
 * @internal
 */
final class ProofFiles extends PrivateFiles
{
    protected static function diskSetting(): string
    {
        return 'sunrice-saas.proofs.disk';
    }

    /**
     * What is kept of an upload, once it is known to be a proof.
     *
     * @return array{string, string} the bytes, and "jpg" or "pdf"
     */
    public static function read(mixed $file): array
    {
        return self::take($file, 'proof', self::kilobytes());
    }

    /** @return string where it is, on the disk */
    public static function put(Invoice $invoice, string $bytes, string $kind): string
    {
        return self::store("saas/proofs/{$invoice->id}", $bytes, $kind);
    }

    /** To whoever may see it: the caller has checked that. */
    public static function send(Payment $payment): StreamedResponse
    {
        return self::respond($payment->proof_path, $payment->invoice->number);
    }

    public static function isPicture(Payment $payment): bool
    {
        return self::isDrawn($payment->proof_path);
    }

    /** What the config allows, or PHP when that is less. */
    public static function kilobytes(): int
    {
        return min(config()->integer('sunrice-saas.proofs.max_kilobytes'), intdiv((int) UploadedFile::getMaxFilesize(), 1024));
    }
}
