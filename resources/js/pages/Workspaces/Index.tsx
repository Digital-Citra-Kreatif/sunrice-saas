import { adminUrl, t } from '@imajiner/admin-sdk';
import { Card, NothingMatches, PageHeader, SearchInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { List, type Listing } from '../../list';
import { count, counted, State, type Counts } from '../../state';

export interface Workspace { id: number; name: string; owner: { id: number; name: string; email: string }; state: string; active: boolean }

interface Props {
    query: { search: string; state: 'on' | 'off' | null };
    entities: { key: string; label: string }[];
    workspaces: Listing<Workspace & { people: number; usage: Record<string, Counts> }>;
}

export default function WorkspacesIndex({ query, entities, workspaces }: Props) {
    useBreadcrumbs([{ label: t('Workspaces') }]);
    const visit = (change: Partial<Props['query']>) => {
        const next = { ...query, ...change };
        router.get(adminUrl('saas/workspaces'), { ...(next.search && { search: next.search }), ...(next.state && { state: next.state }) }, { preserveState: true, replace: true });
    };

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Workspaces')} />
            <PageHeader title={t('Workspaces')} />
            <div className="saas:flex saas:flex-wrap saas:items-center saas:gap-2">
                <SearchInput value={query.search} onSearch={(search) => visit({ search })} placeholder={t('Search by name or owner…')} />
                <Select value={query.state ?? 'all'} onValueChange={(value: string) => visit({ state: value === 'all' ? null : value as 'on' | 'off' })}>
                    <SelectTrigger className="saas:w-auto saas:min-w-40 saas:max-w-full" aria-label={t('Status')}><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('Status: all')}</SelectItem>
                        <SelectItem value="on">{t('In use')}</SelectItem>
                        <SelectItem value="off">{t('Not in use')}</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={workspaces} empty={query.search || query.state ? <NothingMatches onClear={() => visit({ search: '', state: null })} /> : t('No workspaces yet. Customers make them.')} columns={[
                    { label: t('Workspace'), cell: (row) => <Link href={adminUrl(`saas/workspaces/${row.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.name}</Link> },
                    { label: t('Owner'), name: true, cell: (row) => <>{row.owner.name}<div className="saas:text-xs saas:text-muted-foreground">{row.owner.email !== row.owner.name && row.owner.email}</div></> },
                    { label: t('Members'), number: true, cell: (row) => count(row.people) },
                    ...entities.map((entity) => ({ label: entity.label, number: true, cell: (row: { usage: Record<string, Counts> }) => counted(row.usage[entity.key] ?? { total: 0, inUse: 0 }) })),
                    { label: t('State'), cell: (row) => <State {...row} /> },
                ]} />
            </Card>
        </div>
    );
}
