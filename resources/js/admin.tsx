import { definePlugin } from '@imajiner/admin-sdk';
import '../css/admin.css';
import Access from './pages/Access';
import Billing from './pages/Billing';
import CustomersIndex from './pages/Customers/Index';
import CustomersShow from './pages/Customers/Show';
import Home from './pages/Home';
import InvoicesIndex from './pages/Invoices/Index';
import InvoicesShow from './pages/Invoices/Show';
import Invitation from './pages/Invitation';
import MyInvoicesIndex from './pages/MyInvoices/Index';
import MyInvoicesShow from './pages/MyInvoices/Show';
import MyWorkspacesIndex from './pages/MyWorkspaces/Index';
import MyWorkspacesShow from './pages/MyWorkspaces/Show';
import PaymentsIndex from './pages/Payments/Index';
import PaymentsShow from './pages/Payments/Show';
import Plan from './pages/Plan';
import PlanRules from './pages/PlanRules';
import ProductsEdit from './pages/Products/Edit';
import ProductsIndex from './pages/Products/Index';
import Usage from './pages/Usage';
import WorkspacesIndex from './pages/Workspaces/Index';
import WorkspacesShow from './pages/Workspaces/Show';

definePlugin({
    pages: {
        'Saas/Customers/Index': CustomersIndex,
        'Saas/Customers/Show': CustomersShow,
        'Saas/Products/Index': ProductsIndex,
        'Saas/Products/Edit': ProductsEdit,
        'Saas/Workspaces/Index': WorkspacesIndex,
        'Saas/Workspaces/Show': WorkspacesShow,
        'Saas/Invoices/Index': InvoicesIndex,
        'Saas/Invoices/Show': InvoicesShow,
        'Saas/Payments/Index': PaymentsIndex,
        'Saas/Payments/Show': PaymentsShow,
        'Saas/Access': Access,
        'Saas/PlanRules': PlanRules,
        'Saas/Billing': Billing,

        // Customers
        'Saas/Home': Home,
        'Saas/MyWorkspaces/Index': MyWorkspacesIndex,
        'Saas/MyWorkspaces/Show': MyWorkspacesShow,
        'Saas/Plan': Plan,
        'Saas/MyInvoices/Index': MyInvoicesIndex,
        'Saas/MyInvoices/Show': MyInvoicesShow,
        'Saas/Usage': Usage,
        'Saas/Invitation': Invitation,
    },
});
