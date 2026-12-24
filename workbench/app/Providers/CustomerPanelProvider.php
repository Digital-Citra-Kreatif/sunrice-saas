<?php

declare(strict_types=1);

namespace Workbench\App\Providers;

use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Panel;
use Sunrice\Saas\CustomerLink;
use Sunrice\Saas\Workspaces\EntityAbility;
use Workbench\App\Ai\CreateSite;
use Workbench\App\Ai\DeleteSite;
use Workbench\App\Ai\ListSites;
use Workbench\App\Ai\RenameSite;
use Workbench\App\Customer\NoteResource;
use Workbench\App\Customer\SiteResource;
use Workbench\App\Models\Site;

final class CustomerPanelProvider extends \Sunrice\Saas\CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->brand('Acme')->resources(SiteResource::class, NoteResource::class)
            ->aiAccess()->tools(ListSites::class, CreateSite::class, RenameSite::class, DeleteSite::class)
            ->routes(function (): void {
                CustomerLink::guard(Route::get('sites/{record}/backup', fn (Site $record) => response("Backup of {$record->name}"))->name('sites.backup'), SiteResource::class, EntityAbility::View);
            });
    }
}
