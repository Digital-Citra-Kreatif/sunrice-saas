<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\MidtransApi;
use Sunrice\Saas\Billing\MidtransException;

/**
 * Midtrans says that something happened with a payment. It sends that again
 * when the answer is no 200, so 503 is for what can work later.
 *
 * @internal
 */
final class MidtransController
{
    public function __invoke(Request $request): Response
    {
        $message = $request->json()->all();
        abort_unless(Midtrans::isThere() && MidtransApi::problem() === null, 503);
        abort_unless(MidtransApi::isSigned($message), 403);
        try {
            Midtrans::heard($message);
        } catch (MidtransException $e) {
            report($e);
            abort(503);
        }

        return response()->noContent(200);
    }
}
