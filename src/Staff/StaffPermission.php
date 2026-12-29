<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Auth\Access\Authorizable;
use Sunrice\Admin\Permissions\Permission;

/**
 * What staff may do for customers. Each opens only its own part, and none
 * is given to a role by itself: only super admins start with them.
 *
 * @internal
 */
enum StaffPermission: string
{
    case ViewCustomers = 'saas.customers.view';
    case Override = 'saas.customers.overrides';
    case Plan = 'saas.customers.plan';
    case Dates = 'saas.customers.dates';
    case Status = 'saas.customers.status';
    case Grace = 'saas.customers.grace';
    case ViewWorkspaces = 'saas.workspaces.view';
    case SwitchWorkspaces = 'saas.workspaces.update';
    case Transfer = 'saas.workspaces.transfer';
    case ViewProducts = 'saas.products.view';
    case CreateProducts = 'saas.products.create';
    case UpdateProducts = 'saas.products.update';
    case DeleteProducts = 'saas.products.delete';
    case ViewInvoices = 'saas.invoices.view';
    case CreateInvoices = 'saas.invoices.create';
    case MarkPaid = 'saas.invoices.paid';
    case VoidInvoices = 'saas.invoices.void';
    case ViewPayments = 'saas.payments.view';
    case ReviewPayments = 'saas.payments.review';
    case Refund = 'saas.payments.refund';
    case Access = 'saas.settings.access';
    case PlanRules = 'saas.settings.plans';
    case Billing = 'saas.settings.billing';

    /** The days of grace are kept with the limits of a customer, and are not for everyone who may change those. */
    public static function forOverride(mixed $key): self
    {
        return $key === 'grace_days' ? self::Grace : self::Override;
    }

    /** @param  'plan'|'status'|'dates'  $what  of a customer's plan */
    public static function forPlan(string $what): self
    {
        return match ($what) {
            'plan' => self::Plan,
            'status' => self::Status,
            'dates' => self::Dates,
        };
    }

    public function isFor(mixed $staff): bool
    {
        return $staff instanceof Authorizable && $staff->can($this->value);
    }

    public function require(mixed $staff): void
    {
        $this->isFor($staff) || throw new AuthorizationException;
    }

    /** @return list<Permission> */
    public static function all(): array
    {
        return [
            Permission::make(self::ViewCustomers->value, 'View customers', 'SaaS'),
            Permission::make(self::Override->value, 'Change the limits and features of one customer', 'SaaS')->short('Limits of a customer'),
            Permission::make(self::Plan->value, 'Give a customer a plan, or another one', 'SaaS')->short('Plan of a customer'),
            Permission::make(self::Dates->value, 'Change when the plan of a customer ends', 'SaaS')->short('End date'),
            Permission::make(self::Status->value, 'End the plan of a customer, or start its next period', 'SaaS')->short('Status of a plan'),
            Permission::make(self::Grace->value, 'Change how many days of grace a customer gets', 'SaaS')->short('Days of grace'),
            Permission::make(self::ViewWorkspaces->value, 'View workspaces', 'SaaS'),
            Permission::make(self::SwitchWorkspaces->value, 'Switch workspaces, and what is in them, off and on', 'SaaS')->short('Switch off and on'),
            Permission::make(self::Transfer->value, 'Give a workspace to another owner', 'SaaS')->short('Transfer'),
            Permission::make(self::ViewProducts->value, 'View plans', 'SaaS'),
            Permission::make(self::CreateProducts->value, 'Make plans, and with that decide what customers can take and for what price', 'SaaS')->short('Make plans'),
            Permission::make(self::UpdateProducts->value, 'Change plans, and with that decide what customers can take and for what price', 'SaaS')->short('Change plans'),
            Permission::make(self::DeleteProducts->value, 'Delete plans nobody ever had or chose', 'SaaS')->short('Delete plans'),
            Permission::make(self::ViewInvoices->value, 'View and print the invoices of all customers', 'SaaS')->short('View invoices'),
            Permission::make(self::CreateInvoices->value, 'Make an invoice for a customer', 'SaaS')->short('Make invoices'),
            Permission::make(self::MarkPaid->value, 'Mark invoices paid after verifying a bank transfer without a proof', 'SaaS')->short('Mark invoices paid'),
            Permission::make(self::VoidInvoices->value, 'Make an invoice void that nobody has paid', 'SaaS')->short('Void invoices'),
            Permission::make(self::ViewPayments->value, 'View payments and their proofs', 'SaaS')->short('View payments'),
            Permission::make(self::ReviewPayments->value, 'Approve and reject payments, and with that give customers what they paid for', 'SaaS')->short('Review payments'),
            Permission::make(self::Refund->value, 'Record that money went back to a customer, and end what it paid for', 'SaaS')->short('Record refunds'),
            Permission::make(self::Access->value, 'Change what all customers may have', 'SaaS')->short('Access settings'),
            Permission::make(self::PlanRules->value, 'Turn plans and trials on and off, and change the days of grace and of the reminders', 'SaaS')->short('Plan rules'),
            Permission::make(self::Billing->value, 'Turn billing on and off, and change the bank account, the seller, the tax and the invoice number', 'SaaS')->short('Billing'),
        ];
    }
}
