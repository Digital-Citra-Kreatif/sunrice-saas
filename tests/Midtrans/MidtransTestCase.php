<?php

declare(strict_types=1);

namespace Sunrice\Saas\Tests\Midtrans;

use Sunrice\Saas\Tests\MultiTenantTestCase;

abstract class MidtransTestCase extends MultiTenantTestCase
{
    protected array $config = FakeMidtrans::CONFIG;
}
