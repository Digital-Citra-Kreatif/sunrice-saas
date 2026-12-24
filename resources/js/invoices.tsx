import { adminUrl, t } from '@imajiner/admin-sdk';
import { Badge, Button } from '@imajiner/admin-sdk/ui';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Printer } from 'lucide-react';
import { day } from './form';
import type { Column } from './list';
import { money } from './state';

/** One line of a list (PHP: Billing\Paper). */
export interface Invoice {
    id: number; number: string; status: string; plan: string; interval: string; total: number; currency: string; issued: string; due: string;
}

/** The name of the account, and `on` the invoice when that is another one (PHP: Staff\Words). */
export interface Customer { id: number; name: string; on: string | null }

export function Whose({ customer, link }: { customer: Customer; link: boolean }) {
    return <>{link ? <Link href={adminUrl(`saas/customers/${customer.id}`)} className="saas:underline-offset-4 saas:hover:underline">{customer.name}</Link> : customer.name}{customer.on && ` (${t('on the invoice: :name', { name: customer.on })})`}</>;
}

export function InvoiceState({ status }: { status: string }) {
    switch (status) {
        case 'paid': return <Badge variant="success">{t('Paid')}</Badge>;
        case 'void': return <Badge variant="secondary">{t('No longer valid')}</Badge>;
        default: return <Badge variant="warning">{t('To be paid')}</Badge>;
    }
}

/** The account a payment goes to (PHP: Billing\Payment). */
export interface Account { bank: string; number: string; holder: string; instructions: string }

/** One attempt to pay (PHP: Billing\Paper). */
export interface Attempt { id: number; method: string; day: string; amount: number; currency: string; status: string; refunded: number }

/** `mine`: said to who paid, not to who looks at it. Nobody approves or sends a proof of what Midtrans tells us. */
export function PaymentState({ method, status, mine = false }: { method: string; status: string; mine?: boolean }) {
    switch (method === 'midtrans' ? `online ${status}` : status) {
        case 'online paid': return <Badge variant="success">{t('Paid')}</Badge>;
        case 'online failed': return <Badge variant="secondary">{t('Not paid')}</Badge>;
        case 'online pending': return <Badge variant="outline">{t('Not paid yet')}</Badge>;
        case 'paid': return <Badge variant="success">{t('Approved')}</Badge>;
        case 'online review':
        case 'review': return <Badge variant="warning">{mine ? t('We look at it') : t('To review')}</Badge>;
        case 'online refunded':
        case 'refunded': return <Badge variant="secondary">{t('Paid back')}</Badge>;
        case 'failed': return <Badge variant="secondary">{t('Rejected or replaced')}</Badge>;
        default: return <Badge variant="outline">{t('No proof yet')}</Badge>;
    }
}

export const wayToPay = (method: string) => (method === 'midtrans' ? 'Midtrans' : t('Bank transfer'));

/** What came of each, the last one first. */
export function Attempts({ list, mine, link }: { list: Attempt[]; mine?: boolean; link?: (id: number) => string }) {
    return (
        <ul className="saas:divide-y saas:divide-border/60 saas:text-sm">
            {list.map((one) => (
                <li key={one.id} className="saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0">
                    <div>
                        {link ? <Link href={link(one.id)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{money(one.amount, one.currency)}</Link> : <span className="saas:font-medium">{money(one.amount, one.currency)}</span>}
                        <span className="saas:text-muted-foreground"> · {day(one.day)} · {wayToPay(one.method)}</span>
                        {one.refunded > 0 && <div className="saas:text-muted-foreground">{t('Paid back: :amount', { amount: money(one.refunded, one.currency) })}</div>}
                    </div>
                    <PaymentState method={one.method} status={one.status} mine={mine} />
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

export const forWhat = ({ plan, interval }: { plan: string; interval: string }) => (interval === 'year' ? t(':plan, for a year', { plan }) : t(':plan, for a month', { plan }));

/** Opens beside the panel: it is a page of its own. */
export function PrintButton({ href, number }: { href: string; number: string }) {
    return <Button variant="ghost" size="icon" className="saas:size-8" asChild><a href={href} target="_blank" rel="noopener" aria-label={t('Open :number to read or print', { number })}><Printer /></a></Button>;
}

/** What both lists show, after the number. */
export function columns<T extends Invoice>(print: (row: T) => string): Column<T>[] {
    return [
        { label: t('What it is for'), cell: forWhat },
        { label: t('Total'), cell: (row) => <span className="saas:tabular-nums">{money(row.total, row.currency)}</span> },
        { label: t('Date'), cell: (row) => day(row.issued) },
        { label: t('State'), cell: (row) => <><InvoiceState status={row.status} />{row.status === 'open' && <div className="saas:mt-1 saas:text-xs saas:text-muted-foreground">{t('By :day', { day: day(row.due) })}</div>}</> },
        { label: t('Print'), action: true, cell: (row) => <PrintButton href={print(row)} number={row.number} /> },
    ];
}
