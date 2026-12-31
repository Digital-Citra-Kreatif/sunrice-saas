<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Support\Form;

/**
 * What staff do with the plans that are sold. It changes nobody's limits at
 * that moment: whoever has one gets the change with their next period. So it
 * asks for no reason, and is in the activity log with the old and new values.
 *
 * @internal
 */
final class Products
{
    public function __construct(private ChangeLog $log) {}

    /**
     * @param  list<Product>  $products
     * @return list<array<string, mixed>>
     */
    public static function rows(array $products): array
    {
        $has = Subscription::query()->running()->whereIn('product_id', array_column($products, 'id'))->toBase()->groupBy('product_id')->selectRaw('product_id, count(*) as people')->pluck('people', 'product_id');

        return array_map(fn (Product $product): array => [
            ...self::choice($product), 'description' => $product->description, 'currency' => $product->currency,
            'monthly' => $product->monthly_price, 'yearly' => $product->yearly_price, 'trial' => $product->trial_days,
            'active' => $product->active, 'used' => $product->used_at !== null, 'customers' => $has[$product->id] ?? 0,
        ], $products);
    }

    /**
     * What staff can give somebody, and what is there no more but may be what somebody has.
     *
     * @return list<array{id: int, name: string, active: bool, intervals: list<string>, prices: list<int|null>, currency: string, includes: list<array{label: string, feature: bool, value: int|null, monthly?: true}>}>
     */
    public static function choices(): array
    {
        return array_map(self::choice(...), self::ordered());
    }

    /**
     * The form of one, or of a new one. What an app doesn't declare now isn't in it.
     *
     * @return array{version: string, name: string, description: string, monthly: int|null, yearly: int|null, trial: int, currency: string, active: bool, includes: list<array{key: string, label: string, feature: bool, to: string, value: int|null, everyone: int|null, monthly?: true}>}
     */
    public static function form(?Product $product): array
    {
        $includes = $product->includes ?? [];
        $product ??= (new Product)->forceFill(['name' => '', 'active' => true, 'includes' => []]);

        return [
            'version' => self::version($product),
            'name' => $product->name, 'description' => $product->description ?? '',
            'monthly' => $product->monthly_price, 'yearly' => $product->yearly_price, 'trial' => $product->trial_days ?? 0,
            'currency' => $product->currency ?? config()->string('sunrice-saas.currency'),
            'active' => $product->active,
            'includes' => array_map(fn (string $key): array => [
                'key' => $key, 'label' => Words::key($key), 'feature' => isset(Saas::features()[$key]),
                'to' => match (true) {
                    ! array_key_exists($key, $includes) => 'default',
                    isset(Saas::features()[$key]) => Allowance::whole($includes[$key]) === 1 ? 'on' : 'off',
                    default => $includes[$key] === null ? 'unlimited' : 'number',
                },
                'value' => isset($includes[$key]) ? Allowance::whole($includes[$key]) : null,
                'everyone' => Allowance::free($key), ...Words::monthly($key),
            ], Allowance::keys()),
        ];
    }

    /**
     * How many go on with this plan after the period they have, by its price:
     * whom it concerns when that changes.
     *
     * @return array{monthly: int, yearly: int}
     */
    public static function renewing(Product $product): array
    {
        $by = Subscription::query()->running()->whereNotNull('ends_at')->whereNull('cancelled_at')->whereRaw('coalesce(next_product_id, product_id) = ?', [$product->id])
            ->get(['interval', 'next_interval'])->countBy(fn (Subscription $plan): string => ($plan->next_interval ?? $plan->interval)->value);

        return ['monthly' => $by['month'] ?? 0, 'yearly' => $by['year'] ?? 0];
    }

