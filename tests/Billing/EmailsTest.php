<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Mail\MailManager;
use Illuminate\Notifications\ChannelManager;
use Illuminate\Notifications\SendQueuedNotifications;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Sunrice\Admin\Panel;
use Sunrice\Notifications\Context;
use Sunrice\Notifications\Definition;
use Sunrice\Notifications\Deliver;
use Sunrice\Notifications\Letter;
use Sunrice\Notifications\NotificationsPlugin;
use Sunrice\Notifications\Registry;
use Sunrice\Notifications\Store;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Mail\Emails;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Mail\PinnedMailChannel;
use Sunrice\Saas\Mail\RemovedMail;
use Workbench\App\Models\User;

final class RoutedPayer extends User
{
    protected $table = 'users';

    public function routeNotificationForMail(): mixed
    {
        return config('test.payer_route');
    }
}

beforeEach(function () {
    Mail::fake();
    $this->editor = '/admin/email-notifications';
    $this->key = 'system:saas.plan.activated';
    $this->store = app(Store::class);
    $this->deliveries = DB::table('sn_deliveries');
});

it('sends one activation to the payer after the commit, even with overlapping rules', function () {
    $payment = payment($ana = user('Ana'));
    $this->store->save(null, $this->store->rules()[$this->key]);
    DB::beginTransaction();
    SettlePayment::run($payment->id);
    Mail::assertNothingSent();
    DB::rollBack();
    expect($this->deliveries->count())->toBe(0);

    $this->actingAs(staff('Mira', 'saas.invoices.view', 'saas.invoices.paid'))
        ->post("/admin/saas/invoices/{$payment->invoice_id}/paid", ['reason' => 'Private note', 'amount' => 100000, 'currency' => 'IDR'])->assertSessionHasNoErrors();
    Emails::queue($ana, new PaymentMail($payment->refresh()));
    Emails::queue(user('Ben'), new PaymentMail($payment));

    Mail::assertSentCount(1);
    Mail::assertSent(Letter::class, fn (Letter $letter) => $letter->hasTo('ana@example.com') && str_contains(html_entity_decode($letter->render()), $payment->invoice->number) && ! str_contains($letter->render(), 'Private note'));
    expect($this->deliveries->pluck('status')->sort()->values()->all())->toBe(['sent', 'skipped'])
        ->and($this->deliveries->whereNotNull('payload')->count())->toBe(0);
});

it('lets staff edit only the introduction, preview with samples and test at their own address', function () {
    $this->actingAs(staff('Olga', 'saas.invoices.paid'))->get($this->editor)->assertForbidden();
    $this->actingAs(staff('Ben', 'notifications.manage'))->get($this->editor)->assertOk();
    expect(Route::has('sunrice.customer.email-notifications'))->toBeFalse();
    $rule = $this->store->rules()[$this->key];
    $rule['messages']['en']['body'] = '<p>Welcome to {brand}</p><script>secret</script>';
    $rule['messages']['en']['subject'] = 'Welcome';
    $post = fn (string $action, array $changes = []) => $this->postJson($this->editor, ['action' => $action, 'key' => $this->key, 'rule' => $changes + $rule]);
    $post('test')->assertForbidden();
    $post('save', ['addresses' => ['wrong@example.com']])->assertForbidden();
    $this->actingAs(staff('Mira', 'notifications.manage', 'notifications.test', 'notifications.route'));
    $post('save', ['addresses' => ['wrong@example.com']])->assertUnprocessable();
    $post('save', ['roles' => ['admin']])->assertUnprocessable();
    $post('preview')->assertOk()->assertSee('Welcome to Studio')->assertDontSee('secret');
    $post('save')->assertOk();
    $post('test')->assertNoContent();
    Mail::assertSent(Letter::class, fn (Letter $mail) => $mail->hasTo('mira@example.com') && $mail->subject === '[Test] Welcome');
    $payment = payment(user('Ana'));
    SettlePayment::run($payment->id);
    Mail::assertSent(Letter::class, fn (Letter $mail) => $mail->hasTo('ana@example.com') && $mail->subject === 'Welcome' && str_contains($mail->render(), 'Welcome to') && str_contains(html_entity_decode($mail->render()), $payment->invoice->number));
    Mail::assertSentCount(2);
});

