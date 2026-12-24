import { adminUrl, t } from '@imajiner/admin-sdk';
import { Card, PageHeader, SearchInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { columns, type Invoice } from '../../invoices';
import { List, type Listing } from '../../list';

interface Row extends Invoice { customer: { id: number; name: string } }

interface Props {
    query: { search: string; status: string | null };
    invoices: Listing<Row>;
    may: { customers: boolean };
}

export default function InvoicesIndex({ query, invoices, may }: Props) {
    useBreadcrumbs([{ label: t('Invoices') }]);
    const visit = (change: Partial<Props['query']>) => {
        const next = { ...query, ...change };
        router.get(adminUrl('saas/invoices'), { ...(next.search && { search: next.search }), ...(next.status && { status: next.status }) }, { preserveState: true, replace: true });
    };

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Invoices')} />
            <PageHeader title={t('Invoices')} description={t('What customers have to pay, and what they paid. An invoice stays as it was issued.')} />
            <div className="saas:flex saas:flex-wrap saas:items-center saas:gap-2">
                <SearchInput value={query.search} onSearch={(search) => visit({ search })} placeholder={t('Search by number, name or email…')} />
                <Select value={query.status ?? 'all'} onValueChange={(value: string) => visit({ status: value === 'all' ? null : value })}>
                    <SelectTrigger className="saas:w-48" aria-label={t('State')}><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('All invoices')}</SelectItem>
                        <SelectItem value="open">{t('To be paid')}</SelectItem>
                        <SelectItem value="paid">{t('Paid')}</SelectItem>
                        <SelectItem value="void">{t('No longer valid')}</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={invoices} empty={query.search || query.status ? t('No invoice matches this.') : t('No invoices yet.')} columns={[
                    {
                        label: t('Number'), cell: (row) => (
                            <>
                                <Link href={adminUrl(`saas/invoices/${row.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.number}</Link>
                                <div className="saas:text-xs saas:text-muted-foreground">
                                    {may.customers ? <Link href={adminUrl(`saas/customers/${row.customer.id}`)} className="saas:underline-offset-4 saas:hover:underline">{row.customer.name}</Link> : row.customer.name}
                                </div>
                            </>
                        ),
                    },
                    ...columns<Row>((row) => adminUrl(`saas/invoices/${row.id}/print`)),
                ]} />
            </Card>
        </div>
    );
}
