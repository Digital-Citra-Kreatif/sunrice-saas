<?php

declare(strict_types=1);

namespace Workbench\App\Providers;

use Illuminate\Support\ServiceProvider;
use Sunrice\Saas\Facades\Saas;
use Workbench\App\Models\Site;

final class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Saas::entity('sites', Site::class, 'Sites');
        Saas::feature('custom_domain', 'Custom domain');
    }
}
