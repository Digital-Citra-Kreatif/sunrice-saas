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
];