it('names each mail and who gets it in the language of the panel, and says which of several rules wins', function () {
    $this->store->save(null, ['name' => 'Our own name'] + $this->store->rules()[$this->key]);
    $said = function (string $locale): array {
        app()->setLocale($locale);

        return array_map(fn (Definition $event): array => $event->editor(), array_filter(app(Registry::class)->all(), fn (string $key): bool => str_starts_with($key, 'saas.'), ARRAY_FILTER_USE_KEY));
    };
    $english = $said('en');
    $indonesian = $said('id');
    expect($english['saas.plan.activated']['label'])->toBe('Payment received and plan active')
        ->and($english['saas.plan.activated']['labels'])->toBe(['fields' => ['brand' => 'Panel name'], 'recipients' => ['email' => 'Customer'], 'attachments' => []])
        ->and($english['saas.payment.proof']['labels']['recipients'])->toBe(['email' => 'Payment reviewer'])
        ->and($english['saas.workspace.invited']['labels']['recipients'])->toBe(['email' => 'Invited person'])
        ->and($english['saas.plan.activated']['overlap'])->toContain('Only the first in the list that matches is sent.')
        ->and($indonesian['saas.plan.activated']['label'])->toBe('Pembayaran diterima, paket aktif')
        ->and($indonesian['saas.plan.activated']['labels'])->toBe(['fields' => ['brand' => 'Nama panel'], 'recipients' => ['email' => 'Pelanggan'], 'attachments' => []])
        ->and($indonesian['saas.plan.activated']['overlap'])->toContain('Hanya satu yang dikirim')
        ->and(array_column($this->store->rules(), 'name'))->toContain('Our own name', 'Pembayaran diterima, paket aktif');
});

it('honours disabled rules and isolates deliveries by host context', function () {
    $context = new class extends Context
    {
        public string $host = 'first';

        public function tenant(): string
        {
            return $this->host;
        }
    };
    app()->instance(Context::class, $context);
    $store = app(Store::class);
    $store->save($this->key, ['enabled' => false] + $store->rules()[$this->key]);
    $payment = payment($ana = user('Ana'));
    SettlePayment::run($payment->id);
    Mail::assertNothingSent();
    $context->host = 'second';
    Emails::queue($ana, new PaymentMail($payment->refresh()));
    expect($store->table('sn_deliveries')->sole()->status)->toBe('sent');
    $context->host = 'first';
    expect($store->table('sn_deliveries')->count())->toBe(0);
    Mail::assertSentCount(1);
});

it('keeps links and names out of settings and history and skips a withdrawn invitation', function () {
    Queue::fake();
    $workspace = workspaces()->create($ana = user('Ana'), 'Private team');
    $invite = workspaces()->invite($ana, $workspace, 'new@example.com');
    $row = $this->deliveries->sole();
    expect($row->status)->toBe('pending')
        ->and(json_encode($row))->not->toContain($invite->plainToken, 'Private team', 'new@example.com');
    $this->actingAs(staff('Mira', 'notifications.manage', 'notifications.history'))->get($this->editor)
        ->assertOk()->assertSee($row->id)->assertDontSee($invite->plainToken)->assertDontSee('Private team')->assertDontSee('new@example.com');
    workspaces()->remove($ana, $workspace, $invite->id);
    Queue::pushed(Deliver::class)->sole()->handle(app(Context::class));
    expect($this->deliveries->sole())->status->toBe('skipped')->payload->toBeNull();
    Mail::assertNothingSent();
});

it('checks the current payer address and staff mailbox again on delivery', function () {
    Queue::fake();
    Storage::fake('local');
    billing(['proofEmail' => 'proof@example.com']);
    payment(user('Ari'), proof: UploadedFile::fake()->createWithContent('file.pdf', "%PDF-1.4\nhello"));
    SettlePayment::run(payment($ana = user('Ana'))->id);
    $ana->forceFill(['email' => 'other@example.com', 'email_verified_at' => now()->addMinute()])->save();
    billing(['proofEmail' => 'different@example.com']);
    Queue::pushed(Deliver::class)->each(fn ($job) => $job->handle(app(Context::class)));
    expect($this->deliveries->pluck('status')->all())->toBe(['skipped', 'skipped']);
    Mail::assertNothingSent();
});

