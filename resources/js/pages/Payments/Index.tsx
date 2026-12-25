import { adminUrl, t } from '@imajiner/admin-sdk';
import { Card, PageHeader, SearchInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { day } from '../../form';
import { forWhat, PaymentState, wayToPay, Whose, type Customer } from '../../invoices';
import { List, type Listing } from '../../list';
import { money } from '../../state';

/** One line (PHP: PaymentsController). `day` is when it last changed. */
export interface Payment { id: number; method: string; invoice: string; plan: string; interval: string; amount: number; currency: string; status: string; refunded: number; day: string }

interface Props {
    query: { search: string; status: string | null };
    payments: Listing<Payment & { customer: Customer }>;
}

export default function PaymentsIndex({ query, payments }: Props) {
    useBreadcrumbs([{ label: t('Payments') }]);
    const visit = (change: Partial<Props['query']>) => {
        const next = { ...query, ...change };
        router.get(adminUrl('saas/payments'), { ...(next.search && { search: next.search }), ...(next.status && { status: next.status }) }, { preserveState: true, replace: true });
    };

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Payments')} />
            <PageHeader title={t('Payments')} description={t('What customers paid. First what you have to look at, the oldest on top.')} />
            <div className="saas:flex saas:flex-wrap saas:items-center saas:gap-2">
                <SearchInput value={query.search} onSearch={(search) => visit({ search })} placeholder={t('Search by number, name or email…')} />
                <Select value={query.status ?? 'all'} onValueChange={(value: string) => visit({ status: value === 'all' ? null : value })}>
                    <SelectTrigger className="saas:w-60" aria-label={t('Status')}><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('All payments')}</SelectItem>
                        <SelectItem value="review">{t('To review')}</SelectItem>
                        <SelectItem value="pending">{t('Not paid yet')}</SelectItem>
                        <SelectItem value="paid">{t('Paid')}</SelectItem>
                        {query.status === 'back' && <SelectItem value="back">{t('Went back at Midtrans')}</SelectItem>}
                        <SelectItem value="refunded">{t('Refunded, all or a part')}</SelectItem>
                        <SelectItem value="failed">{t('Rejected, replaced or not paid')}</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={payments} empty={query.search || query.status ? t('No payment matches this.') : t('No payments yet.')} columns={[
                    {
                        label: t('Invoice'), cell: (row) => (
                            <>
                                <Link href={adminUrl(`saas/payments/${row.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.invoice}</Link>
                                <div className="saas:text-xs saas:whitespace-normal saas:text-muted-foreground"><Whose customer={row.customer} link={false} /></div>
                            </>
                        ),
                    },
                    { label: t('Description'), name: true, cell: forWhat },
                    { label: t('Amount'), cell: (row) => <><span className="saas:tabular-nums">{money(row.amount, row.currency)}</span><div className="saas:text-xs saas:text-muted-foreground">{wayToPay(row.method)}</div></> },
                    { label: t('Changed'), cell: (row) => day(row.day) },
                    { label: t('Status'), cell: (row) => <><PaymentState method={row.method} status={row.status} />{row.refunded > 0 && row.status === 'paid' && <div className="saas:mt-1 saas:text-xs saas:text-muted-foreground">{t('Refunded: :amount', { amount: money(row.refunded, row.currency) })}</div>}</> },
                ]} />
            </Card>
        </div>
    );
}
