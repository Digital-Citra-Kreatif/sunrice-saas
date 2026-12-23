<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Carbon;
use Sunrice\Admin\Panel;

/**
 * Someone in a workspace who isn't its owner, or, without a user, an open
 * invitation. Written only by Workspaces.
 *
 * @property int $id
 * @property int $workspace_id
 * @property int|null $user_id
 * @property string|null $email
 * @property Role $role
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 *
 * @api
 */
final class Member extends Model
{
    protected $table = 'saas_members';

    protected $casts = ['workspace_id' => 'integer', 'user_id' => 'integer', 'role' => Role::class];

    /** @return BelongsTo<Workspace, $this> */
    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class, 'workspace_id');
    }

    /** @return BelongsTo<Model, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(app(Panel::class)->getUserModel(), 'user_id');
    }

    /**
     * The people in the workspaces this person belongs to, and the open
     * invitations where they may see those.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeAccessibleTo(Builder $query, ?Authenticatable $user): Builder
    {
        $member = $query->getModel();

        return Access::narrow($query, fn (Query $rows) => $rows
            ->whereIn($member->qualifyColumn('workspace_id'), Access::workspaces($user, Ability::View->roles()))
            ->where(fn (Query $visible) => $visible
                ->whereNotNull($member->qualifyColumn('user_id'))
                ->orWhereIn($member->qualifyColumn('workspace_id'), Access::workspaces($user, Ability::SeeContacts->roles()))));
    }
}
