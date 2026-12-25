import { definePlugin } from '@imajiner/admin-sdk';
import '../css/admin.css';

definePlugin({
    lazyPages: {
        'Saas/Customers/Index': () => import('./pages/Customers/Index'),
        'Saas/Customers/Show': () => import('./pages/Customers/Show'),
        'Saas/Products/Index': () => import('./pages/Products/Index'),
        'Saas/Products/Edit': () => import('./pages/Products/Edit'),
        'Saas/Workspaces/Index': () => import('./pages/Workspaces/Index'),
        'Saas/Workspaces/Show': () => import('./pages/Workspaces/Show'),
        'Saas/Invoices/Index': () => import('./pages/Invoices/Index'),
        'Saas/Invoices/Show': () => import('./pages/Invoices/Show'),
        'Saas/Payments/Index': () => import('./pages/Payments/Index'),
        'Saas/Payments/Show': () => import('./pages/Payments/Show'),
        'Saas/Access': () => import('./pages/Access'),
        'Saas/PlanRules': () => import('./pages/PlanRules'),
        'Saas/Billing': () => import('./pages/Billing'),

        // Customers
        'Saas/Home': () => import('./pages/Home'),
        'Saas/MyWorkspaces/Index': () => import('./pages/MyWorkspaces/Index'),
        'Saas/MyWorkspaces/Show': () => import('./pages/MyWorkspaces/Show'),
        'Saas/Plan': () => import('./pages/Plan'),
        'Saas/MyInvoices/Index': () => import('./pages/MyInvoices/Index'),
        'Saas/MyInvoices/Show': () => import('./pages/MyInvoices/Show'),
        'Saas/Usage': () => import('./pages/Usage'),
        'Saas/Invitation': () => import('./pages/Invitation'),
    },
});
