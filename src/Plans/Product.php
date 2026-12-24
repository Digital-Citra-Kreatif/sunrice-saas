<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Illuminate\Database\Eloquent\Model;

/**
 * A plan that can be sold. Whoever has it goes by the copy in their
 * subscription, so a change here reaches them with their next period. One
 * that was ever used can't be deleted, only made inactive: the database
 * sees to that.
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
 *
 * @internal
 */
final class Product extends Model
{
    protected $table = 'saas_products';

    protected $casts = [
        'sort' => 'integer', 'monthly_price' => 'integer', 'yearly_price' => 'integer', 'trial_days' => 'integer', 'includes' => 'array', 'active' => 'boolean',
    ];

    protected static function booted(): void
    {
        // Kept with the price: another currency in the config must not change what a price means.
        self::creating(fn (self $product) => $product->currency ??= config()->string('sunrice-saas.currency'));
    }
}
