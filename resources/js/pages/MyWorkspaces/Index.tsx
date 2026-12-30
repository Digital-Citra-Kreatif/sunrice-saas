import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Card, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { List, type Listing } from '../../list';
import { NewWorkspace, type Creating } from '../../new-workspace';
import { role, State } from '../../state';

/** A workspace of the person who looks (PHP: Http\Customer\WorkspacesController::rows()). */
export interface Mine { id: number; name: string; role: string; active: boolean; state: string; why: string | null }

export default function MyWorkspacesIndex({ workspaces, creating }: { workspaces: Listing<Mine>; creating: Creating }) {
    useBreadcrumbs([{ label: t('Workspaces') }]);
    const [open, setOpen] = useState(false);

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Workspaces')} />
            <PageHeader title={t('Workspaces')} description={creating.why ?? t('Where your things are kept, and who works on them with you.')}
                primary={creating.may && <Button onClick={() => setOpen(true)}><Plus aria-hidden="true" />{t('New workspace')}</Button>} />
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={workspaces} empty={t('You are not in a workspace yet.')} columns={[
                    { label: t('Workspace'), cell: (row) => <Link href={adminUrl(`workspaces/${row.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.name}</Link> },
                    { label: t('Your role'), cell: (row) => role(row.role) },
                    { label: t('State'), cell: (row) => <State {...row} /> },
                ]} />
            </Card>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('New workspace')}</DialogTitle>
                        <DialogDescription>{t('Name it after your company or your project. You can change the name later.')}</DialogDescription>
                    </DialogHeader>
                    <NewWorkspace onCancel={() => setOpen(false)} />
                </DialogContent>
            </Dialog>
        </div>
    );
}
