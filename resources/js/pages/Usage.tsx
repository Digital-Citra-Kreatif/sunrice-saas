import { t } from '@imajiner/admin-sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head } from '@inertiajs/react';
import { List, type Listing } from '../list';

interface Used {
    key: string;
    label: string;
    /** Null is unlimited. */
    limit: number | null;
    total: number;
    inUse: number;
    waiting: Listing<{ id: number | string; title: string; why: string }>;
}

export default function Usage({ usage }: { usage: Used[] }) {
    useBreadcrumbs([{ label: t('Usage') }]);

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Usage')} />
            <PageHeader title={t('Usage')} description={t('What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.')} />
            <div className="saas:grid saas:gap-4 saas:md:grid-cols-2">
                {usage.map(({ key, ...used }) => <Meter key={key} {...used} />)}
            </div>
            {usage.filter(({ waiting }) => waiting.total > 0).map(({ key, label, waiting }) => (
                <Card key={key} className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                    <CardHeader className="saas:pb-5">
                        <CardTitle>{t('Not in use: :things', { things: label })}</CardTitle>
                        <CardDescription>{t('Nothing here is deleted. You can still open and export it.')}</CardDescription>
                    </CardHeader>
                    <List list={waiting} empty={null} columns={[
                        { label: t('Name'), cell: (row) => <span className="saas:font-medium">{row.title}</span> },
                        { label: t('What you can do'), cell: (row) => <span className="saas:whitespace-normal">{row.why}</span> },
                    ]} />
                </Card>
            ))}
        </div>
    );
}

function Meter({ label, limit, total, inUse }: Omit<Used, 'key'>) {
    const share = limit === null ? 0 : limit === 0 ? 100 : Math.min(100, (total / limit) * 100);
    const full = limit !== null && total >= limit;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{label}</CardTitle>
                {total !== inUse && <CardDescription>{t(':used in use, :waiting not in use', { used: inUse, waiting: total - inUse })}</CardDescription>}
            </CardHeader>
            <CardContent className="saas:grid saas:gap-3">
                <p className="saas:text-2xl saas:font-medium saas:tabular-nums">{limit === null ? total : t(':used of :limit', { used: total, limit })}</p>
                {limit === null ? <p className="saas:text-sm saas:text-muted-foreground">{t('No limit')}</p> : (
                    <>
                        <div aria-hidden="true" className="saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted">
                            <div className={`saas:h-full saas:rounded-full ${full ? 'saas:bg-amber-500' : 'saas:bg-foreground/70'}`} style={{ width: `${share}%` }} />
                        </div>
                        <p className="saas:text-sm saas:text-muted-foreground">
                            {!full ? t('Room for :count more', { count: limit - total }) : total > limit ? t('More than your limit. The newest are not in use.') : t('No room for more. Delete one you do not need, or ask us for more room.')}
                        </p>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
