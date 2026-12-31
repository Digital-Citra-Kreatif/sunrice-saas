import { adminUrl, t } from '@imajiner/admin-sdk';
import { Badge, Card, NothingMatches, PageHeader, SearchInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { List, type Listing } from '../../list';
import { count, counted, PlanState, planStatus, type Counts } from '../../state';

interface Customer { id: number; name: string; email: string; workspaces: number; usage: Record<string, Counts>; own: boolean; plan: string | null; status: string | null }

/** What the filter can show: those of a decision of staff, those of a plan that stays, or by the status of their plan. */
const shows = ['own', 'held', 'active', 'trialing', 'grace', 'ended'] as const;
type Show = (typeof shows)[number];

interface Props {
    query: { search: string; show: Show | null };
    /** Whether paid plans wait now, because nobody can pay. */
    holds: boolean;
    entities: { key: string; label: string }[];
    customers: Listing<Customer>;
}

export default function CustomersIndex({ query, holds, entities, customers }: Props) {
    useBreadcrumbs([{ label: t('Customers') }]);
    const visit = (change: Partial<Props['query']>) => {
        const next = { ...query, ...change };
        router.get(adminUrl('saas/customers'), { ...(next.search && { search: next.search }), ...(next.show && { show: next.show }) }, { preserveState: true, replace: true });
    };

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Customers')} />
            <PageHeader title={t('Customers')} />
            <div className="saas:flex saas:flex-wrap saas:items-center saas:gap-2">
                <SearchInput value={query.search} onSearch={(search) => visit({ search })} placeholder={t('Search by name or email…')} />
                <Select value={query.show ?? 'all'} onValueChange={(value: string) => visit({ show: shows.find((show) => show === value) ?? null })}>
                    <SelectTrigger className="saas:w-auto saas:min-w-40 saas:max-w-full" aria-label={t('Plan')}><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('Plan: all')}</SelectItem>
                        {(['active', 'trialing', 'grace', 'ended'] as const).map((status) => <SelectItem key={status} value={status}>{t('Plan: :status', { status: planStatus(status) })}</SelectItem>)}
                        <SelectItem value="own">{t('With limits set by staff')}</SelectItem>
                        {(holds || query.show === 'held') && <SelectItem value="held">{t('Paid plan is over, but stays')}</SelectItem>}
                    </SelectContent>
                </Select>
            </div>
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={customers} empty={query.search || query.show ? <NothingMatches onClear={() => visit({ search: '', show: null })} /> : t('No customers yet. They appear here once they have an account.')} columns={[
                    {
                        label: t('Customer'), cell: (row) => (
                            <>
                                <Link href={adminUrl(`saas/customers/${row.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.name}</Link>
                                {row.email !== row.name && <div className="saas:text-xs saas:text-muted-foreground">{row.email}</div>}
                            </>
                        ),
                    },
                    { label: t('Plan'), name: true, cell: (row) => row.plan ?? <span className="saas:text-muted-foreground">—</span> },
                    { label: t('Status of the plan'), cell: (row) => (row.status ? <PlanState status={row.status} /> : <span className="saas:text-muted-foreground">—</span>) },
                    { label: t('Workspaces they own'), number: true, cell: (row) => count(row.workspaces) },
                    ...entities.map((entity) => ({ label: entity.label, number: true, cell: (row: Customer) => counted(row.usage[entity.key] ?? { total: 0, inUse: 0 }) })),
                    { label: t('Limits'), cell: (row) => row.own ? <Badge variant="outline">{t('Set by staff')}</Badge> : <span className="saas:text-muted-foreground">{row.status && row.status !== 'ended' ? t('By their plan') : t('Same as everyone')}</span> },
                ]} />
            </Card>
        </div>
    );
}
