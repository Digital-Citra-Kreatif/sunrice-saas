import { t } from '@imajiner/admin-sdk';
import {
    Badge, Button, Card, CardDescription, CardHeader, CardTitle, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@imajiner/admin-sdk/ui';
import { router, useForm } from '@inertiajs/react';
import { Ellipsis, UserPlus } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Confirm } from './confirm';
import { day, Field } from './form';
import { List, type Listing } from './list';
import { role } from './state';

export interface Person { name: string; email: string | null; role: string; you: boolean }

/** Someone in it who isn't the owner, and what the one who looks may do about them. */
export interface Member extends Person { id: number; /** Who invited them, for who sees addresses. */ by: string | null; promote: boolean; demote: boolean; remove: boolean; offered: boolean; /** The addresses they invited, still open. */ invited: string[] }

export interface Invitation { id: number; email: string; role: string; by: string; until: string; expired: boolean; remove: boolean }

export interface MayWithPeople { invite: boolean; inviteAdmin: boolean; offer: boolean }

interface Props { url: string; workspace: string; owner: Person; people: Listing<Member>; invitations: Listing<Invitation> | null; may: MayWithPeople }

type Asking = { what: 'invite'; email?: string; role?: string } | { what: 'remove' | 'promote' | 'demote' | 'offer' | 'withdraw'; who: Member } | { what: 'revoke'; invitation: Invitation } | null;

export function People({ url, workspace, owner, people, invitations, may }: Props) {
    const [asking, setAsking] = useState<Asking>(null);
    const close = () => setAsking(null);
    const nothing = { by: null, promote: false, demote: false, remove: false, offered: false, invited: [] };
    // The owner is first, on the first page.
    const all: Listing<Member> = { ...people, rows: people.page === 1 ? [{ id: 0, ...owner, ...nothing }, ...people.rows] : people.rows, total: people.total + 1 };
    const actions = (who: Member) => [
        ...(who.promote ? [{ label: t('Make workspace admin'), what: 'promote' as const }] : []),
        ...(who.demote ? [{ label: t('Make member'), what: 'demote' as const }] : []),
        ...(who.offered ? [{ label: t('Withdraw the offer'), what: 'withdraw' as const }] : may.offer && who.id > 0 ? [{ label: t('Offer the workspace'), what: 'offer' as const }] : []),
        ...(who.remove ? [{ label: t('Remove from the workspace'), what: 'remove' as const }] : []),
    ];
    const managed = all.rows.some((who) => actions(who).length > 0);

    return (
        <>
            <Card className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                <CardHeader className="saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5">
                    <CardTitle>{t('People')}</CardTitle>
                    {may.invite && <Button size="sm" onClick={() => setAsking({ what: 'invite' })}><UserPlus aria-hidden="true" />{t('Invite someone')}</Button>}
                </CardHeader>
                <List list={all} empty={null} columns={[
                    { label: t('Person'), cell: (who) => <><Who {...who} />{who.by && <div className="saas:text-xs saas:text-muted-foreground">{t('Invited by :name', { name: who.by })}</div>}</> },
                    { label: t('Role'), cell: (who) => <span className="saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2">{role(who.role)}{who.offered && <Badge variant="secondary">{t('Workspace offered')}</Badge>}</span> },
                    ...(managed ? [{
                        label: t('Actions'), action: true, cell: (who: Member) => actions(who).length > 0 && (
                            <Menu of={who.name} items={actions(who).map(({ label, what }) => ({ label, destructive: what === 'remove', onSelect: () => setAsking({ what, who }) }))} />
                        ),
                    }] : []),
                ]} />
            </Card>

            {invitations !== null && invitations.total > 0 && (
                <Card className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                    <CardHeader className="saas:pb-5">
                        <CardTitle>{t('Invitations')}</CardTitle>
                        <CardDescription>{t('Sent, and not accepted yet.')}</CardDescription>
                    </CardHeader>
                    <List list={invitations} empty={null} columns={[
                        { label: t('Email address'), cell: (row) => <span className="saas:font-medium">{row.email}</span> },
                        { label: t('Role'), cell: (row) => role(row.role) },
                        { label: t('Invited by'), cell: (row) => row.by },
                        { label: t('Works until'), cell: (row) => row.expired ? <Badge variant="warning">{t('Expired')}</Badge> : day(row.until) },
                        {
                            label: t('Actions'), action: true, cell: (row) => (
                                row.remove && <Menu of={row.email} items={[
                                    ...(may.invite ? [{ label: t('Send again'), onSelect: () => setAsking({ what: 'invite', email: row.email, role: row.role }) }] : []),
                                    { label: t('Withdraw'), destructive: true, onSelect: () => setAsking({ what: 'revoke', invitation: row }) },
                                ]} />
                            ),
                        },
                    ]} />
                </Card>
            )}

            {asking?.what === 'invite' && <Invite url={url} admin={may.inviteAdmin} email={asking.email ?? ''} role={asking.role ?? 'member'} onClose={close} />}
            {asking?.what === 'revoke' && (
                <Confirm title={t('Withdraw the invitation?')} action={t('Withdraw')} onClose={close} send={(options) => router.delete(`${url}/people/${asking.invitation.id}`, options)}>
                    {t('The link that :email got stops working.', { email: asking.invitation.email })}
                </Confirm>
            )}
            {asking?.what === 'remove' && (
                <Confirm title={t('Remove :name?', { name: asking.who.name })} action={t('Remove from the workspace')} destructive onClose={close} send={(options) => router.delete(`${url}/people/${asking.who.id}`, options)}>
                    {t('They can no longer open :workspace, from now on. What they made stays. They get an email about it.', { workspace })}
                    {withdrawn(asking.who.invited)}
                </Confirm>
            )}
            {asking?.what === 'promote' && (
                <Confirm title={t('Make :name a workspace admin?', { name: asking.who.name })} action={t('Make workspace admin')} onClose={close} send={(options) => router.put(`${url}/people/${asking.who.id}`, { role: 'admin' }, options)}>
                    {t('They can then add and delete things, and invite and remove members.')}
                </Confirm>
            )}
            {asking?.what === 'demote' && (
                <Confirm title={t('Make :name a member?', { name: asking.who.name })} action={t('Make member')} onClose={close} send={(options) => router.put(`${url}/people/${asking.who.id}`, { role: 'member' }, options)}>
                    {t('They can still see and edit, and no longer add, delete or invite.')}
                    {withdrawn(asking.who.invited)}
                </Confirm>
            )}
            {asking?.what === 'offer' && (
                <Confirm title={t('Offer :workspace to :name?', { workspace, name: asking.who.name })} action={t('Send the offer')} onClose={close} send={(options) => router.post(`${url}/offer`, { member: asking.who.id }, options)}>
                    {t('They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.')}
                </Confirm>
            )}
            {asking?.what === 'withdraw' && (
                <Confirm title={t('Withdraw the offer?')} action={t('Withdraw')} onClose={close} send={(options) => router.delete(`${url}/offer`, options)}>
                    {t('You stay the owner. :name can no longer take the workspace over.', { name: asking.who.name })}
                </Confirm>
            )}
        </>
    );
}

