<?php

declare(strict_types=1);

use Sunrice\Saas\Testing\Isolation;
use Sunrice\Saas\Workspaces\Workspace;

it('is about the invoices of nobody else either', function () {
    Isolation::make()->entity('sites', fn (Workspace $workspace, string $name) => site($name, $workspace))->panel(['sites' => fn (): array => ['name' => 'A site']], ['notes.*'])
        ->only(['invoices'])->assertIsolated();
    expect($this->midtrans->asked)->toBe([]);
});
