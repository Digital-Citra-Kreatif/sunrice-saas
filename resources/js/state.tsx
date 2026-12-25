import { t } from '@imajiner/admin-sdk';
import { Badge } from '@imajiner/admin-sdk/ui';

export function State({ active, state }: { active: boolean; state: string }) {
    return <Badge variant={active ? 'success' : 'warning'} className="saas:max-w-full saas:whitespace-normal">{state}</Badge>;
}

/** What a plan says about one thing. */
export interface Included { label: string; feature: boolean; value: number | null; monthly?: boolean }

/** "Sites: 10, Custom domain: on" */
export function included(includes: Included[]): string {
    return includes.length === 0 ? t('The same as everyone') : includes.map(({ label, feature, value, monthly }) => `${label}: ${feature ? onOff(value === 1) : amount(value, monthly)}`).join(', ');
}

export const money = (price: number, currency: string) => new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(price);
/** "5.000" in Indonesian, as money and the assistant write it. */
export const count = (number: number) => new Intl.NumberFormat(document.documentElement.lang || undefined).format(number);
export const amount = (limit: number | null, monthly = false) => (limit === null ? t('Unlimited') : monthly ? t(':count per month', { count: count(limit) }) : count(limit));
export const onOff = (on: boolean) => (on ? t('On') : t('Off'));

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
