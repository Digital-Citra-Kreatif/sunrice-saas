<?php

declare(strict_types=1);

namespace Sunrice\Saas\Plans;

use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Settings\Settings;
use Sunrice\Saas\Staff\Customers;

/**
 * Until when nobody could pay, as saas:tick saw it. A way to pay can go and
 * come back without anybody saving a page: a key on the server, for one.
 * Nobody has a page for this.
 *
 * @internal
 */
final class HeldSettings extends Settings
{
    /** @var array<string, int> the last moment that a plan which was over waited for a way to pay, in seconds, by currency */
    public array $until = [];

    public static function key(): string
    {
        return 'saas_held';
    }

    public static function form(Form $form): Form
    {
        return $form;
    }

    public static function available(): bool
    {
        return false;
    }

    /** Notes who waits now. Written only when there is somebody. */
    public static function note(): void
    {
        // Of what they have too: what they chose can lapse.
        $products = Subscription::holds() ? Customers::held()->get(['product_id', 'next_product_id'])->flatMap(fn (Subscription $plan): array => [$plan->product_id, $plan->next_product_id])->filter()->unique()->all() : [];
        $waiting = $products === [] ? [] : Product::query()->whereKey($products)->get()->unique('currency');
        $settings = new self;
        foreach ($waiting as $product) {
            $settings->until[$product->currency] = now()->getTimestamp();
        }
        count($waiting) === 0 || $settings->save();
    }

    /** Until when nobody could pay for the next period of this one. */
    public static function until(Subscription $plan): int
    {
        return (new self)->until[Product::query()->find($plan->next_product_id ?? $plan->product_id)->currency ?? ''] ?? 0;
    }
}
