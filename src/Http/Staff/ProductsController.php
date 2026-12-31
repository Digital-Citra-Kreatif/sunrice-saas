<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Saas\Http\Listing;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Staff\Products;
use Sunrice\Saas\Staff\StaffPermission;

/**
 * The plans that are sold, which staff read as "Plans".
 *
 * @internal
 */
final class ProductsController
{
    public function __construct(private Products $products) {}

    public function index(Request $request): Response
    {
        $staff = $request->user();
        StaffPermission::ViewProducts->require($staff);

        $products = Product::query()->orderBy('sort')->orderBy('id');
        $update = StaffPermission::UpdateProducts->isFor($staff);

        return Inertia::render('Saas/Products/Index', [
            'products' => Listing::of(clone $products, fn (Collection $page): array => Products::rows(array_values($page->all()))),
            // A move can cross a page boundary. Staff submit the complete order.
            'order' => $update ? $products->pluck('id')->all() : [],
            'may' => ['create' => StaffPermission::CreateProducts->isFor($staff), 'update' => $update, 'delete' => StaffPermission::DeleteProducts->isFor($staff)],
        ]);
    }

    public function create(Request $request): Response
    {
        StaffPermission::CreateProducts->require($request->user());

        return $this->form($request, null);
    }

    public function store(Request $request): RedirectResponse
    {
        StaffPermission::CreateProducts->require($request->user());
        $this->products->save($request->user(), null, $request->all());

        return $this->done($request, __('Saved. The plan is there now.'));
    }

    public function bookmark(Request $request, int $product): RedirectResponse
    {
        StaffPermission::UpdateProducts->require($request->user());

        return redirect()->route('sunrice.admin.saas.products.edit', ['product' => $product]);
    }

    public function edit(Request $request, int $product): Response
    {
        StaffPermission::UpdateProducts->require($request->user());

        return $this->form($request, Product::query()->findOrFail($product));
    }

    public function update(Request $request, int $product): RedirectResponse
    {
        StaffPermission::UpdateProducts->require($request->user());
        $this->products->save($request->user(), Product::query()->findOrFail($product), $request->all());

        return $this->done($request, __('Saved. Customers who have this plan get it with their next period.'));
    }

    public function order(Request $request): RedirectResponse
    {
        StaffPermission::UpdateProducts->require($request->user());
        $this->products->order($request->user(), $request->all());

        return back();
    }

    public function destroy(Request $request, int $product): RedirectResponse
    {
        StaffPermission::DeleteProducts->require($request->user());
        $this->products->delete($request->user(), Product::query()->findOrFail($product));

        return $this->done($request, __('Deleted.'));
    }

    private function form(Request $request, ?Product $product): Response
    {
        return Inertia::render('Saas/Products/Edit', [
            'id' => $product?->id,
            'product' => Products::form($product),
            'customers' => $product === null ? 0 : Subscription::query()->running()->where('product_id', $product->id)->count(),
            'renewing' => $product === null ? ['monthly' => 0, 'yearly' => 0] : Products::renewing($product),
            'list' => StaffPermission::ViewProducts->isFor($request->user()),
        ]);
    }

    /** To the list, for who may see it. */
    private function done(Request $request, string $said): RedirectResponse
    {
        return (StaffPermission::ViewProducts->isFor($request->user()) ? redirect()->route('sunrice.admin.saas.products.index') : back())->with('success', $said);
    }
}
