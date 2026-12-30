import { t } from '@imajiner/admin-sdk';
import { Button } from '@imajiner/admin-sdk/ui';
import { LoaderCircle } from 'lucide-react';
import { useEffect, useReducer, useRef, useState, type ComponentType } from 'react';
import { Confirm } from './confirm';
import { Problem } from './form';

/** Fills the form in again with what the server has now. */
export interface Renew { renew: () => void }

/**
 * A form that starts afresh after its own save, or when somebody asks for what
 * a colleague saved. A refused save brings those values too, and never puts
 * them in the place of what is typed.
 */
export function renewable<P extends object>(Form: ComponentType<P & Renew>) {
    return function Renewable(props: P) {
        const [round, renew] = useReducer((count: number) => count + 1, 0);

        return <Form key={round} {...props} renew={renew} />;
    };
}

/** The version that a form was filled in from, which goes with every save, beside the one that the server has now. */
export function useSeen(version: string) {
    const seen = useRef(version);

    return {
        version: () => seen.current,
        isOld: seen.current !== version,
        /** For who saves over what a colleague saved. The server still refuses when there is a newer one. */
        accept: () => { seen.current = version; },
    };
}

/** In sight, also for who saved with the keyboard from the end of a long form. Not in the component: then it runs once, when the box is there. */
const inSight = (box: HTMLElement | null) => box?.scrollIntoView({ block: 'center' });

/** Under the title: why it wasn't saved, for what is not about one field. When a colleague saved first, what is typed stays until somebody chooses. */
export function Refused({ seen, busy, errors, onMine, renew }: Renew & { seen: ReturnType<typeof useSeen>; busy: boolean; errors: Record<string, string | undefined>; onMine: () => void }) {
    const [asking, setAsking] = useState(false);
    // The first field that is wrong can be far below the button.
    useEffect(() => document.querySelector<HTMLElement>('form [aria-invalid="true"]')?.focus(), [errors]);

    // Just after a save of their own the new version is there a moment before the form starts afresh.
    if (busy) return null;
    const problem = errors.confirmed ?? errors.version;
    if (!seen.isOld) return problem ? <div ref={inSight}><Problem message={problem} /></div> : null;

    return (
        <div ref={inSight} role="alert" className="saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3 saas:rounded-lg saas:border saas:border-destructive saas:p-3 saas:text-sm saas:text-destructive">
            <span>{t('A colleague saved this while you were working on it. What you typed is still here, and not saved.')}</span>
            <span className="saas:flex saas:flex-wrap saas:gap-2">
                <Button type="button" variant="outline" size="sm" onClick={renew}>{t('Load theirs')}</Button>
                <Button type="button" variant="destructive" size="sm" onClick={() => setAsking(true)}>{t('Save mine anyway')}</Button>
            </span>
            {asking && (
                <Confirm title={t('Are you sure?')} action={t('Save mine anyway')} destructive onClose={() => setAsking(false)}
                    send={() => { setAsking(false); seen.accept(); onMine(); }}>
                    {t('Save your version over theirs? Their changes are replaced.')}
                </Confirm>
            )}
        </div>
    );
}

/** The one filled button of a page with a form, in its header. */
export function Save({ busy }: { busy: boolean }) {
    return <Button type="submit" disabled={busy}>{busy && <LoaderCircle className="saas:animate-spin" />}{t('Save')}</Button>;
}