it('retries a failed preparation only with permission and never sends twice', function () {
    Queue::fake();
    SettlePayment::run(payment(user('Ana'))->id);
    $row = $this->deliveries->sole();
    DB::table('sn_deliveries')->update(['payload' => 'unreadable']);
    $job = Queue::pushed(Deliver::class)->sole();
    $job->handle(app(Context::class));
    expect(DB::table('sn_deliveries')->value('status'))->toBe('failed');
    DB::table('sn_deliveries')->update(['payload' => $row->payload]);
    $retry = fn () => $this->postJson($this->editor, ['action' => 'retry', 'key' => $row->id]);
    $this->actingAs(staff('Mira', 'notifications.manage', 'notifications.history'));
    $retry()->assertForbidden();
    $this->actingAs(staff('Ben', 'notifications.manage', 'notifications.history', 'notifications.retry'));
    $retry()->assertNoContent();
    Queue::pushed(Deliver::class)->each(fn ($job) => $job->handle(app(Context::class)));
    $retry()->assertConflict();
    Mail::assertSentCount(1);
});

it('has a translated safe sample for every event and no editor in single tenant', function () {
    $events = app(Registry::class)->all();
    expect($events)->toHaveCount(17);
    foreach ($events as $key => $event) {
        expect($key)->toStartWith('saas.');
        expect($event->sample)->toBe(['brand' => 'Studio'])
            ->and($event->providersOnly)->toBeTrue()
            ->and($event->messages['id']['subject'])->not->toBe($event->messages['en']['subject']);
    }
    $this->deploy();
    expect(app(Registry::class)->all())->toBe([]);
    expect(Route::has('sunrice.admin.email-notifications'))->toBeFalse();
});

it('cannot use an immediate delivery inside a workspace to read an owner receipt', function () {
    Queue::fake();
    $payment = payment($ana = user('Ana'));
    SettlePayment::run($payment->id);
    $job = Queue::pushed(Deliver::class)->sole();
    Saas::only(workspaces()->create($ana, 'Bakery'), null, fn () => $job->handle(app(Context::class)));
    expect($this->deliveries->value('status'))->toBe('skipped');
    Mail::assertNothingSent();
});

it('skips pending mail disabled before the worker gets it', function () {
    Queue::fake();
    SettlePayment::run(payment(user('Ana'))->id);
    $this->store->save($this->key, ['enabled' => false] + $this->store->rules()[$this->key]);
    Queue::pushed(Deliver::class)->sole()->handle(app(Context::class));
    expect($this->deliveries->value('status'))->toBe('skipped');
    Mail::assertNothingSent();
});

it('sends a removal only to the former member and skips it after readmission', function () {
    $workspace = workspaces()->create($ana = user('Ana'), 'Bakery');
    $member = admit($ben = user('Ben'), $workspace);
    workspaces()->remove($ana, $workspace, $member);
    Emails::queue(user('Other'), new RemovedMail($workspace, $member, $ben->id));
    Queue::fake();
    workspaces()->remove($ana, $workspace, admit($ben, $workspace));
    admit($ben, $workspace);
    Queue::pushed(Deliver::class)->sole()->handle(app(Context::class));
    Mail::assertSentCount(1);
    Mail::assertSent(Letter::class, fn (Letter $mail) => $mail->hasTo('ben@example.com'));
});

