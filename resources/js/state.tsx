import { t } from '@imajiner/admin-sdk';
import { Badge } from '@imajiner/admin-sdk/ui';

export function State({ active, state }: { active: boolean; state: string }) {
    return <Badge variant={active ? 'success' : 'warning'} className="saas:max-w-full saas:whitespace-normal">{state}</Badge>;
}

export interface Counts { total: number; inUse: number }

/** "5", or "3 of 5 in use". */
export function counted({ total, inUse }: Counts): string {
    return total === inUse ? String(total) : t(':used of :total in use', { used: inUse, total });
}

export function role(name: string): string {
    switch (name) {
        case 'owner': return t('Owner');
        case 'admin': return t('Workspace admin');
        default: return t('Member');
    }
}
