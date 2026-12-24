<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;

/**
 * What staff decided for one person. Written by StaffChanges and saas:on.
 *
 * @property int $user_id
 * @property string $key
 * @property int|null $value null is unlimited
 * @property CarbonInterface|null $expires_at
 * @property string $reason
 * @property int|null $created_by
 * @property CarbonInterface|null $paused_at since when it doesn't count down: multi-tenant is off
 * @property Carbon|null $created_at when this was decided
 * @property Carbon|null $updated_at
 *
 * @internal
 */
final class Override extends Model
{
    protected $table = 'saas_overrides';

    protected $casts = ['user_id' => 'integer', 'value' => 'integer', 'created_by' => 'integer', 'expires_at' => 'datetime', 'paused_at' => 'datetime'];

    /**
     * Those that count: from its last second on, one is ignored. While it is
     * paused it has no last second.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeCurrent(Builder $query): Builder
    {
        return $query->where(fn (Builder $until) => $until->whereNull('expires_at')->orWhere('expires_at', '>', now())->orWhereNotNull('paused_at'));
    }

    /**
     * Those that ended by that moment, and are still there.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeOver(Builder $query, CarbonInterface $at): Builder
    {
        return $query->whereNull('paused_at')->where('expires_at', '<=', $at);
    }

    /** Its end moves by the days since it was paused, and counts again. Not saved. */
    public function resume(): self
    {
        if ($this->paused_at !== null) {
            $this->expires_at = $this->expires_at === null ? null : Calendar::later($this->expires_at, Calendar::daysSince($this->paused_at));
            $this->paused_at = null;
        }

        return $this;
    }

    /** Whether it says how much they may have in use: not a feature, an amount a month or the days of grace. */
    public function isLimit(): bool
    {
        return $this->key === 'workspaces' || isset(Saas::entities()[$this->key]);
    }
}
