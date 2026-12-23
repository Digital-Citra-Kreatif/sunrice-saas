<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Workbench\App\Models\User;

function ana(): User
{
    return User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass']);
}

it('makes the tables once and leaves no rows behind', function () {
    // A row left by the run before would be a second Ana, which the unique address refuses.
    ana();

    expect(User::query()->count())->toBe(1)
        ->and(self::$migrations)->toBe(1);
})->repeat(3);

it('refuses commands that drop the tables', function (string $command) {
    ana();

    $this->artisan($command)->assertFailed();

    expect(User::query()->count())->toBe(1);
})->with(['migrate:fresh', 'migrate:refresh', 'migrate:reset', 'migrate:rollback', 'db:wipe']);

it('notices a test that ends its transaction', function () {
    expect($this->endedTransactions())->toBe([]);

    DB::getPdo()->commit();
    expect($this->endedTransactions())->toBe([config('database.default')]);

    DB::getPdo()->beginTransaction();
});

it('keeps the rows and the transaction over a deploy', function () {
    ana();

    $this->deploy(multiTenant: true);

    expect(User::query()->count())->toBe(1)
        ->and($this->endedTransactions())->toBe([]);
});
