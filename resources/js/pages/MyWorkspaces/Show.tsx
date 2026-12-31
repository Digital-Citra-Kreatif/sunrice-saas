import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Input, PageHeader, useBreadcrumbs,
} from '@imajiner/admin-sdk/ui';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { LogOut, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Confirm } from '../../confirm';
import { day, Field, Problem, useFirstWrong, Warning } from '../../form';
import type { Listing } from '../../list';
import { People, type Invitation, type MayWithPeople, type Member, type Person } from '../../people';
import { counted, role, State } from '../../state';
import type { Thing } from '../../things';
import type { Mine } from './Index';

interface Props {
    workspace: Omit<Mine, 'role'>;
    role: string;
    owner: Person;
    people: Listing<Member>;
    /** Null for who may not see them. */
    invitations: Listing<Invitation> | null;
    /** The addresses they invited themselves, still open. */
    invited: string[];
    /** The owner offers it to the one who looks. */
    offer: { by: string; contents: string; until: string } | null;
    things: Thing[];
    may: { rename: boolean; switchOff: boolean; switchOn: boolean; delete: boolean; leave: boolean } & MayWithPeople;
}

type Asking = 'rename' | 'off' | 'delete' | 'leave' | 'take-over' | null;

export default function MyWorkspacesShow({ workspace, role: own, owner, people, invitations, invited, offer, things, may }: Props) {
    useBreadcrumbs([{ label: t('Workspaces'), href: adminUrl('workspaces') }, { label: workspace.name }]);
    const [asking, setAsking] = useState<Asking>(null);
    const [problem, setProblem] = useState<string>();
    const url = adminUrl(`workspaces/${workspace.id}`);
    const close = () => setAsking(null);
    const refused = { preserveScroll: true, onError: (errors: Record<string, string>) => setProblem(Object.values(errors)[0]) };

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={workspace.name} />
            <PageHeader title={workspace.name} back={{ href: adminUrl('workspaces'), label: t('Back to workspaces') }} description={t('You are here as: :role', { role: role(own) })}
                menu={[
                    ...(may.rename ? [{ label: t('Rename'), icon: <Pencil />, onSelect: () => setAsking('rename') }] : []),
                    ...(may.switchOff ? [{ label: t('Switch off'), icon: <Power />, onSelect: () => setAsking('off') }] : []),
                    ...(may.leave ? [{ label: t('Leave'), icon: <LogOut />, onSelect: () => setAsking('leave') }] : []),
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
            {offer && (
                <Card>
                    <CardHeader>
                        <CardTitle>{t(':name offers you this workspace', { name: offer.by })}</CardTitle>
                        <CardDescription>{t('Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.', { contents: offer.contents, day: day(offer.until) })}</CardDescription>
                    </CardHeader>
                    <CardContent><Button onClick={() => setAsking('take-over')}>{t('Take it over')}</Button></CardContent>
                </Card>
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

            <People url={url} workspace={workspace.name} owner={owner} people={people} invitations={invitations} may={may} />

            {asking === 'rename' && <Rename name={workspace.name} url={url} onClose={close} />}
            {asking === 'off' && (
                <Confirm question={t('Switch :name off?', { name: workspace.name })} action={t('Switch off')} onClose={close} send={(options) => router.post(`${url}/switch`, { on: false }, options)}>
                    {t('The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.')}
                </Confirm>
            )}
            {asking === 'leave' && (
                <Confirm question={t('Leave :name?', { name: workspace.name })} action={t('Leave')} onClose={close} send={(options) => router.post(`${url}/leave`, {}, options)}>
                    {t('You can no longer open it, and what you made stays there. To come back, somebody has to invite you again.')}
                    {invited.length > 0 && ` ${t('Open invitations you sent are withdrawn: :emails.', { emails: invited.join(', ') })}`}
                </Confirm>
            )}
            {asking === 'take-over' && (
                <Confirm question={t('Take over :name?', { name: workspace.name })} action={t('Take it over')} onClose={close} send={(options) => router.post(`${url}/take-over`, {}, options)}>
                    {t('You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.', { name: owner.name })}
                </Confirm>
            )}
            {asking === 'delete' && (
                <Confirm question={t('Delete :name?', { name: workspace.name })} action={t('Delete')} destructive onClose={close} send={(options) => router.delete(url, options)}>
                    {t('Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.')}
                </Confirm>
            )}
        </div>
    );
}

function Rename({ name, url, onClose }: { name: string; url: string; onClose: () => void }) {
    const form = useForm({ name });
    useFirstWrong(form.errors);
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
                <form noValidate onSubmit={save} className="saas:grid saas:gap-4">
                    <Field id="name" required label={t('Name')} error={form.errors.name}>
                        {(control) => <Input {...control} maxLength={255} value={form.data.name} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('name', e.target.value)} />}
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
