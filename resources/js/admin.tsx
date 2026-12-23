import { definePlugin } from '@imajiner/admin-sdk';
import '../css/admin.css';
import Access from './pages/Access';
import CustomersIndex from './pages/Customers/Index';
import CustomersShow from './pages/Customers/Show';
import WorkspacesIndex from './pages/Workspaces/Index';
import WorkspacesShow from './pages/Workspaces/Show';

definePlugin({
    pages: {
        'Saas/Customers/Index': CustomersIndex,
        'Saas/Customers/Show': CustomersShow,
        'Saas/Workspaces/Index': WorkspacesIndex,
        'Saas/Workspaces/Show': WorkspacesShow,
        'Saas/Access': Access,
    },
});