it('delivers separately to each distinct valid Laravel mail route', function () {
    config(['auth.providers.users.model' => RoutedPayer::class, 'test.payer_route' => [
        'ANA@example.com' => 'Ana', 'ana@example.com', 'books@example.com', (object) ['email' => 'team@example.com'],
        null, [], false, 'bad address', 'invalid' => 'other@example.com', 'bad@example.com' => [],
        'unsafe@example.com' => "Ana\r\nBcc: other@example.com",
    ]]);
    $payment = payment(user('Ana'));
    $payer = RoutedPayer::findOrFail($payment->invoice->user_id);
    Emails::queue($payer, new PaymentMail($payment));
    Emails::queue($payer, new PaymentMail($payment));

    Mail::assertSentCount(3);
    foreach (['ana@example.com' => 'Ana', 'books@example.com' => null, 'team@example.com' => null] as $address => $name) {
        Mail::assertSent(Letter::class, fn (Letter $mail) => $mail->to === [['name' => $name, 'address' => $address]] && ! $mail->cc && ! $mail->bcc);
    }
    expect($this->deliveries->count())->toBe(3);
});

it('sends only to original addresses still allowed at delivery', function (bool $fallback) {
    config(['auth.providers.users.model' => RoutedPayer::class, 'test.payer_route' => ['ana@example.com' => 'Ana', 'old@example.com']]);
    $payment = payment(user('Ana'));
    $payer = RoutedPayer::findOrFail($payment->invoice->user_id);
    Queue::fake();
    if ($fallback) {
        Mail::swap(new MailManager(app()));
        Schema::partialMock()->shouldReceive('hasTable')->with('sn_deliveries')->andReturnFalse();
    }
    Emails::queue($payer, new PaymentMail($payment));
    config(['test.payer_route' => ['new@example.com', 'ana@example.com']]);

    if ($fallback) {
        $jobs = Queue::pushed(SendQueuedNotifications::class);
        expect($jobs)->toHaveCount(2);
        foreach ($jobs as $job) {
            unserialize(serialize($job))->handle(app(ChannelManager::class));
        }
        $sent = Mail::mailer()->getSymfonyTransport()->messages()->sole()->getOriginalMessage();
        expect($sent->getTo())->toHaveCount(1)->and($sent->getTo()[0]->getAddress())->toBe('ana@example.com');
    } else {
        Queue::pushed(Deliver::class)->each(fn ($job) => $job->handle(app(Context::class)));
        Mail::assertSentCount(1);
        Mail::assertSent(Letter::class, fn (Letter $mail) => $mail->hasTo('ana@example.com') && count($mail->to) === 1);
        expect($this->deliveries->pluck('status')->sort()->values()->all())->toBe(['sent', 'skipped']);
    }
})->with(['registry' => false, 'before migration' => true]);

it('rechecks the payer and mailbox on the encrypted fallback before migration', function () {
    Queue::fake();
    $payment = payment($ana = user('Ana'));
    Schema::partialMock()->shouldReceive('hasTable')->with('sn_deliveries')->andReturnFalse();
    Emails::queue($ana, new PaymentMail($payment));
    $mail = unserialize(serialize(Queue::pushed(SendQueuedNotifications::class)->sole()))->notification;
    expect($mail->shouldSend($ana))->toBeTrue();
    $ana->forceFill(['email' => 'other@example.com', 'email_verified_at' => now()->addMinute()])->save();
    expect($mail->shouldSend($ana->fresh()))->toBeFalse();
    $ana->forceFill(['email' => 'ana@example.com', 'email_verified_at' => null])->save();
    expect($mail->shouldSend($ana->fresh()))->toBeFalse();
});

it('keeps the original encrypted mail job until the shared tables exist', function () {
    Queue::fake();
    $workspace = workspaces()->create(user('Ana'), 'Bakery');
    $member = admit($ben = user('Ben'), $workspace);
    Schema::partialMock()->shouldReceive('hasTable')->with('sn_deliveries')->andReturnFalse();
    workspaces()->remove($workspace->owner, $workspace, $member);
    $job = Queue::pushed(SendQueuedNotifications::class)->sole();
    expect($job->channels)->toBe([PinnedMailChannel::class])->and($job->shouldBeEncrypted)->toBeTrue();
    Queue::assertNotPushed(Deliver::class);
    expect($this->deliveries->count())->toBe(0);
});

it('reuses a shared staff editor already installed by the app', function () {
    $plugin = NotificationsPlugin::make();
    $panel = Panel::make()->plugin($plugin);
    expect(Saas::staff($panel)->getPlugin('notifications'))->toBe($plugin);
});
