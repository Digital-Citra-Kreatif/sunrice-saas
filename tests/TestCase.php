<?php

declare(strict_types=1);

namespace Sunrice\Saas\Tests;

use Illuminate\Console\Application as Artisan;
use Illuminate\Database\DatabaseManager;
use Illuminate\Database\Events\MigrationsStarted;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory as HttpFactory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Orchestra\Testbench\TestCase as Orchestra;
use PDO;
use Spatie\Honeypot\HoneypotServiceProvider;
use Sunrice\Account\AccountServiceProvider;
use Sunrice\Admin\AdminServiceProvider;
use Sunrice\Notifications\NotificationsServiceProvider;
use Sunrice\Saas\SaasServiceProvider;
use Workbench\App\Models\User;
use Workbench\App\Providers\AdminPanelProvider;
use Workbench\App\Providers\AppServiceProvider;
use Workbench\App\Providers\CustomerPanelProvider;
use Workbench\App\Providers\PlainPanelProvider;

/**
 * The tables are made once per process and every test rolls back its own
 * transaction. Processes side by side (--parallel) each have a database: in
 * memory, or on MySQL one of their own, that is made once and stays. That is all a test gets: commands that drop tables are
 * refused, and a test that ends its transaction (a commit, or a schema
 * change on MySQL) fails, where Laravel would quietly migrate again.
 *
 * A test that needs real commits returns [] from connectionsToTransact()
 * and removes its own rows.
 */
abstract class TestCase extends Orchestra
{
    use RefreshDatabase;

    /** How often this process made the tables. */
    protected static int $migrations = 0;

    private static ?string $ownDatabase = null;

    protected bool $multiTenant = false;

    /** @var class-string<\Sunrice\Saas\CustomerPanelProvider> */
    protected string $customerPanel = CustomerPanelProvider::class;

    /** @var array{class-string<ServiceProvider>, class-string<ServiceProvider>} the staff panel, and what the app declares */
    protected array $providers = [AdminPanelProvider::class, AppServiceProvider::class];

    /** @var array<string, mixed> config the app starts with */
    protected array $config = [];

    /** @var list<class-string<ServiceProvider>> of an app that boots before the packages */
    protected array $early = [];

    private bool $installed = true;

    private ?DatabaseManager $database = null;

    /**
     * The app as its next deploy starts it: a new application in this mode,
     * or without the package, on the same database and in the same
     * transaction.
     */
    protected function deploy(bool $multiTenant = false, bool $installed = true): void
    {
        $this->database ??= $this->app->make('db');
        $this->multiTenant = $multiTenant;
        $this->installed = $installed;
        Artisan::forgetBootstrappers(); // The commands of the app before, which Laravel keeps for the process.
        $this->refreshApplication();
    }

    /**
     * Another app than the workbench, in multi-tenant.
     *
     * @param  class-string<\Sunrice\Saas\CustomerPanelProvider>  $customerPanel
     * @param  class-string<ServiceProvider>  $app  what declares its entities
     * @param  array<string, mixed>  $config
     * @param  class-string<ServiceProvider>  $adminPanel
     */
    public function deployAnother(string $customerPanel, string $app, array $config = [], string $adminPanel = AdminPanelProvider::class): void
    {
        $this->customerPanel = $customerPanel;
        $this->providers = [$adminPanel, $app];
        $this->config = $config;
        $this->deploy(multiTenant: true);
    }

    protected function getPackageProviders($app): array
    {
        return $this->installed
            ? [...$this->early, AdminServiceProvider::class, HoneypotServiceProvider::class, AccountServiceProvider::class, NotificationsServiceProvider::class, SaasServiceProvider::class, $this->providers[0], $this->customerPanel, $this->providers[1]]
            : [AdminServiceProvider::class, HoneypotServiceProvider::class, AccountServiceProvider::class, PlainPanelProvider::class];
    }

    protected function defineEnvironment($app): void
    {
        $this->useOwnDatabase($app);
        $app['config']->set('auth.providers.users.model', User::class);
        $app['config']->set('inertia.testing.ensure_pages_exist', false);
        $app['config']->set('hashing.bcrypt.rounds', 4);
        // As in an app; Testbench's own SQLite connection doesn't.
        $app['config']->set('database.connections.testing.foreign_key_constraints', true);
        // Whatever a test forgot to answer itself fails, so nothing ever leaves this machine.
        $app->afterResolving(HttpFactory::class, fn (HttpFactory $http) => $http->preventStrayRequests());
        // No calls to Have I Been Pwned from the tests.
        $app['config']->set('sunrice-admin.auth.password_uncompromised', false);

        if ($this->installed) {
            $app['config']->set('sunrice-saas.multi_tenant', $this->multiTenant);
        }
        $app['config']->set($this->config);
        if ($this->database !== null) {
            $app->extend('db', fn (): DatabaseManager => $this->database);
        }
        $app['events']->listen(MigrationsStarted::class, function (): void {
            self::$migrations++;
        });
    }

    /** "saas_2" for the second of the processes side by side. */
    private function useOwnDatabase(Application $app): void
    {
        $process = getenv('TEST_TOKEN');
        $connection = $app['config']->get('database.default');
        if ($process === false || ! in_array($connection, ['mysql', 'mariadb'], true)) {
            return;
        }
        $settings = $app['config']->get("database.connections.{$connection}");
        self::$ownDatabase ??= tap("{$settings['database']}_{$process}", fn (string $name) => (new PDO("mysql:host={$settings['host']};port={$settings['port']}", $settings['username'], $settings['password']))
            ->exec("create database if not exists `{$name}` character set utf8mb4 collate utf8mb4_unicode_ci"));
        $app['config']->set("database.connections.{$connection}.database", self::$ownDatabase);
    }

    /**
     * Tokens of hexadecimal digits only. With all letters, the token of a form
     * or a link has a short name like "Adi" in it once in thousands of pages,
     * and then a test that looks for it fails.
     */
    protected function setUp(): void
    {
        Str::createRandomStringsUsing(fn (int $length): string => substr(bin2hex(random_bytes($length)), 0, $length));
        parent::setUp();
    }

    /** Not loadMigrationsFrom(): it migrates and rolls back in every test. */
    protected function defineDatabaseMigrations(): void
    {
        $this->app->make('migrator')->path(__DIR__.'/../workbench/database/migrations');
    }

    /**
     * Testbench's own handling of an in-memory database: it would forget the
     * tables and make them again, for every class and for every test.
     */
    protected function setUpInteractsWithMigrations(): void {}

    protected function tearDownInteractsWithMigrations(): void {}

    protected function afterRefreshingDatabase(): void
    {
        DB::prohibitDestructiveCommands();
    }

    protected function tearDown(): void
    {
        $ended = $this->endedTransactions();
        if ($ended !== []) {
            DB::prohibitDestructiveCommands(false); // The next test starts with clean tables again.
        }
        parent::tearDown();

        self::assertSame([], $ended, 'The test ended its database transaction, so what it wrote stays for the next ones.');
    }

    /** @return list<string> the connections whose test transaction is over */
    protected function endedTransactions(): array
    {
        return $this->app === null ? [] : array_values(array_filter(
            $this->connectionsToTransact(),
            fn (string $name): bool => ! DB::connection($name)->getPdo()->inTransaction(),
        ));
    }
}