    /**
     * Makes one, last in the order, or changes one.
     *
     * @param  array<mixed>  $input  the fields of the form, and the version that was seen
     */
    public function save(?Authenticatable $staff, ?Product $product, array $input): Product
    {
        ($product === null ? StaffPermission::CreateProducts : StaffPermission::UpdateProducts)->require($staff);
        $rules = $names = [];
        foreach (Allowance::keys() as $key) {
            $feature = isset(Saas::features()[$key]);
            $rules["includes.{$key}.to"] = ['required', 'string', Rule::in($feature ? ['default', 'on', 'off'] : ['default', 'number', 'unlimited'])];
            $rules["includes.{$key}.value"] = ["exclude_unless:includes.{$key}.to,number", 'required', 'integer:strict', 'min:0', 'max:1000000'];
            $names["includes.{$key}.to"] = $names["includes.{$key}.value"] = Words::key($key);
        }
        $price = ['present', 'nullable', 'integer:strict', 'min:0', 'max:999999999999'];
        /** @var array{name: string, description: string|null, monthly: int|null, yearly: int|null, trial: int, active: bool, includes: array<string, array{to: string, value?: int}>} $valid */
        $valid = Form::validate($input, [
            'name' => ['required', 'string', 'max:100'], 'description' => ['present', 'nullable', 'string', 'max:1000'],
            'monthly' => $price, 'yearly' => $price, 'trial' => ['required', 'integer:strict', 'min:0', 'max:365'], 'active' => ['required', 'boolean:strict'], 'includes' => ['required', 'array'], ...$rules,
        ], [], ['name' => __('name'), 'description' => __('description'), 'monthly' => __('price'), 'yearly' => __('price'), 'trial' => __('days of trial'), ...$names]);

        return DB::transaction(function () use ($product, $input, $valid): Product {
            $now = $product === null ? null : Product::query()->whereKey($product->id)->lockForUpdate()->firstOrFail();
            if ($now !== null && ($input['version'] ?? null) !== self::version($now)) {
                throw ValidationException::withMessages(['version' => __('A colleague saved this while you were working on it. What you typed is still here, and not saved.')]);
            }
            $includes = array_diff_key($now->includes ?? [], array_flip(Allowance::keys()));
            foreach ($valid['includes'] as $key => $of) {
                if ($of['to'] !== 'default') {
                    $includes[$key] = $of['to'] === 'unlimited' ? null : ($of['value'] ?? (int) ($of['to'] === 'on'));
                }
            }
            $had = ['monthly' => $now?->monthly_price, 'yearly' => $now?->yearly_price];
            foreach ($now === null ? [] : self::renewing($now) as $field => $people) {
                if ($people > 0 && $valid[$field] === null && $had[$field] !== null) {
                    throw ValidationException::withMessages([$field => __('Customers on this price: :count. It can\'t be emptied: without it their plan ends. To stop selling the plan, turn off "For sale". They keep it then.', ['count' => $people])]);
                }
            }
            $before = $now === null ? null : self::said($now);
            $new = $now ?? (new Product)->forceFill(['sort' => (Product::query()->orderByDesc('sort')->lockForUpdate()->first()->sort ?? 0) + 1]);
            $new->forceFill([
                'name' => $valid['name'], 'description' => $valid['description'], 'monthly_price' => $valid['monthly'], 'yearly_price' => $valid['yearly'], 'trial_days' => $valid['trial'], 'active' => $valid['active'], 'includes' => $includes,
            ])->save();

            $after = self::said($new);
            $changes = ChangeLog::changes($before ?? array_fill_keys(array_keys($after), 'none'), $after);
            if ($changes === []) {
                throw ValidationException::withMessages(['version' => __('Nothing was changed.')]);
            }
            $this->log->record($now === null ? 'created' : 'updated', 'plan', $new->id, $new->name, '', $changes);

            return $new;
        }, 3);
    }

    /**
     * @param  array<mixed>  $input  ids: of all of them, in the order that is wanted
     */
    public function order(?Authenticatable $staff, array $input): void
    {
        StaffPermission::UpdateProducts->require($staff);
        DB::transaction(function () use ($input): void {
            $products = Product::query()->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            $ids = is_array($input['ids'] ?? null) ? array_values(array_filter($input['ids'], is_int(...))) : [];
            if (count($ids) !== $products->count() || array_diff($products->keys()->all(), $ids) !== []) {
                throw ValidationException::withMessages(['ids' => __('A colleague added or deleted a plan. The list is up to date now, so move it again.')]);
            }
            $from = $products->sortBy([['sort', 'asc'], ['id', 'asc']])->map(fn (Product $product): string => $product->name)->implode(', ');
            $to = [];
            foreach ($ids as $i => $id) {
                $product = $products->firstOrFail('id', $id);
                $product->forceFill(['sort' => $i + 1])->save();
                $to[] = $product->name;
            }
            $to = implode(', ', $to);
            $from === $to || $this->log->record('changed the order of', 'plan', null, 'Plans', '', ['order' => [$from, $to]]);
        }, 3);
    }

    /** Only one that nobody ever had or chose: the model refuses the others. */
    public function delete(?Authenticatable $staff, Product $product): void
    {
        StaffPermission::DeleteProducts->require($staff);
        DB::transaction(function () use ($product): void {
            $now = Product::query()->whereKey($product->id)->lockForUpdate()->firstOrFail();
            $now->delete();
            $this->log->record('deleted', 'plan', $now->id, $now->name, '', array_map(fn (string $value): array => [$value, 'none'], self::said($now)));
        }, 3);
    }

    /** What it is now, so that nobody saves over what they have not seen. Its place and whether it was used are not in the form. */
    private static function version(Product $product): string
    {
        return $product->exists ? hash('xxh128', (string) json_encode(self::said($product))) : '';
    }

    /** @return array<string, string> for the log */
    private static function said(Product $product): array
    {
        $price = fn (?int $price): string => $price === null ? 'none' : "{$price} {$product->currency}";

        return [
            'name' => $product->name, 'description' => $product->description ?? 'none',
            'price per month' => $price($product->monthly_price), 'price per year' => $price($product->yearly_price),
            'days of trial' => (string) ($product->trial_days ?? 0), 'sold' => $product->active ? 'yes' : 'no', 'includes' => ChangeLog::includes($product->includes),
        ];
    }

    /** @return list<Product> */
    private static function ordered(): array
    {
        return array_values(Product::query()->orderBy('sort')->orderBy('id')->get()->all());
    }

    /** @return array{id: int, name: string, active: bool, intervals: list<string>, prices: list<int|null>, currency: string, includes: list<array{label: string, feature: bool, value: int|null, monthly?: true}>} */
    private static function choice(Product $product): array
    {
        $keys = array_values(array_filter(Allowance::keys(), fn (string $key): bool => array_key_exists($key, $product->includes)));

        return [
            'id' => $product->id, 'name' => $product->name, 'active' => $product->active,
            'intervals' => array_map(fn (Interval $interval): string => $interval->value, $product->intervals()),
            'prices' => array_map($product->price(...), $product->intervals()), 'currency' => $product->currency,
            'includes' => array_map(fn (string $key): array => Words::included($key, Allowance::whole($product->includes[$key])), $keys),
        ];
    }
}