/** Invitations end with the right of who sent them. */
const withdrawn = (emails: string[]) => emails.length > 0 && ` ${t('Open invitations they sent are withdrawn: :emails.', { emails: emails.join(', ') })}`;

function Menu({ of, items }: { of: string; items: { label: string; destructive?: boolean; onSelect: () => void }[] }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="saas:size-8" aria-label={t('Actions for :name', { name: of })}><Ellipsis /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {items.map(({ label, destructive, onSelect }) => <DropdownMenuItem key={label} variant={destructive ? 'destructive' : 'default'} onSelect={onSelect}>{label}</DropdownMenuItem>)}
            </DropdownMenuContent>
        </DropdownMenu>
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

function Invite({ url, admin, onClose, ...given }: { url: string; admin: boolean; email: string; role: string; onClose: () => void }) {
    const form = useForm({ email: given.email, role: given.role });
    const save = (event: FormEvent) => {
        event.preventDefault();
        form.post(`${url}/invitations`, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('Invite someone')}</DialogTitle>
                    <DialogDescription>{t('They get an email with a link that works once, for 7 days, and only for this address.')}</DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="saas:grid saas:gap-4">
                    <Field id="email" required label={t('Email address')} error={form.errors.email}>
                        <Input id="email" type="email" required maxLength={255} autoComplete="off" value={form.data.email} aria-invalid={form.errors.email !== undefined} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('email', e.target.value)} />
                    </Field>
                    {admin && (
                        <Field id="role" label={t('Role')} error={form.errors.role} help={form.data.role === 'admin' ? t('Can also add, delete, and invite people.') : t('Can see and edit what is in the workspace.')}>
                            <Select value={form.data.role} onValueChange={(value: string) => form.setData('role', value)}>
                                <SelectTrigger id="role" className="saas:w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="member">{role('member')}</SelectItem>
                                    <SelectItem value="admin">{role('admin')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>
                    )}
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                        <Button type="submit" disabled={form.processing}>{t('Send the invitation')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
