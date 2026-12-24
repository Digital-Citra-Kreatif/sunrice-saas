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
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Limits\AccessSettings;

/**
 * Someone in a workspace who isn't its owner, or, without a user, an open
 * invitation. Written only by Workspaces.
 *
 * @property int $id
 * @property int $workspace_id
 * @property int|null $user_id
 * @property string|null $email
 * @property Role $role
 * @property string|null $token
 * @property int|null $invited_by
 * @property Carbon|null $offered_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 *
 * @api
 */
final class Member extends Model
{
    protected $table = 'saas_members';

    protected $casts = ['workspace_id' => 'integer', 'user_id' => 'integer', 'invited_by' => 'integer', 'role' => Role::class, 'offered_at' => 'datetime'];

    protected $hidden = ['token'];

    /** What the link of an invitation ends with. Only invite() knows it: the table has its hash. */
    public ?string $plainToken = null;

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

    /** @return BelongsTo<Model, $this> */
    public function inviter(): BelongsTo
    {
        return $this->belongsTo(app(Panel::class)->getUserModel(), 'invited_by');
    }

    /**
     * Invitations that can still be taken up: not used, revoked or too old,
     * to a workspace that is in use, from someone who isn't locked out, while
     * staff let customers invite.
     *
     * @param  Builder<self>  $query
     */
    public function scopeOpen(Builder $query): void
    {
        $query->whereNull('user_id')->where('created_at', '>', now()->subDays(Workspaces::INVITATION_DAYS))
            ->whereIn('workspace_id', Workspace::query()->whereNull('inactive_reason')->select('id'))
            ->whereHas('inviter', fn (Builder $query) => app(AccountGuard::class)->notLocked($query->whereNotNull('email_verified_at')))
            ->when(! app(AccessSettings::class)->invite, fn (Builder $query) => $query->whereRaw('1 = 0'));
    }

    /**
     * Those who can still take over their workspace.
     *
     * @param  Builder<self>  $query
     */
    public function scopeOffered(Builder $query): void
    {
        $query->whereNotNull('user_id')->where('offered_at', '>', now()->subDays(Workspaces::OFFER_DAYS))
            ->when(! app(AccessSettings::class)->transfer, fn (Builder $query) => $query->whereRaw('1 = 0'));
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
            ->when(! Scope::isWhole(), fn (Query $rows) => $rows->whereRaw('1 = 0'))
            ->where(fn (Query $visible) => $visible
                ->whereNotNull($member->qualifyColumn('user_id'))
                ->orWhereIn($member->qualifyColumn('workspace_id'), Access::workspaces($user, Ability::SeeContacts->roles()))));
    }
}
