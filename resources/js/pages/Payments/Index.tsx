import { adminUrl, t } from '@imajiner/admin-sdk';
import { Card, NothingMatches, PageHeader, SearchInput, Tabs, TabsList, TabsTrigger, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { day } from '../../form';
import { forWhat, PaymentState, wayToPay, Whose, type Customer } from '../../invoices';
import { List, type Listing } from '../../list';
import { count, money } from '../../state';

/** One line (PHP: PaymentsController). `day` is when it last changed. */
export interface Payment { id: number; method: string; invoice: string; plan: string; interval: string; amount: number; currency: string; status: string; refunded: number; day: string }

interface Props {
    query: { search: string; status: string | null };
    counts: Record<string, number>;
    payments: Listing<Payment & { customer: Customer }>;
}

export default function PaymentsIndex({ query, payments, counts }: Props) {
    useBreadcrumbs([{ label: t('Payments') }]);
    const visit = (change: Partial<Props['query']>) => {
        const next = { ...query, ...change };
        router.get(adminUrl('saas/payments'), { ...(next.search && { search: next.search }), ...(next.status && { status: next.status }) }, { preserveState: true, replace: true });
    };

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Payments')} />
            <PageHeader title={t('Payments')} />
            <Tabs value={query.status ?? 'all'} onValueChange={(value: string) => visit({ status: value === 'all' ? null : value })}>
                <TabsList className="saas:h-auto saas:max-w-full saas:flex-wrap saas:justify-start" aria-label={t('Status')}>
                    {Object.entries({
                        all: t('Payment activity'), review: t('To review'), pending: t('Not paid yet'), paid: t('Paid'),
                        refunded: t('Refunds'), failed: t('Failed'),
                        ...(counts.back || query.status === 'back' ? { back: t('Went back at Midtrans') } : {}),
                    }).map(([value, label]) => (
                        <TabsTrigger key={value} value={value}>{label}<span className="saas:tabular-nums saas:text-muted-foreground">{count(counts[value] ?? 0)}</span></TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
            <div>
                <SearchInput value={query.search} onSearch={(search) => visit({ search })} placeholder={t('Search by number, name or email…')} />
            </div>
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={payments} empty={query.search || query.status ? <NothingMatches onClear={() => visit({ search: '', status: null })} /> : t('No payments yet.')} columns={[
                    {
                        label: t('Invoice'), cell: (row) => (
                            <>
                                <Link href={adminUrl(`saas/payments/${row.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.invoice}</Link>
                                <div className="saas:text-xs saas:whitespace-normal saas:text-muted-foreground"><Whose customer={row.customer} link={false} /></div>
                            </>
                        ),
                    },
                    { label: t('Description'), name: true, cell: forWhat },
                    { label: t('Amount'), number: true, cell: (row) => <>{money(row.amount, row.currency)}<div className="saas:text-xs saas:text-muted-foreground">{wayToPay(row.method)}</div></> },
                    { label: t('Changed'), cell: (row) => day(row.day) },
                    { label: t('Status'), cell: (row) => <><PaymentState method={row.method} status={row.status} />{row.refunded > 0 && row.status === 'paid' && <div className="saas:mt-1 saas:text-xs saas:text-muted-foreground">{t('Refunded: :amount', { amount: money(row.refunded, row.currency) })}</div>}</> },
                ]} />
            </Card>
        </div>
    );
}
