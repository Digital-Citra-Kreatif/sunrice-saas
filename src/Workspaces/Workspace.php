<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Carbon;
use Sunrice\Admin\Panel;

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

        return Access::narrow($query, fn (Query $rows) => $rows->whereIn($id, Access::workspaces($user)));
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
}
