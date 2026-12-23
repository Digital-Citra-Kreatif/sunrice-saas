<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;

/**
 * Its owner, address and state are never mass assigned. Who belongs to it
 * changes only through Workspaces.
 *
 * @property int $id
 * @property int $owner_id
 * @property string $name
 * @property string $slug
 * @property string|null $inactive_reason
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 *
 * @api
 */
final class Workspace extends Model
{
    protected $table = 'saas_workspaces';

    protected $fillable = ['name'];

    protected $casts = ['owner_id' => 'integer'];

    /**
     * Makes one with a free address. It asks nobody: apps use Workspaces::create().
     *
     * @internal
     */
    public static function open(mixed $owner, string $name): self
    {
        $address = Str::limit(Str::slug($name), 80, '') ?: 'workspace';
        $slug = $address;
        do {
            try {
                $workspace = self::query()->forceCreate(['owner_id' => $owner, 'name' => $name, 'slug' => $slug]);
            } catch (UniqueConstraintViolationException) {
                $slug = $address.'-'.random_int(1000, 999_999);
            }
        } while (! isset($workspace));

        return $workspace;
    }

    /**
     * Makes this person the owner, and the one until now a workspace admin.
     * It asks nobody: apps use Workspaces::offer() and takeOver(). It needs the people
     * and the workspace locked, and Reconcile for both after it.
     *
     * @internal
     */
    public function handOver(mixed $to): void
    {
        $this->members()->where('user_id', $to)->delete();
        $this->members()->update(['offered_at' => null]); // It was the owner until now who offered it.
        $this->members()->forceCreate(['user_id' => $this->owner_id, 'role' => Role::Admin]);
        $this->forceFill(['owner_id' => $to])->save();
        $this->endInvitations();
    }

    /**
     * An invitation ends with the right of who sent it. So this comes after
     * every change of who is what here, with the workspace locked: of the
     * open invitations it leaves what the owner sent, and those for members
     * that someone sent who is a workspace admin now.
     *
     * @internal
     */
    public function endInvitations(): void
    {
        $admins = $this->members()->whereNotNull('user_id')->where('role', Role::Admin)->lockForUpdate()->pluck('user_id');

        $this->members()->whereNull('user_id')->where(fn (Builder $query) => $query->whereNull('invited_by')->orWhere('invited_by', '!=', $this->owner_id))
            ->where(fn (Builder $query) => $query->where('role', Role::Admin)->orWhereNull('invited_by')->orWhereNotIn('invited_by', $admins))->delete();
    }

    /** @return BelongsTo<Model, $this> */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(app(Panel::class)->getUserModel(), 'owner_id');
    }

    /** @return HasMany<Member, $this> everyone but the owner, open invitations included */
    public function members(): HasMany
    {
        return $this->hasMany(Member::class, 'workspace_id');
    }

    public function isActive(): bool
    {
        return $this->inactive_reason === null;
    }

    /**
     * The workspaces this person belongs to now. None for a guest.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeAccessibleTo(Builder $query, ?Authenticatable $user): Builder
    {
        $id = $query->getModel()->getQualifiedKeyName();

        return Access::narrow($query, fn (Query $rows) => $rows->whereIn($id, Access::workspaces($user, Ability::View->roles())));
    }

    /** Their role here now, or null when they don't belong here. */
    public function roleOf(?Authenticatable $user): ?Role
    {
        return Access::role($user, $this->fresh());
    }

    /** Whether they may do this here now. */
    public function allows(?Authenticatable $user, Ability $ability): bool
    {
        $workspace = $this->fresh();
        $role = Access::role($user, $workspace);

        return $workspace !== null && $role !== null && $ability->isFor($role, $workspace->isActive());
    }

    /** Whether they may do this now with the entities of this type here: add one, export the list. */
    public function allowsEntity(?Authenticatable $user, string $entity, EntityAbility $ability): bool
    {
        $workspace = $this->fresh();
        $role = Access::role($user, $workspace);
        $type = Saas::entities()[$entity] ?? null;

        return $workspace !== null && $role !== null && $type !== null && $type->isFor($role, $ability, $workspace->isActive());
    }
}
