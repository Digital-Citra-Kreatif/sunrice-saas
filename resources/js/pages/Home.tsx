import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader } from '@imajiner/admin-sdk/ui';
import { Head, Link } from '@inertiajs/react';
import { ChevronRight, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { DueCard, Until, type Due, type Mine as Ending } from '../due';
import { Warning } from '../form';
import { NewWorkspace, type Creating } from '../new-workspace';
import { counted, role, State } from '../state';
import type { Thing } from '../things';
import type { Mine } from './MyWorkspaces/Index';

interface Props {
    name: string;
    workspaces: Mine[];
    /** How many there are that aren't shown. */
    more: number;
    things: Thing[];
    /** Their own plan, once its period is over and they have it only for a few days more. */
    ending: Ending | null;
    /** What they have to pay. */
    invoice: Due | null;
    /** Something they own isn't in use. */
    waiting: boolean;
    creating: Creating;
}

export default function Home({ name, workspaces, more, things, ending, invoice, waiting, creating }: Props) {
    const empty = things.every((thing) => thing.total === 0);

    const money = (
        <>
            {ending && <Warning><Until plan={ending} /></Warning>}
            {invoice && <DueCard invoice={invoice} />}
        </>
    );

    if (workspaces.length === 0) return <Welcome name={name} creating={creating}>{money}</Welcome>;

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Home')} />
            <PageHeader title={t('Hello, :name', { name })} />
            {money}
            {waiting && (
                <Warning>
                    {t('Something is not in use. Nothing is lost.')}{' '}
                    <Link href={adminUrl('usage')} className="saas:font-medium saas:underline saas:underline-offset-4">{t('See what you use')}</Link>
                </Warning>
            )}

            {things.length > 0 && (
                <div className="saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3">
                    {things.map((thing) => (
                        <Card key={thing.key}>
                            <CardHeader>
                                <CardTitle>{thing.label}</CardTitle>
                                {empty && thing.create && <CardDescription>{t('Your workspace is ready. This is where to start.')}</CardDescription>}
                            </CardHeader>
                            <CardContent className="saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3">
                                <span className="saas:text-2xl saas:font-medium saas:tabular-nums">{counted(thing)}</span>
                                <div className="saas:flex saas:gap-2">
                                    {thing.list && thing.total > 0 && <Button variant="outline" size="sm" asChild><Link href={thing.list}>{t('Open')}</Link></Button>}
                                    {thing.create && <Button size="sm" asChild><Link href={thing.create}><Plus aria-hidden="true" />{t('Add')}</Link></Button>}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <Card className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                <CardHeader className="saas:pb-5"><CardTitle>{t('Your workspaces')}</CardTitle></CardHeader>
                <ul className="saas:divide-y saas:divide-border saas:border-t saas:border-border">
                    {workspaces.map((workspace) => (
                        <li key={workspace.id}>
                            <Link href={adminUrl(`workspaces/${workspace.id}`)} className="saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50">
                                <span className="saas:min-w-0 saas:flex-1">
                                    <span className="saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]">{workspace.name}</span>
                                    <span className="saas:text-xs saas:text-muted-foreground">{role(workspace.role)}</span>
                                </span>
                                {!workspace.active && <State {...workspace} />}
                                <ChevronRight aria-hidden="true" className="saas:size-4 saas:shrink-0 saas:text-muted-foreground" />
                            </Link>
                        </li>
                    ))}
                    {more > 0 && (
                        <li><Link href={adminUrl('workspaces')} className="saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50">{t('And :count more', { count: more })}</Link></li>
                    )}
                </ul>
            </Card>
        </div>
    );
}

function Welcome({ name, creating, children }: { name: string; creating: Creating; children: ReactNode }) {
    return (
        <div className="saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12">
            <Head title={t('Home')} />
            <PageHeader title={t('Welcome, :name', { name })} description={creating.may ? t('Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.') : undefined} />
            {children}
            {creating.may ? (
                <Card>
                    <CardHeader>
                        <CardTitle>{t('Create your first workspace')}</CardTitle>
                        <CardDescription>{t('Name it after your company or your project. You can change the name later.')}</CardDescription>
                    </CardHeader>
                    <CardContent><NewWorkspace /></CardContent>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>{t('You are not in a workspace yet')}</CardTitle>
                        <CardDescription>{creating.why} {t('Ask someone who has one to invite you, with the email address of this account.')}</CardDescription>
                    </CardHeader>
                </Card>
            )}
            {creating.may && <p className="saas:text-sm saas:text-muted-foreground">{t('Were you invited to one? Then open the link in the email you got, and you are in.')}</p>}
        </div>
    );
}
