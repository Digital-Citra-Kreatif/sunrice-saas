import { t } from '@imajiner/admin-sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link } from '@inertiajs/react';
import { day } from '../form';
import { List, type Listing } from '../list';
import { amount, count } from '../state';

interface Used {
    key: string;
    label: string;
    /** Null is unlimited. */
    limit: number | null;
    total: number;
    inUse: number;
    waiting: Listing<{ id: number | string; title: string; why: string }>;
}

/** So much a month. `again`: the day a new month begins. */
interface Monthly { key: string; label: string; limit: number | null; used: number; again: string }

/** `plans`: where they can buy a larger one, null while there is nothing to buy. */
export default function Usage({ usage, amounts, plans }: { usage: Used[]; amounts: Monthly[]; plans: string | null }) {
    useBreadcrumbs([{ label: t('Usage') }]);

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Usage')} />
            <PageHeader title={t('Usage')} description={t('What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.')} />
            <div className="saas:grid saas:gap-4 saas:md:grid-cols-2">
                {usage.map(({ key, ...used }) => <Meter key={key} plans={plans} {...used} />)}
                {amounts.map(({ key, ...used }) => <MonthMeter key={key} {...used} />)}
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

function Meter({ label, limit, total, inUse, plans }: Omit<Used, 'key'> & { plans: string | null }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{label}</CardTitle>
                {total !== inUse && <CardDescription>{t(':used in use, :waiting not in use', { used: count(inUse), waiting: count(total - inUse) })}</CardDescription>}
            </CardHeader>
            <CardContent className="saas:grid saas:gap-3">
                <Bar label={label} used={total} limit={limit} />
                <p className="saas:text-sm saas:text-muted-foreground">
                    {limit === null ? t('No limit') : total < limit ? t('Room for :count more', { count: count(limit - total) }) : total > limit ? t('More than your limit. The newest are not in use.') : plans === null ? t('No room for more. Delete one you do not need, or ask us for more room.') : <>{t('No room for more. Delete one you do not need, or upgrade your plan.')} <Link href={plans} className="saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4">{t('See the plans')}</Link></>}
                </p>
            </CardContent>
        </Card>
    );
}

function MonthMeter({ label, limit, used, again }: Omit<Monthly, 'key'>) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{label}</CardTitle>
                {limit !== 0 && <CardDescription>{amount(limit, true)}</CardDescription>}
            </CardHeader>
            <CardContent className="saas:grid saas:gap-3">
                {limit !== 0 && <Bar label={label} used={used} limit={limit} />}
                <p className="saas:text-sm saas:text-muted-foreground">
                    {limit === null ? t('Used this month') : limit === 0 ? t('What you have now does not include this.') : used < limit ? t(':count left this month. It starts again on :day.', { count: count(limit - used), day: day(again) }) : t('Used up for this month. It starts again on :day.', { day: day(again) })}
                </p>
            </CardContent>
        </Card>
    );
}

/** "3 of 5", with a bar that is amber when it is nearly full, and red when it is. Without a limit only the number. */
function Bar({ label, used, limit }: { label: string; used: number; limit: number | null }) {
    const share = limit === null ? 0 : used >= limit ? 100 : (used / limit) * 100;
    const said = limit === null ? count(used) : t(':used of :limit', { used: count(used), limit: count(limit) });

    return (
        <>
            <p className="saas:text-2xl saas:font-medium saas:tabular-nums">{said}</p>
            {limit !== null && (
                <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(used, limit)} aria-valuetext={said} className="saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted">
                    <div className={`saas:h-full saas:rounded-full ${share === 100 ? 'saas:bg-destructive' : share >= 80 ? 'saas:bg-amber-500' : 'saas:bg-primary'}`} style={{ width: `${share}%` }} />
                </div>
            )}
        </>
    );
}
