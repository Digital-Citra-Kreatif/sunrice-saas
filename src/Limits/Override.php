<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Sunrice\Saas\Facades\Saas;

/**
 * What staff decided for one person. Written by StaffChanges and saas:on.
 *
 * @property int $user_id
 * @property string $key
 * @property int|null $value null is unlimited
 * @property Carbon|null $expires_at
 * @property string $reason
 * @property int|null $created_by
 * @property Carbon|null $updated_at
 *
 * @internal
 */
final class Override extends Model
{
    protected $table = 'saas_overrides';

    protected $casts = ['user_id' => 'integer', 'value' => 'integer', 'created_by' => 'integer', 'expires_at' => 'datetime'];

    /**
     * Those that count: from its last second on, one is ignored.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeCurrent(Builder $query): Builder
    {
        return $query->where(fn (Builder $until) => $until->whereNull('expires_at')->orWhere('expires_at', '>', now()));
    }

    /**
     * Those that ended by that moment, and are still there.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeOver(Builder $query, CarbonInterface $at): Builder
    {
        return $query->where('expires_at', '<=', $at);
    }

    /** Whether it says how much they may have in use: not a feature, nor the days of grace. */
    public function isLimit(): bool
    {
        return $this->key === 'workspaces' || isset(Saas::entities()[$this->key]);
    }
}
