<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Entity;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Excess;
use Sunrice\Saas\Readiness;

/**
 * Puts the entities without a workspace in one, trash included, for saas:on.
 * The owner is always named by the one who runs it, never guessed, and keeps
 * all of them in use. Stopped halfway, it can be run again.
 *
 * @internal
 */
final readonly class Adoption
{
    /** Rows per transaction. */
    private const CHUNK = 1000;

    /** @param  Workspace|null  $workspace  null makes a new one for them */
    private function __construct(public Model $owner, public ?Workspace $workspace, public string $name) {}

    /** @throws RuntimeException that says why not, in words for the one who runs the command */
    public static function into(?string $email, ?string $slug): self
    {
        $workspace = $slug === null ? null : (Workspace::query()->where('slug', $slug)->first()
            ?? throw new RuntimeException("There is no workspace \"{$slug}\"."));
        $owner = $workspace === null
            ? app(Panel::class)->getUserModel()::query()->whereRaw('lower(email) = ?', [mb_strtolower(trim((string) $email))])->first()
            : $workspace->owner;
        if (! $owner instanceof Model || ! $owner instanceof Authenticatable) {
            throw new RuntimeException("There is no account with the address \"{$email}\". Make it first.");
        }
        $address = self::address($owner);
        if ($email !== null && mb_strtolower(trim($email)) !== mb_strtolower($address)) {
            throw new RuntimeException("The workspace \"{$slug}\" belongs to {$address}, not to {$email}.");
        }
        if (Access::customer($owner)?->exists() !== true) {
            throw new RuntimeException("The account {$address} is locked or its address isn't verified, so its owner couldn't open the workspace.");
        }

        if ($workspace === null) {
            $theirs = Workspace::query()->where('owner_id', $owner->getKey())->orderBy('id')->limit(2)->get();
            if ($theirs->count() > 1) {
                throw new RuntimeException("{$address} has more than one workspace. Name one with --workspace=, such as --workspace={$theirs[0]->slug}.");
            }
            $workspace = $theirs->first();
        }
        if ($workspace !== null && ! $workspace->isActive()) {
            throw new RuntimeException("The workspace \"{$workspace->slug}\" is not in use, so nothing in it would be.");
        }
        $name = config('app.name');

        return new self($owner, $workspace, $workspace->name ?? (is_string($name) && $name !== '' ? $name : 'Workspace'));
    }

    /**
     * The limits of the owner now, and after this: just high enough to keep
     * these in use. Unlimited is only for an app that is prepared for the
     * first time, which had them before there were limits. The mode alone
     * doesn't say so: an app can be turned off after months with customers,
     * and one of them would get the product for nothing. So there may not be
     * a workspace yet either.
     *
     * @param  bool  $locked  for run(), which holds the lock on the owner's row
     * @return array<string, array{int|null, int|null}> by key, of what they get
     */
    public function limits(bool $locked = false): array
    {
        $orphans = array_filter(Saas::entities(), fn (Entity $entity): bool => $entity->orphans()->exists());
        $more = array_map(fn (Entity $entity): int => $entity->orphans(trash: false)->whereNull('inactive_reason')->count(), $orphans);
        $hasOne = Workspace::query()->where('owner_id', $this->owner->getKey())->exists();
        $isFirst = ! Saas::multiTenant() && Workspace::query()->doesntExist();

        $limits = Excess::limits($this->owner->getKey(), ['workspaces' => $hasOne ? 0 : 1, ...$more], $locked);
        foreach ($isFirst ? array_keys($orphans) : [] as $key) {
            $limits[$key] = [$limits[$key][0], null];
        }

        return array_intersect_key($limits, ['workspaces' => 1, ...$orphans]);
    }

    /** How many people besides the owner are in the workspace, and see what goes there. */
    public function members(): int
    {
        return $this->workspace?->members()->whereNotNull('user_id')->count() ?? 0;
    }

    /** @return array<string, int> how many of each are in the workspace now that weren't before */
    public function run(): array
    {
        $orphans = array_keys(Readiness::orphans());

        // First what lets them keep it all: stopped after this, nothing is lost.
        $workspace = DB::transaction(function (): Workspace {
            $workspace = $this->locked();
            foreach ($this->limits(locked: true) as $key => [$limit, $raised]) {
                $limit === $raised || Excess::allow($this->owner->getKey(), $key, $raised);
            }

            return $workspace ?? Workspace::open($this->owner->getKey(), $this->name);
        }, 3);

        $adopted = [];
        foreach ($orphans as $key) {
            $adopted[$key] = $this->adopt(Saas::entities()[$key], $workspace);
        }

        return $adopted;
    }

    public static function address(Model $user): string
    {
        $email = $user->getAttribute('email');

        return is_string($email) ? $email : '';
    }

    private function adopt(Entity $entity, Workspace $workspace): int
    {
        $key = (new $entity->model)->getKeyName();
        $adopted = 0;
        $last = null;
        while (true) {
            $ids = $entity->orphans()->toBase()->when($last !== null, fn ($query) => $query->where($key, '>', $last))
                ->orderBy($key)->limit(self::CHUNK)->pluck($key)->all();
            if ($ids === []) {
                return $adopted;
            }
            $last = end($ids);

            // Not through the model: no other column changes, and nobody is asked for room.
            $adopted += DB::transaction(function () use ($entity, $workspace, $key, $ids): int {
                if ($this->locked()?->id !== $workspace->id) {
                    throw new RuntimeException('The workspace changed meanwhile. Run saas:on again.');
                }

                $adopted = $entity->orphans()->whereIn($key, $ids)->toBase()->update(['workspace_id' => $workspace->id]);
                // Again, for one that was added after they were counted. The lock on the owner is enough: this transaction read nothing before it.
                [$limit, $raised] = Excess::limits($this->owner->getKey())[$entity->key];
                $limit === $raised || Excess::allow($this->owner->getKey(), $entity->key, $raised);

                return $adopted;
            }, 3);
        }
    }

    /** The workspace while it is still theirs and in use, with the owner locked first. Null when they have none. */
    private function locked(): ?Workspace
    {
        $this->owner->newQuery()->whereKey($this->owner->getKey())->lockForUpdate()->first();
        $workspace = Workspace::query()->where('owner_id', $this->owner->getKey())
            ->when($this->workspace !== null, fn ($query) => $query->whereKey($this->workspace?->id))->orderBy('id')->lockForUpdate()->first();
        if (($this->workspace !== null && $workspace === null) || $workspace?->isActive() === false) {
            throw new RuntimeException('The workspace changed meanwhile. Run saas:on again.');
        }

        return $workspace;
    }
}
