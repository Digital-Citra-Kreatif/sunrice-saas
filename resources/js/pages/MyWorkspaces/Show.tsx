import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Button, Card, CardHeader, CardTitle, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Input, PageHeader, useBreadcrumbs,
} from '@imajiner/admin-sdk/ui';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Field, Problem, Warning } from '../../form';
import { List, type Listing } from '../../list';
import { counted, role, State } from '../../state';
import type { Thing } from '../../things';
import type { Mine } from './Index';

interface Person { name: string; email: string | null; role: string; you: boolean }

interface Props {
    workspace: Omit<Mine, 'role'>;
    role: string;
    owner: Person;
    people: Listing<Person & { id: number }>;
    things: Thing[];
    may: { rename: boolean; switchOff: boolean; switchOn: boolean; delete: boolean };
}

type Asking = 'rename' | 'off' | 'delete' | null;

export default function MyWorkspacesShow({ workspace, role: own, owner, people, things, may }: Props) {
    useBreadcrumbs([{ label: t('Workspaces'), href: adminUrl('workspaces') }, { label: workspace.name }]);
    const [asking, setAsking] = useState<Asking>(null);
    const [problem, setProblem] = useState<string>();
    const url = adminUrl(`workspaces/${workspace.id}`);
    const close = () => setAsking(null);
    const refused = { preserveScroll: true, onError: (errors: Record<string, string>) => setProblem(Object.values(errors)[0]) };
    // The owner is first, on the first page.
    const all = { ...people, rows: people.page === 1 ? [{ id: 0, ...owner }, ...people.rows] : people.rows, total: people.total + 1 };

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={workspace.name} />
            <PageHeader title={workspace.name} back={{ href: adminUrl('workspaces'), label: t('Back to workspaces') }} description={t('You are here as: :role', { role: role(own) })}
                menu={[
                    ...(may.rename ? [{ label: t('Rename'), icon: <Pencil />, onSelect: () => setAsking('rename') }] : []),
                    ...(may.switchOff ? [{ label: t('Switch off'), icon: <Power />, onSelect: () => setAsking('off') }] : []),
                    ...(may.delete ? [{ label: t('Delete'), icon: <Trash2 />, destructive: true, onSelect: () => setAsking('delete') }] : []),
                ]}>
                {!workspace.active && <State {...workspace} />}
            </PageHeader>

            {workspace.why && (
                <Warning>
                    <p>{workspace.why} {t('Until then everything here can be seen, exported and deleted, but not changed.')}</p>
                    {may.switchOn && <Button size="sm" className="saas:mt-3" onClick={() => router.post(`${url}/switch`, { on: true }, refused)}>{t('Switch on')}</Button>}
                </Warning>
            )}
            <Problem message={problem} />

            {things.length > 0 && (
                <Card className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                    <CardHeader className="saas:pb-5"><CardTitle>{t('What is in it')}</CardTitle></CardHeader>
                    <ul className="saas:divide-y saas:divide-border saas:border-t saas:border-border">
                        {things.map((thing) => (
                            <li key={thing.key} className="saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm">
                                <span className="saas:min-w-0 saas:flex-1">
                                    <span className="saas:block saas:font-medium">{thing.label}</span>
                                    <span className="saas:text-muted-foreground">{thing.total === 0 ? t('Nothing here yet.') : counted(thing)}</span>
                                </span>
                                {thing.list && thing.total > 0 && <Button variant="outline" size="sm" asChild><Link href={thing.list}>{t('Open')}</Link></Button>}
                                {thing.create && <Button variant="outline" size="sm" asChild><Link href={thing.create}><Plus aria-hidden="true" />{t('Add')}</Link></Button>}
                            </li>
                        ))}
                    </ul>
                </Card>
            )}

            <Card className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                <CardHeader className="saas:pb-5"><CardTitle>{t('People')}</CardTitle></CardHeader>
                <List list={all} empty={null} columns={[
                    { label: t('Person'), cell: (row) => <Who {...row} /> },
                    { label: t('Role'), cell: (row) => role(row.role) },
                ]} />
            </Card>

            {asking === 'rename' && <Rename name={workspace.name} url={url} onClose={close} />}
            {asking === 'off' && (
                <Confirm title={t('Switch :name off?', { name: workspace.name })} action={t('Switch off')} onClose={close} send={(options) => router.post(`${url}/switch`, { on: false }, options)}>
                    {t('The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.')}
                </Confirm>
            )}
            {asking === 'delete' && (
                <Confirm title={t('Delete :name?', { name: workspace.name })} action={t('Delete')} destructive onClose={close} send={(options) => router.delete(url, options)}>
                    {t('Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.')}
                </Confirm>
            )}
        </div>
    );
}

function Who({ name, email, you }: Person) {
    return (
        <>
            <span className="saas:font-medium">{name}</span>{you && <span className="saas:text-muted-foreground"> ({t('you')})</span>}
            {email && email !== name && <div className="saas:text-xs saas:text-muted-foreground">{email}</div>}
        </>
    );
}

function Rename({ name, url, onClose }: { name: string; url: string; onClose: () => void }) {
    const form = useForm({ name });
    const save = (event: FormEvent) => {
        event.preventDefault();
        form.put(url, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('Rename the workspace')}</DialogTitle>
                    <DialogDescription>{t('Everyone in it sees the new name. Links to it keep working.')}</DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="saas:grid saas:gap-4">
                    <Field id="name" label={t('Name')} error={form.errors.name}>
                        <Input id="name" required maxLength={255} value={form.data.name} aria-invalid={form.errors.name !== undefined} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('name', e.target.value)} />
                    </Field>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                        <Button type="submit" disabled={form.processing}>{t('Save')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface Sending { preserveScroll: boolean; onSuccess: () => void; onError: (errors: Record<string, string>) => void; onFinish: () => void }

/** Asks first, and says in the same place why it was refused. */
export function Confirm({ title, action, destructive = false, onClose, send, children }: { title: string; action: string; destructive?: boolean; onClose: () => void; send: (options: Sending) => void; children: ReactNode }) {
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState<string>();
    const go = () => {
        setBusy(true);
        send({ preserveScroll: true, onSuccess: onClose, onError: (errors) => setProblem(Object.values(errors)[0]), onFinish: () => setBusy(false) });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{children}</DialogDescription>
                </DialogHeader>
                <Problem message={problem} />
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                    <Button type="button" variant={destructive ? 'destructive' : 'default'} disabled={busy} onClick={go}>{action}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
