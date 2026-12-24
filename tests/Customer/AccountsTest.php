<?php

declare(strict_types=1);

use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\ValidationException;
use Sunrice\Account\Admin\AccountResource;
use Sunrice\Account\Profiles\Actions\AnonymizeAccount;
use Sunrice\Admin\Resources\Tables\ActionFailed;
use Sunrice\Saas\Workspaces\Role;
use Workbench\App\Models\User;

/** An app that listens to its users too, returns something, and boots before the packages. */
final class EarlyProvider extends ServiceProvider
{
    public function boot(): void
    {
        User::updating(fn (User $user): string => $user->name = trim($user->name));
        User::deleting(fn (): string => 'done');
    }
}

/** What happens to an account elsewhere, and what that means for the workspaces. */
beforeEach(function () {
    $this->olga = user('Olga');
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
});

describe('an address that changes', function () {
    it('is not verified any more, also when staff change their own in the admin', function () {
        $sue = staff('Sue');
        $this->actingAs($sue)->put('/admin/account', ['name' => 'Sue', 'email' => 'partner@example.org', 'current_password' => 'secret-pass'])->assertSessionHasNoErrors();
        expect($sue->refresh())->email->toBe('partner@example.org')->email_verified_at->toBeNull();
        $this->actingAs($sue, 'account')->get('/app')->assertRedirect('/account/verify');
    });

    it('is not verified in any code that saves the model', function () {
        $this->olga->update(['email' => 'new@example.com']);
        expect($this->olga->fresh()->email_verified_at)->toBeNull()->and($this->bakery->roleOf($this->olga->fresh()))->toBeNull();
    });

    it('is verified when the same save says so, and stays so when something else changes', function () {
        $this->olga->forceFill(['email' => 'new@example.com', 'email_verified_at' => now()->addMinute()])->save();
        expect($this->olga->fresh()->email_verified_at)->not->toBeNull();
        $this->olga->update(['name' => 'Olga B.']);
        expect($this->olga->fresh()->email_verified_at)->not->toBeNull();
    });
});

it('is looked after before the app does anything with it', function () {
    $this->early = [EarlyProvider::class];
    $this->deploy(multiTenant: true);

    $this->olga->update(['email' => 'new@example.com', 'name' => ' Olga B. ']);
    expect($this->olga->fresh())->email_verified_at->toBeNull()
        ->and(fn () => $this->olga->delete())->toThrow(ValidationException::class, 'Olga B. still owns Bakery');
});

it('is looked after in a model that extends the user too', function () {
    $olga = (new class extends User
    {
        protected $table = 'users';
    })->newQuery()->findOrFail($this->olga->id);
    $olga->update(['email' => 'new@example.com']);
    expect($olga->fresh()->email_verified_at)->toBeNull()->and(fn () => $olga->delete())->toThrow(ValidationException::class, 'still owns Bakery');
});

describe('taking away the personal data', function () {
    it('is refused while they own a workspace, and changes nothing', function () {
        $before = $this->olga->fresh()->getAttributes();
        expect(fn () => app(AnonymizeAccount::class)->handle($this->olga->fresh()))
            ->toThrow(ActionFailed::class, 'olga@example.com still owns Bakery, so this account can\'t be deleted. Give each workspace to someone else first: Workspaces, open it, Transfer.')
            ->and($this->olga->fresh()->getAttributes())->toBe($before)
            ->and($this->bakery->roleOf($this->olga))->toBe(Role::Owner);
    });

    it('is said to staff by the screen of Sunrice Account', function () {
        expect(fn () => AccountResource::deleteRecord($this->olga->fresh()))->toThrow(ActionFailed::class, 'still owns Bakery');
    });

    it('is done for who owns none', function () {
        $mia = user('Mia');
        admit($mia, $this->bakery);
        expect(app(AnonymizeAccount::class)->handle($mia))->toBeTrue()
            ->and($mia->fresh()->email)->not->toBe('mia@example.com')->and($this->bakery->roleOf($mia->fresh()))->toBeNull();
    });

    it('leaves an invoice as it was issued', function () {
        rules(['plans' => true]);
        billing();
        $invoice = invoice($mia = user('Mia'));
        app(AnonymizeAccount::class)->handle($mia);
        expect($invoice->fresh()->customer)->toMatchArray(['name' => 'Mia', 'email' => 'mia@example.com']);
    });
});
