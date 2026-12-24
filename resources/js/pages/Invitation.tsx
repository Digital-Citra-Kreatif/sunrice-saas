import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Problem } from '../form';

interface Props {
    title: string;
    /** Why it can't be accepted, and what to do. */
    text: string | null;
    invitation?: { by: string; role: string; accept: string };
}

export default function Invitation({ title, text, invitation }: Props) {
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState<string>();
    const accept = () => {
        setBusy(true);
        router.post(invitation?.accept ?? '', {}, { onError: (errors) => setProblem(Object.values(errors)[0]), onFinish: () => setBusy(false) });
    };

    return (
        <div className="saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12">
            <Head title={title} />
            <Card>
                <CardHeader>
                    <CardTitle className="saas:text-xl saas:[overflow-wrap:anywhere]">{title}</CardTitle>
                    <CardDescription>
                        {invitation ? `${t(':name would like to work with you there.', { name: invitation.by })} ${invitation.role === 'admin' ? t('As a workspace admin you can add and delete things, and invite people.') : t('As a member you can see and edit what is in it.')}` : text}
                    </CardDescription>
                </CardHeader>
                <CardContent className="saas:grid saas:gap-3">
                    <Problem message={problem} />
                    <div>{invitation ? <Button disabled={busy} onClick={accept}>{t('Accept the invitation')}</Button> : <Button variant="outline" asChild><Link href={adminUrl('')}>{t('To the first page')}</Link></Button>}</div>
                </CardContent>
            </Card>
        </div>
    );
}
