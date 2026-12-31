import { t } from '@imajiner/admin-sdk';
import { Badge } from '@imajiner/admin-sdk/ui';

export function State({ active, state }: { active: boolean; state: string }) {
    return <Badge variant={active ? 'success' : 'secondary'} className="saas:max-w-full saas:whitespace-normal">{state}</Badge>;
}

export function planStatus(status: string): string {
    switch (status) {
        case 'active': return t('Active');
        case 'trialing': return t('On trial');
        case 'grace': return t('In grace');
        default: return t('Ended');
    }
}

export function PlanState({ status }: { status: string }) {
    return <Badge variant={status === 'grace' ? 'warning' : status === 'ended' ? 'secondary' : 'success'}>{planStatus(status)}</Badge>;
}

/** A name or an address in the title of a page, however long: on more than one line, and never off the screen. */
export function Whole({ children }: { children: string }) {
    return <span className="saas:whitespace-normal saas:[overflow-wrap:anywhere]">{children}</span>;
}

/** What a plan says about one thing. */
export interface Included { label: string; feature: boolean; value: number | null; monthly?: boolean }

/** "Sites: 10, Custom domain: on" */
export function included(includes: Included[]): string {
    return includes.length === 0 ? t('The same as everyone') : includes.map(({ label, feature, value, monthly }) => `${label}: ${feature ? onOff(value === 1) : amount(value, monthly)}`).join(', ');
}

/** "Rp 1.001.100" in every language: rupiah is grouped as Indonesia does. Another currency follows the panel. PHP: Paper::onScreen(). */
export const money = (price: number, currency: string) => new Intl.NumberFormat(currency === 'IDR' ? 'id' : document.documentElement.lang || undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(price);
/** "5.000" in Indonesian, as money and the assistant write it. */
export const count = (number: number) => new Intl.NumberFormat(document.documentElement.lang || undefined).format(number);
export const amount = (limit: number | null, monthly = false) => (limit === null ? t('Unlimited') : monthly ? t(':count per month', { count: count(limit) }) : count(limit));
export const onOff = (on: boolean) => (on ? t('Enabled') : t('Off'));

export interface Counts { total: number; inUse: number }

/** "5", or "3 of 5 in use". */
export function counted({ total, inUse }: Counts): string {
    return total === inUse ? count(total) : t(':used of :total in use', { used: count(inUse), total: count(total) });
}

export function role(name: string): string {
    switch (name) {
        case 'owner': return t('Owner');
        case 'admin': return t('Workspace admin');
        default: return t('Member');
    }
}
