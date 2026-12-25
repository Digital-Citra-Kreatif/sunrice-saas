import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Button, Card, CardContent, CardHeader, CardTitle, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Input, PageHeader, useBreadcrumbs,
} from '@imajiner/admin-sdk/ui';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRightLeft, History, Power } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Field, Problem, Reason, useImpact, Warning } from '../../form';
import { List, type Listing } from '../../list';
import { role, State, Whole } from '../../state';
import type { Workspace } from './Index';

interface Item { id: number | string; title: string; state: string; active: boolean; staff: boolean }

interface Props {
    /** `staff`: it was staff who switched it off, so only they can undo it. */
    workspace: Workspace & { staff: boolean };
    people: Listing<{ id: number; name: string; email: string; role: string; invited: boolean }>;
    entities: (Listing<Item> & { key: string; label: string })[];
    may: { switch: boolean; transfer: boolean; customers: boolean; log: boolean };
    self: boolean;
}

/** What is about to be switched: its address, and whether on. */
interface Switching { url: string; name: string; on: boolean; whole: boolean }

export default function WorkspacesShow({ workspace, people, entities, may, self }: Props) {
    useBreadcrumbs([{ label: t('Workspaces'), href: adminUrl('saas/workspaces') }, { label: workspace.name }]);
    const [switching, setSwitching] = useState<Switching | null>(null);
    const [transferring, setTransferring] = useState(false);
    const url = adminUrl(`saas/workspaces/${workspace.id}`);
    const maySwitch = may.switch && !self;

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={workspace.name} />
            <PageHeader title={<Whole>{workspace.name}</Whole>} back={{ href: adminUrl('saas/workspaces'), label: t('Back to workspaces') }}
                menu={[
                    ...(maySwitch ? [{
                        label: workspace.staff ? t('Switch on again') : t('Switch off'), icon: <Power />, destructive: !workspace.staff,
                        onSelect: () => setSwitching({ url: `${url}/switch`, name: workspace.name, on: workspace.staff, whole: true }),
                    }] : []),
                    ...(may.transfer ? [{ label: t('Transfer to someone else'), icon: <ArrowRightLeft />, onSelect: () => setTransferring(true) }] : []),
                    ...(may.log ? [{ label: t('What staff changed'), href: adminUrl(`activity?type=workspace&subject=${workspace.id}`), icon: <History /> }] : []),
                ]}>
                <State {...workspace} />
            </PageHeader>
            {self && may.switch && <Warning>{t('This is your own workspace. A colleague has to switch it, or what is in it, off and on.')}</Warning>}

            <Card>
                <CardHeader><CardTitle>{t('Owner')}</CardTitle></CardHeader>
                <CardContent className="saas:text-sm">
                    {may.customers ? <Link href={adminUrl(`saas/customers/${workspace.owner.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{workspace.owner.name}</Link> : <span className="saas:font-medium">{workspace.owner.name}</span>}
                    {workspace.owner.email !== workspace.owner.name && <div className="saas:text-muted-foreground saas:[overflow-wrap:anywhere]">{workspace.owner.email}</div>}
                </CardContent>
            </Card>

            {entities.map((entity) => (
                <Card key={entity.key} className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                    <CardHeader className="saas:pb-5"><CardTitle>{entity.label}</CardTitle></CardHeader>
                    <List list={entity} empty={t('Nothing here yet.')} columns={[
                        { label: t('Name'), cell: (row) => <span className="saas:font-medium">{row.title}</span> },
                        { label: t('State'), cell: (row) => <State {...row} /> },
                        ...(maySwitch ? [{
                            label: t('Actions'), action: true, cell: (row: Item) => (
                                <Button variant="outline" size="sm" aria-label={`${row.staff ? t('Switch on again') : t('Switch off')}: ${row.title}`}
                                    onClick={() => setSwitching({ url: `${url}/${entity.key}/${row.id}/switch`, name: row.title, on: row.staff, whole: false })}>
                                    {row.staff ? t('Switch on again') : t('Switch off')}
                                </Button>
                            ),
                        }] : []),
                    ]} />
                </Card>
            ))}

            <Card className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                <CardHeader className="saas:pb-5"><CardTitle>{t('Other people')}</CardTitle></CardHeader>
                <List list={people} empty={t('Only the owner is in this workspace.')} columns={[
                    { label: t('Person'), cell: (row) => <><span className="saas:font-medium">{row.name}</span>{row.email !== row.name && <div className="saas:text-xs saas:text-muted-foreground">{row.email}</div>}</> },
                    { label: t('Role'), cell: (row) => row.invited ? t(':role, invited', { role: role(row.role) }) : role(row.role) },
                ]} />
            </Card>

            {switching && <SwitchDialog switching={switching} onClose={() => setSwitching(null)} />}
            {transferring && <TransferDialog workspace={workspace} url={`${url}/transfer`} labels={Object.fromEntries(entities.map((entity) => [entity.key, entity.label]))} onClose={() => setTransferring(false)} />}
        </div>
    );
}

function SwitchDialog({ switching: { url, name, on, whole }, onClose }: { switching: Switching; onClose: () => void }) {
    const form = useForm({ on, reason: '' });
    const save = (event: FormEvent) => {
        event.preventDefault();
        form.post(url, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{on ? t('Switch :name on again?', { name }) : t('Switch :name off?', { name })}</DialogTitle>
                    <DialogDescription>
                        {on ? t('It is in use again as soon as the owner has room for it.')
                            : whole ? t('The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again.')
                                : t('It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again.')}
                        {!on && ' '}{!on && t('This stops only this one: they can make another while they have room. To stop a person, lock their account under Users.')}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="saas:grid saas:gap-4">
                    <Reason value={form.data.reason} onChange={(reason) => form.setData('reason', reason)} error={form.errors.reason} />
                    <Problem message={form.errors.on} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                        <Button type="submit" variant={on ? 'default' : 'destructive'} disabled={form.processing}>{on ? t('Switch on again') : t('Switch off')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function TransferDialog({ workspace, url, labels, onClose }: { workspace: Workspace; url: string; labels: Record<string, string>; onClose: () => void }) {
    const form = useForm({ email: '', reason: '' });
    const errors = form.errors as Record<string, string | undefined>;
    const impact = useImpact(`${url}/impact`, { email: form.data.email }, form.errors);
    const lost = Object.entries(impact ?? {});
    const save = (event: FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({ ...data, confirmed: impact }));
        form.post(url, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('Transfer :name', { name: workspace.name })}</DialogTitle>
                    <DialogDescription>{t('The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.', { owner: workspace.owner.name })} {t('Open invitations for new workspace admins are withdrawn.')}</DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="saas:grid saas:gap-4">
                    <Field id="email" required label={t('Email address of the new owner')} error={errors.email} help={t('Someone with a verified account. They needn\'t be in the workspace yet.')}>
                        <Input id="email" type="email" required value={form.data.email} aria-invalid={errors.email !== undefined} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('email', e.target.value)} />
                    </Field>
                    {lost.length > 0 && (
                        <Warning>{t('They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.', { things: lost.map(([key, count]) => `${labels[key] ?? t('Workspaces')}: ${count}`).join(', ') })}</Warning>
                    )}
                    <Reason value={form.data.reason} onChange={(reason) => form.setData('reason', reason)} error={errors.reason} />
                    <Problem message={errors.confirmed} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                        <Button type="submit" disabled={form.processing || impact === null}>{t('Transfer')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
