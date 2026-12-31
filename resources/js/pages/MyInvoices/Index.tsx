import { t } from '@imajiner/admin-sdk';
import { Card, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link } from '@inertiajs/react';
import { columns, type Invoice } from '../../invoices';
import { List, type Listing } from '../../list';

/** `url` is where this page is: an app can put it elsewhere. */
export default function MyInvoicesIndex({ url, invoices }: { url: string; invoices: Listing<Invoice> }) {
    useBreadcrumbs([{ label: t('Invoices') }]);

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Invoices')} />
            <PageHeader title={t('Your invoices')} description={t('Nobody else in your workspaces sees them.')} />
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={invoices} empty={t('No invoices yet.')} columns={[{ label: t('Invoice number'), cell: (row) => <Link href={`${url}/${row.id}`} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.number}</Link> }, ...columns<Invoice>((row) => `${url}/${row.id}`)]} />
            </Card>
        </div>
    );
}
