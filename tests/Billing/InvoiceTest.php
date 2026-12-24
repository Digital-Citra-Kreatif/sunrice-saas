<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Staff\Customers;

beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->travelTo(CarbonImmutable::parse('2027-01-10 09:00', 'Asia/Jakarta'));
    $this->ana = user('Ana');
    $this->row = fn (Invoice $invoice): array => (array) DB::table('saas_invoices')->find($invoice->id);
});

it('has the price, the tax and everybody as they are at that moment', function () {
    billing(['taxRate' => 1100]);
    $invoice = invoice($this->ana, 99_999, ['name' => 'CV Roti Ana', 'address' => 'Jalan Roti 1', 'tax_number' => ''])->refresh();

    expect($invoice->only(['number', 'user_id', 'currency', 'subtotal', 'tax_rate', 'tax_included', 'tax', 'total']))->toBe([
        'number' => 'INV/2027/0001', 'user_id' => $this->ana->id, 'currency' => 'IDR', 'subtotal' => 99_999, 'tax_rate' => 1100, 'tax_included' => false, 'tax' => 11_000, 'total' => 110_999,
    ])->and($invoice->status)->toBe(InvoiceStatus::Open)
        ->and($invoice->product)->toEqual(['name' => 'Studio', 'includes' => ['sites' => 5]])
        ->and($invoice->customer)->toEqual(['name' => 'CV Roti Ana', 'email' => 'ana@example.com', 'address' => 'Jalan Roti 1', 'tax_number' => ''])
        ->and($invoice->seller)->toEqual(['name' => 'PT Contoh Jaya', 'email' => 'billing@example.com', 'address' => "Jalan Melati 5\nJakarta 10110", 'tax_number' => '01.234.567.8-901.000'])
        ->and($invoice->lines)->toEqual([['name' => 'Studio', 'interval' => 'month', 'amount' => 99_999]])
        // Seven days, and the last one in full, where the business is.
        ->and($invoice->due_at->utc()->toDateTimeString())->toBe('2027-01-17 16:59:59')
        ->and([$invoice->period_start, $invoice->paid_at, $invoice->voided_at])->toBe([null, null, null]);
});

it('is not changed by a change of the product, the customer, the seller or the tax', function () {
    $invoice = invoice($this->ana);
    $before = ($this->row)($invoice);

    Product::query()->findOrFail($invoice->product_id)->forceFill(['name' => 'Other', 'monthly_price' => 5, 'includes' => ['sites' => 1], 'currency' => 'USD', 'active' => false])->save();
    $this->ana->update(['name' => 'Else', 'email' => 'else@example.com']);
    billing(['billing' => false, 'sellerName' => 'Another', 'sellerAddress' => 'Elsewhere', 'taxRate' => 2000, 'taxIncluded' => true, 'numberFormat' => 'X{year}-{number}']);

    expect(($this->row)($invoice))->toBe($before);
});

it('is never edited or deleted, and paid or void is for good', function () {
    $invoice = invoice($this->ana);
    foreach (['total' => 1, 'customer' => ['name' => 'Else'], 'user_id' => user('Ben')->id, 'number' => 'X', 'due_at' => now()] as $column => $value) {
        expect(fn () => $invoice->fresh()->forceFill([$column => $value])->save())->toThrow(LogicException::class, "never edited: {$column}");
    }
    expect(fn () => $invoice->delete())->toThrow(LogicException::class, 'never deleted');

    $invoice->forceFill(['status' => InvoiceStatus::Void])->save();
    expect(fn () => $invoice->fresh()->forceFill(['status' => InvoiceStatus::Open])->save())->toThrow(LogicException::class, 'stays that');
});

it('replaces the one that was still open, of nobody else', function () {
    [$first, $other] = [invoice($this->ana), invoice(user('Ben'))];
    $second = invoice($this->ana);

    expect([$first->fresh()->status, $first->fresh()->number])->toBe([InvoiceStatus::Void, 'INV/2027/0001'])
        ->and($first->fresh()->voided_at)->not->toBeNull()
        ->and([$other->fresh()->status, $second->fresh()->status])->toBe([InvoiceStatus::Open, InvoiceStatus::Open]);
});

it('is not made with billing or plans off, or for what has no price or costs nothing', function (Closure $turn, ?int $price) {
    $open = invoice($this->ana);
    $product = product([], ['monthly_price' => $price]);
    $turn();

    expect(fn () => Invoices::issue($this->ana->id, $product->id, Interval::Month))->toThrow(ValidationException::class)
        ->and(Invoice::query()->count())->toBe(1)->and($open->fresh()->status)->toBe(InvoiceStatus::Open) // It voided nothing.
        ->and(DB::table('saas_sequences')->value('value'))->toEqual(1);
})->with([
    'billing off' => [fn () => billing(['billing' => false]), 100],
    'plans off' => [fn () => rules(['plans' => false]), 100],
    'no price' => [fn () => null, null],
    'free' => [fn () => null, 0],
]);

it('keeps who it is of, and what it is for', function () {
    $invoice = invoice($this->ana);

    expect(fn () => $this->ana->delete())->toThrow(ValidationException::class, 'has invoices')
        ->and(fn () => Product::query()->findOrFail($invoice->product_id)->delete())->toThrow(ValidationException::class, 'can\'t be deleted')
        ->and(Customers::query()->whereKey($this->ana->id)->exists())->toBeTrue();
});
