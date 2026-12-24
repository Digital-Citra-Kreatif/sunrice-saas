<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

/**
 * A plan that can be sold. Whoever has it goes by the copy in their
 * subscription, so a change here reaches them with their next period. One
 * that somebody ever had or chose can't be deleted, only made inactive.
 *
 * @property int $id
 * @property string $name
 * @property string|null $description
 * @property int $sort
 * @property string $currency
 * @property int|null $monthly_price whole, in the currency; null is not offered
 * @property int|null $yearly_price
 * @property int $trial_days
 * @property array<string, int|null> $includes limits and features by key. What isn't here is as for everyone
 * @property bool $active
 * @property Carbon|null $used_at when somebody first got it
 *
 * @internal
 */
final class Product extends Model
{
    protected $table = 'saas_products';

    protected $casts = [
        'sort' => 'integer', 'monthly_price' => 'integer', 'yearly_price' => 'integer', 'trial_days' => 'integer', 'includes' => 'array', 'active' => 'boolean', 'used_at' => 'datetime',
    ];

    /** What a period of it costs. 0 is free, null is not offered. */
    public function price(Interval $interval): ?int
    {
        return $interval === Interval::Year ? $this->yearly_price : $this->monthly_price;
    }

    /** @return list<Interval> what it can be had for: by its prices, or anything when it has none and is only given */
    public function intervals(): array
    {
        $sold = array_values(array_filter(Interval::cases(), fn (Interval $interval): bool => $this->price($interval) !== null));

        return $sold === [] ? Interval::cases() : $sold;
    }

    /** As it is now, and locked. From here on it can't be deleted: somebody has it, chose it, or has an invoice for it. */
    public static function taken(int $id): self
    {
        $product = self::query()->whereKey($id)->lockForUpdate()->firstOrFail();
        $product->used_at === null && $product->forceFill(['used_at' => now()])->save();

        return $product;
    }

    protected static function booted(): void
    {
        // Kept with the price: another currency in the config must not change what a price means.
        self::creating(fn (self $product) => $product->currency ??= config()->string('sunrice-saas.currency'));
        // The foreign keys only see who has it now.
        self::deleting(function (self $product): void {
            if (self::query()->whereKey($product->id)->whereNotNull('used_at')->exists()) {
                throw ValidationException::withMessages(['product' => __('Somebody has, had or chose this plan, so it can\'t be deleted. Stop selling it instead.')]);
            }
        });
    }
}
