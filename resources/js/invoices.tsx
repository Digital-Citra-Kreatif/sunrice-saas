import { t } from '@imajiner/admin-sdk';
import { Badge, Button } from '@imajiner/admin-sdk/ui';
import type { ReactNode } from 'react';
import { Printer } from 'lucide-react';
import { day } from './form';
import type { Column } from './list';
import { money } from './state';

/** One line of a list (PHP: Billing\Paper). */
export interface Invoice {
    id: number; number: string; status: string; plan: string; interval: string; total: number; currency: string; issued: string; due: string;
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

export function PaymentState({ status }: { status: string }) {
    switch (status) {
        case 'paid': return <Badge variant="success">{t('Approved')}</Badge>;
        case 'review': return <Badge variant="warning">{t('To review')}</Badge>;
        case 'failed': return <Badge variant="secondary">{t('Rejected or replaced')}</Badge>;
        default: return <Badge variant="outline">{t('No proof yet')}</Badge>;
    }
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
