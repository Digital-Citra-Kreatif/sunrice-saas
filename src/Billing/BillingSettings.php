<?php

declare(strict_types=1);

namespace Sunrice\Saas\Billing;

use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Settings\Settings;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Readiness;

/**
 * What staff decide about invoices: Settings → Billing. An invoice has a copy
 * of it, so a change is for new ones only.
 *
 * @internal
 */
final class BillingSettings extends Settings
{
    /** Off: no new invoices. Those there are stay, and can be read. */
    public bool $billing = false;

    /** When it was last turned on, in seconds. Nobody could renew before that, so a paid plan that was over by then is not held against anybody. */
    public ?int $resumedAt = null;

    /** How long somebody has to pay a new invoice, the last day in full. */
    public int $daysToPay = 7;

    /** Who hears by mail of each payment that waits for staff. Nobody when it is empty. */
    public string $proofEmail = '';

    /** Who sells. It is on every invoice, and billing can't be on without it. The tax number only when there is tax. */
    public string $sellerName = '';

    public string $sellerAddress = '';

    public string $sellerTaxNumber = '';

    public string $sellerEmail = '';

    /** Whether customers can pay by transfer. Off: not offered. Who was told where to transfer still can, and staff look at it. */
    public bool $bankTransfer = false;

    /** Where to. A payment has a copy, so who was told one account isn't shown another. */
    public string $bankName = '';

    public string $bankNumber = '';

    public string $bankHolder = '';

    /** What else to know, such as another bank. */
    public string $bankInstructions = '';

    /** Whether customers can pay through Midtrans. It needs a key in the config. Off: not offered. Who has a page to pay on still can, and it counts. */
    public bool $midtrans = false;

    /** In hundredths of a percent: 1100 is 11%. */
    public int $taxRate = 0;

    /** Whether the price of a plan has the tax in it. Else it is added. */
    public bool $taxIncluded = false;

    public string $numberFormat = 'INV/{year}/{number}';

    /** With zeros in front up to so many digits. */
    public int $numberDigits = 4;

    /** Whether counting starts again with a new year. */
    public bool $numberYearly = true;

    public static function key(): string
    {
        return 'saas_billing';
    }

    public static function form(Form $form): Form
    {
        return $form;
    }

    /** Whether invoices are made now. What they are for needs plans. */
    public static function isOn(): bool
    {
        return app(self::class)->billing && app(PlanSettings::class)->plans && Readiness::hasInvoices();
    }
}
