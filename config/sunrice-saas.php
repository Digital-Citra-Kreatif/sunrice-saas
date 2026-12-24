<?php

declare(strict_types=1);

return [
    /*
     * Single tenant (false) or multi-tenant (true), for the whole app.
     * Set it on every server, then cache the config again and restart the
     * queue workers. To stop selling for a while, turn off Billing instead.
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
];
