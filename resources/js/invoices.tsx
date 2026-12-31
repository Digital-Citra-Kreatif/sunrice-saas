import { adminUrl, t } from '@imajiner/admin-sdk';
import { Badge, Button } from '@imajiner/admin-sdk/ui';
import { Link } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { day } from './form';
import type { Column } from './list';
import { RowMenu } from './row-menu';
import { money } from './state';

/** One line of a list (PHP: Billing\Paper). `state` is the status, and of an open one also "overdue", or "review" while its payment waits for us. */
export interface Invoice {
    id: number; number: string; status: string; state: string; plan: string; interval: string; total: number; currency: string; issued: string; due: string;
}

/** What it is made of. `start` and `end` are of the period, once that is known. `percent` is null without tax. */
export interface Parts {
    start: string | null; end: string | null; renews: boolean; credit: number;
    lines: { name: string; interval: string; amount: number }[]; subtotal: number; tax: number; percent: string | null; taxIncluded: boolean;
}

/** The name of the account, and `on` the invoice when that is another one (PHP: Staff\Words). */
export interface Customer { id: number; name: string; on: string | null }

export function Whose({ customer, link }: { customer: Customer; link: boolean }) {
    return <>{link ? <Link href={adminUrl(`saas/customers/${customer.id}`)} className="saas:underline-offset-4 saas:hover:underline">{customer.name}</Link> : customer.name}{customer.on && ` (${t('on the invoice: :name', { name: customer.on })})`}</>;
}

/** One that waits for a look is work for `staff`. For the customer there is nothing to do then. */
export function InvoiceState({ state, staff = false }: { state: string; staff?: boolean }) {
    switch (state) {
        case 'paid': return <Badge variant="success">{t('Paid')}</Badge>;
        case 'void': return <Badge variant="secondary">{t('Void')}</Badge>;
        case 'overdue': return <Badge variant="destructive">{t('Overdue')}</Badge>;
        case 'review': return staff ? <Badge variant="warning">{t('To review')}</Badge> : <Badge variant="secondary">{t('In review')}</Badge>;
        default: return <Badge variant="warning">{t('Unpaid')}</Badge>;
    }
}

/** The account a payment goes to (PHP: Billing\Payment). */
export interface Account { bank: string; number: string; holder: string; instructions: string }

/** One attempt to pay (PHP: Billing\Paper). */
export interface Attempt { id: number; method: string; day: string; amount: number; currency: string; status: string; refunded: number }

/** For staff. Nobody approves or sends a proof of what Midtrans tells us. */
export function PaymentState({ method, status }: { method: string; status: string }) {
    switch (method === 'midtrans' ? `online ${status}` : status) {
        case 'online paid': return <Badge variant="success">{t('Paid')}</Badge>;
        case 'online failed': return <Badge variant="secondary">{t('Not paid')}</Badge>;
        case 'online pending': return <Badge variant="secondary">{t('Not paid yet')}</Badge>;
        case 'paid': return <Badge variant="success">{t('Approved')}</Badge>;
        case 'online review':
        case 'review': return <Badge variant="warning">{t('To review')}</Badge>;
        case 'online refunded':
        case 'refunded': return <Badge variant="secondary">{t('Refunded')}</Badge>;
        case 'failed': return <Badge variant="secondary">{t('Rejected or replaced')}</Badge>;
        default: return <Badge variant="secondary">{t('No proof yet')}</Badge>;
    }
}

export const wayToPay = (method: string) => (method === 'midtrans' ? 'Midtrans' : t('Bank transfer'));

