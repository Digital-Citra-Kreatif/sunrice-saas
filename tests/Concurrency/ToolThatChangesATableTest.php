<?php

declare(strict_types=1);

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Sunrice\Saas\CustomerTool;
use Sunrice\Saas\Workspaces\EntityAbility;
use Workbench\App\Customer\SiteResource;

final class ToolThatChangesATable extends CustomerTool
{
    protected string $name = 'change_a_table';

    public static function resource(): string
    {
        return SiteResource::class;
    }

    public static function ability(): EntityAbility
    {
        return EntityAbility::Update;
    }

    protected function run(Request $request): Response
    {
        Schema::table('sites', fn (Blueprint $table) => $table->comment(''));

        return $this->json('Done');
    }
}

it('fails when a tool changes a table, which ends the transaction in MySQL', function () {
    $olga = user('olga', ['email' => 'olga@race.example.com']);
    workspaces()->create($olga, 'Race bakery');
    $this->actingAs($olga, 'account');

    expect(fn () => (new ToolThatChangesATable)->handle(new Request))->toThrow(LogicException::class, 'The tool change_a_table ended the transaction it runs in')
        ->and(DB::transactionLevel())->toBe(0);
});
