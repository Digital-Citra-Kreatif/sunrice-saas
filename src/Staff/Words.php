<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\InactiveReason;

/**
 * How the staff screens and the log call things.
 *
 * @internal
 */
final class Words
{
    /** @return array{id: int, name: string, email: string} */
    public static function person(?Model $user): array
    {
        $email = $user?->getAttribute('email');
        $name = $user?->getAttribute('name');
        $email = is_string($email) ? $email : '';

        return ['id' => is_int($key = $user?->getKey()) ? $key : 0, 'name' => is_string($name) && trim($name) !== '' ? $name : ($email === '' ? '?' : $email), 'email' => $email];
    }

    /**
     * Who has these invoices, for a list of them: the name of their account, and the name on the invoice when it is another one.
     *
     * @param  Collection<int, covariant Invoice>  $invoices
     * @return array<int, array{id: int, name: string, on: string|null}> by the id of the invoice
     */
    public static function customers(Collection $invoices): array
    {
        $people = (new (app(Panel::class)->getUserModel()))->newQueryWithoutScopes()->whereKey($invoices->pluck('user_id')->unique()->all())->get()->getDictionary();

        return $invoices->mapWithKeys(function (Invoice $invoice) use ($people): array {
            $name = self::person($people[$invoice->user_id] ?? null)['name'];

            return [$invoice->id => ['id' => $invoice->user_id, 'name' => $name, 'on' => $invoice->customer['name'] === $name ? null : $invoice->customer['name']]];
        })->all();
    }

    /** For whoever may not see their address: that stands in for a name they don't have. */
    public static function called(?Model $user): string
    {
        $name = $user?->getAttribute('name');

        return is_string($name) && trim($name) !== '' ? $name : __('Someone without a name');
    }

    /** What the app calls this entity: its name or title, else its number. */
    public static function title(Model $item): string
    {
        foreach (['name', 'title'] as $attribute) {
            $title = $item->getAttributes()[$attribute] ?? null;
            if (is_string($title) && trim($title) !== '') {
                return $title;
            }
        }
        $key = $item->getKey();

        return '#'.(is_scalar($key) ? $key : '?');
    }

    /**
     * What a plan says about one thing, for a page. `monthly` is only there for an amount.
     *
     * @return array{label: string, feature: bool, value: int|null, monthly?: true}
     */
    public static function included(string $key, ?int $value): array
    {
        return ['label' => self::key($key), 'feature' => isset(Saas::features()[$key]), 'value' => $value, ...self::monthly($key)];
    }

    /** @return array{monthly?: true} */
    public static function monthly(string $key): array
    {
        return isset(Saas::amounts()[$key]) ? ['monthly' => true] : [];
    }

    public static function key(string $key): string
    {
        return __(Saas::entities()[$key]->label ?? Saas::amounts()[$key]->label ?? Saas::features()[$key] ?? 'Workspaces');
    }

    public static function state(mixed $reason): string
    {
        return match (is_string($reason) ? InactiveReason::tryFrom($reason) : null) {
            null => __('In use'),
            InactiveReason::Limit => __('Not in use: over the limit'),
            InactiveReason::Workspace => __('Not in use: its workspace isn\'t'),
            InactiveReason::Choice => __('Switched off by the customer'),
            InactiveReason::Staff => __('Switched off by staff'),
        };
    }
}
