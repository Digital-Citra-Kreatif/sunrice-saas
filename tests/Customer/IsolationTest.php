<?php

declare(strict_types=1);

use Illuminate\Support\Str;
use PHPUnit\Framework\AssertionFailedError;
use Sunrice\Saas\Testing\Isolation;
use Sunrice\Saas\Workspaces\Workspace;

function panelIsolation(array $covered = ['notes.*']): Isolation
{
    return Isolation::make()
        ->entity('sites', fn (Workspace $workspace, string $name) => site($name, $workspace))
        ->panel(input: ['sites' => fn (): array => ['name' => Str::random()]], covered: $covered);
}

it('gives nobody anything of another workspace, on any page of the panel', function () {
    panelIsolation()->assertIsolated();
});

it('fails for a route that nobody made a case for', function () {
    panelIsolation(covered: ['notes.index'])->assertIsolated();
})->throws(AssertionFailedError::class, 'These routes of the customer panel have no case in the isolation test.');
