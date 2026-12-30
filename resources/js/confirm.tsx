import { t } from '@imajiner/admin-sdk';
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@imajiner/admin-sdk/ui';
import { useState, type ReactNode } from 'react';
import { Problem, useFirstWrong } from './form';

export type Errors = Record<string, string | undefined>;
export interface Sending { preserveScroll: boolean; onSuccess: () => void; onError: (errors: Record<string, string>) => void; onFinish: () => void }

/** Asks first, and says in the same place why it was refused: under the field it is about, else above the buttons. */
export function Confirm({ title = t('Are you sure?'), question, action, destructive = false, ready = true, back = t('Cancel'), more, fields = [], onClose, send, children }: {
    title?: string;
    /** What it is about, with its name: the first words under the title. */
    question?: string;
    /** `destructive` is for what deletes. */
    action: string; destructive?: boolean; onClose: () => void; send: (options: Sending) => void; children: ReactNode;
    /** Whether all there is to say before is there. */
    ready?: boolean;
    /** What the button says that does nothing. */
    back?: string;
    /** Under the text. With fields it is a function, which gets what is wrong with them. */
    more?: ReactNode | ((errors: Errors) => ReactNode);
    /** The errors that `more` shows itself. */
    fields?: string[];
}) {
    const [busy, setBusy] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    useFirstWrong(errors);
    const go = () => {
        setBusy(true);
        send({ preserveScroll: true, onSuccess: onClose, onError: setErrors, onFinish: () => setBusy(false) });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{question && `${question} `}{children}</DialogDescription>
                </DialogHeader>
                {typeof more === 'function' ? more(errors) : more}
                <Problem message={Object.entries(errors).find(([key]) => !fields.includes(key))?.[1]} />
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>{back}</Button>
                    <Button type="button" variant={destructive ? 'destructive' : 'default'} disabled={busy || !ready} onClick={go}>{action}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