/** What came of each, the last one first. */
export function Attempts({ list, link }: { list: Attempt[]; link?: (id: number) => string }) {
    return (
        <ul className="saas:divide-y saas:divide-border/60 saas:text-sm">
            {list.map((one) => (
                <li key={one.id} className="saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0">
                    <div>
                        {link ? <Link href={link(one.id)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{money(one.amount, one.currency)}</Link> : <span className="saas:font-medium">{money(one.amount, one.currency)}</span>}
                        <span className="saas:text-muted-foreground"> · {day(one.day)} · {wayToPay(one.method)}</span>
                        {one.refunded > 0 && <div className="saas:text-muted-foreground">{t('Refunded: :amount', { amount: money(one.refunded, one.currency) })}</div>}
                    </div>
                    <PaymentState method={one.method} status={one.status} />
                </li>
            ))}
        </ul>
    );
}

/** Names and what they are, one under the other. */
export function Facts({ facts }: { facts: [string, ReactNode][] }) {
    return (
        <dl className="saas:grid saas:gap-3 saas:text-sm">
            {facts.map(([label, value]) => (
                <div key={label} className="saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4">
                    <dt className="saas:text-muted-foreground">{label}</dt>
                    <dd className="saas:font-medium saas:[overflow-wrap:anywhere]">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export const forWhat = ({ plan, interval }: { plan: string; interval: string }) => `${plan}, ${lasts(interval)}`;
const lasts = (interval: string) => (interval === 'year' ? t('1 year') : t('1 month'));

/** The lines and sums, as on the paper. */
export function Sums({ invoice }: { invoice: Parts & Pick<Invoice, 'total' | 'currency'> }) {
    const { lines, currency, percent, taxIncluded, start, end } = invoice;
    const sum = (label: ReactNode, amount: number, className = '') => (
        <div className={`saas:flex saas:justify-between saas:gap-4 ${className}`}><dt className="saas:min-w-0 saas:[overflow-wrap:anywhere]">{label}</dt><dd className="saas:shrink-0 saas:tabular-nums">{money(amount, currency)}</dd></div>
    );
    const under = (what: string) => <span className="saas:block saas:text-[0.8125rem] saas:font-normal saas:text-muted-foreground">{what}</span>;

    return (
        <dl className="saas:grid saas:gap-3 saas:text-sm">
            {lines.map((line, index) => (
                <Fragment key={index}>
                    {line.interval === 'credit'
                        ? sum(<>{t('Credit for unused days')}{under(t('From invoice :number', { number: line.name }))}</>, line.amount)
                        : sum(<><span className="saas:font-medium">{line.name}</span>{under(lasts(line.interval))}{start && end && under(`${day(start)} – ${day(end)}`)}</>, line.amount)}
                </Fragment>
            ))}
            {percent && (
                <>
                    {sum(taxIncluded ? t('Subtotal before tax') : t('Subtotal'), invoice.subtotal, 'saas:border-t saas:border-border saas:pt-3 saas:text-muted-foreground')}
                    {sum(taxIncluded ? t('Tax :percent (included)', { percent }) : t('Tax :percent', { percent }), invoice.tax, 'saas:text-muted-foreground')}
                </>
            )}
            {sum(t('Total'), invoice.total, 'saas:border-t saas:border-border saas:pt-3 saas:font-semibold')}
        </dl>
    );
}

/** Opens beside the panel: it is a page of its own, that the browser prints or saves as a PDF. */
export function PrintButton({ href, number }: { href: string; number: string }) {
    return <Button variant="outline" asChild><a href={href} target="_blank" rel="noopener"><Printer aria-hidden="true" />{t('Print or PDF')} <span className="saas:sr-only">{number}</span></a></Button>;
}

/** What both lists show, after the number. `page` is where one invoice is. */
export function columns<T extends Invoice>(page: (row: T) => string, staff = false): Column<T>[] {
    return [
        { label: t('Description'), name: true, cell: (row) => <>{row.plan}<div className="saas:text-xs saas:text-muted-foreground">{lasts(row.interval)}</div></> },
        { label: t('Invoice date'), cell: (row) => day(row.issued) },
        { label: t('Due date'), cell: (row) => <span className={row.state === 'overdue' ? 'saas:font-medium saas:text-destructive' : row.state === 'open' ? '' : 'saas:text-muted-foreground'}>{day(row.due)}</span> },
        { label: t('Status'), cell: (row) => <InvoiceState state={row.state} staff={staff} /> },
        { label: t('Total'), number: true, cell: (row) => <span className="saas:font-medium">{money(row.total, row.currency)}</span> },
        { label: t('Actions'), action: true, cell: (row) => <RowMenu of={row.number} items={[{ label: t('Open'), href: page(row) }, { label: t('Print or PDF'), href: `${page(row)}/print`, paper: true }]} /> },
    ];
}
