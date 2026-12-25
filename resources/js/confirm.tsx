import { t } from '@imajiner/admin-sdk';
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@imajiner/admin-sdk/ui';
import { useState, type ReactNode } from 'react';
import { Problem } from './form';

export interface Sending { preserveScroll: boolean; onSuccess: () => void; onError: (errors: Record<string, string>) => void; onFinish: () => void }

/** Asks first, and says in the same place why it was refused. */
export function Confirm({ title, action, destructive = false, ready = true, back = t('Cancel'), more, onClose, send, children }: {
    title: string; action: string; destructive?: boolean; onClose: () => void; send: (options: Sending) => void; children: ReactNode;
    /** Whether all there is to say before is there. */
    ready?: boolean;
    /** What the button says that does nothing. */
    back?: string;
    /** Under the text. */
    more?: ReactNode;
}) {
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
                {more}
                <Problem message={problem} />
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>{back}</Button>
                    <Button type="button" variant={destructive ? 'destructive' : 'default'} disabled={busy || !ready} onClick={go}>{action}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
