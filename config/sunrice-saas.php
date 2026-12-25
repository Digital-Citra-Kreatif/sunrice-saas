<?php

declare(strict_types=1);

return [
    /*
     * Single tenant (false) or multi-tenant (true), for the whole app.
     * Set it on every server, then cache the config and the routes again
     * ("php artisan optimize") and restart the queue workers. To stop selling for a while, turn off Billing instead.
     */
    'multi_tenant' => env('SUNRICE_MULTI_TENANT', false),

    /*
     * What new prices are in, by its three letters. Prices are whole numbers,
     * without cents. What has a price already keeps its currency.
     */
    'currency' => 'IDR',

    /*
     * Whom customers ask for a plan that has to be paid: an email address, a
     * web address (https://…), or a text such as a phone number. It is on the
     * page of their plan. Without one that page only says "us".
     */
    'contact' => null,

    /*
     * Where proofs of payment are kept: a disk that the web server can't hand
     * out by itself, and how large one can be. PHP has limits of its own
     * (upload_max_filesize, post_max_size), and the smallest counts.
     */
    'proofs' => ['disk' => 'local', 'max_kilobytes' => 5120],

    /*
     * Paying through Midtrans. Without a server key there is nothing of it in
     * the app. With one, staff turn it on in Settings → Billing. Cache the
     * config and the routes again when you change this.
     *
     * - server_key: of the sandbox (SB-Mid-server-…) while `sandbox` is on, of
     *   production (Mid-server-…) when it is off. It needs the permissions to
     *   make a Snap page, to read a transaction, and to expire and cancel one.
     * - signature_key: what Midtrans signs its messages with, when that is
     *   another key than the server key ("Signature Secret Key" in its
     *   dashboard). While you replace it, both of them with a comma between.
     * - prefix: begins the number of every payment at Midtrans, so that apps
     *   that share an account can be told apart: 20 letters, digits or dashes
     *   at most. The name of the app when it is empty.
     */
    'midtrans' => [
        'server_key' => env('SUNRICE_MIDTRANS_SERVER_KEY'),
        'signature_key' => env('SUNRICE_MIDTRANS_SIGNATURE_KEY'),
        'sandbox' => env('SUNRICE_MIDTRANS_SANDBOX', true),
        'prefix' => env('SUNRICE_MIDTRANS_PREFIX'),
    ],
];
