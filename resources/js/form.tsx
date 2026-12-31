import { t } from '@imajiner/admin-sdk';
import { DatePicker, formatDate, Label, Switch, Textarea } from '@imajiner/admin-sdk/ui';
import { TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { count } from './state';

/** How many of each thing a change takes away, by key. */
export type Impact = Record<string, number>;

/** What an input says of itself to who doesn't see its label, help and error. */
export interface Control { id: string; 'aria-required'?: true; 'aria-invalid'?: true; 'aria-describedby'?: string }

/** The help is in `{id}-help` and the error in `{id}-error`. */
export function control(id: string, { required, help, error }: { required?: boolean; help?: ReactNode; error?: string }): Control {
    const described = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ');

    return { id, ...(required && { 'aria-required': true }), ...(error && { 'aria-invalid': true }), ...(described && { 'aria-describedby': described }) };
}

/** Label, input, help, error. The input is a function that gets what ties it to the others: `{(control) => <Input {...control} />}`. */
export function Field({ id, label, required, help, error, children }: { id: string; label: string; required?: boolean; help?: ReactNode; error?: string; children: ReactNode | ((control: Control) => ReactNode) }) {
    return (
        <div className="saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2">
            <Label htmlFor={id}>{label}{required && <span className="saas:text-destructive" aria-hidden>*</span>}</Label>
            {typeof children === 'function' ? children(control(id, { required, help, error })) : children}
            {help && <p id={`${id}-help`} className="saas:text-[0.8125rem] saas:text-muted-foreground">{help}</p>}
            <Problem id={`${id}-error`} message={error} />
        </div>
    );
}

export function Problem({ id, message }: { id?: string; message?: string }) {
    return message ? <p id={id} role="alert" className="saas:text-sm saas:text-destructive">{message}</p> : null;
}

/** What was refused may be out of sight of the button: the first field that is wrong gets the focus, in the dialog when one is open. */
export function useFirstWrong(errors: unknown) {
    useEffect(() => (document.querySelector('[role="dialog"]') ?? document).querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), [errors]);
}

/** The panel's date picker, tied to its help and error like every other field. It has no prop for that, and the panel loads it once it is asked for. */
export function Day({ id, value, onChange, ...said }: Control & { value: string; onChange: (value: string | null) => void }) {
    const box = useRef<HTMLDivElement>(null);
    const described = said['aria-describedby'];
    useEffect(() => {
        if (!box.current) return undefined;
        const tie = () => {
            const button = box.current?.querySelector('button');
            if (described) button?.setAttribute('aria-describedby', described);
            else button?.removeAttribute('aria-describedby');
        };
        tie();
        const loaded = new MutationObserver(tie);
        loaded.observe(box.current, { childList: true });
        return () => loaded.disconnect();
    }, [described]);

    return <div ref={box}><DatePicker id={id} value={value} invalid={said['aria-invalid']} onChange={onChange} /></div>;
}

/** A switch with its meaning. */
export function Choice({ id, label, help, error, checked, onChange }: { id: string; label: string; help: string; error?: string; checked: boolean; onChange: (checked: boolean) => void }) {
    return (
        <div className="saas:flex saas:items-start saas:gap-3">
            <Switch {...control(id, { help, error })} checked={checked} onCheckedChange={onChange} />
            <div className="saas:grid saas:gap-0.5">
                <Label htmlFor={id} className="saas:font-normal">{label}</Label>
                <p id={`${id}-help`} className="saas:text-[0.8125rem] saas:text-muted-foreground">{help}</p>
                <Problem id={`${id}-error`} message={error} />
            </div>
        </div>
    );
}

/** Every change needs one. */
export function Reason({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
    return (
        <Field id="reason" label={t('Reason')} required error={error} help={t('Kept in the activity log with your name. The customer does not see it.')}>
            {(control) => <Textarea {...control} rows={2} maxLength={250} value={value} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)} />}
        </Field>
    );
}

export function Warning({ children }: { children: ReactNode }) {
    return (
        <div role="status" className="saas:flex saas:items-start saas:gap-2 saas:rounded-lg saas:border saas:border-amber-500/40 saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-900 saas:dark:text-amber-200">
            <TriangleAlert aria-hidden="true" className="saas:mt-0.5 saas:size-4 saas:shrink-0" />
            <div>{children}</div>
        </div>
    );
}

/**
 * What the server says about this form while it is filled in. Null until the
 * answer for the form as it is now is there. It asks again after saving was
 * refused (other `errors`): something may have changed meanwhile. Without a
 * `url` there is nothing to ask yet.
 */
export function useAnswer<T extends object>(url: string | null, form: Record<string, unknown>, errors: object): Partial<T> | null {
    return useReply<T>(url, form, errors)?.said ?? null;
}

/** The same, for who also has to know why there is no answer. `said` is empty then, and `refused` is what the server says is wrong, when it said so. */
export function useReply<T extends object>(url: string | null, form: Record<string, unknown>, errors: object): { said: Partial<T>; refused?: string } | null {
    const body = JSON.stringify(form);
    const [answer, setAnswer] = useState<{ body: string; errors: object; said: Partial<T>; refused?: string } | null>(null);

    useEffect(() => {
        if (url === null) return undefined;
        const request = new AbortController();
        const timer = window.setTimeout(async () => {
            try {
                const token = document.cookie.split('; ').find((cookie) => cookie.startsWith('XSRF-TOKEN='))?.slice('XSRF-TOKEN='.length) ?? '';
                const response = await fetch(url, {
                    method: 'POST', body, signal: request.signal,
                    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-XSRF-TOKEN': decodeURIComponent(token) },
                });
                // Not a form that can be saved yet: saving says what is wrong with it.
                const said = response.ok || response.status === 422 ? await response.json() : {};
                setAnswer({ body, errors, ...(response.ok ? { said: { ...said } } : { said: {}, refused: Object.values<string[]>(said.errors ?? {})[0]?.[0] }) });
            } catch {
                if (!request.signal.aborted) setAnswer({ body, errors, said: {} });
            }
        }, 250);

        return () => {
            window.clearTimeout(timer);
            request.abort();
        };
    }, [url, body, errors]);

    return answer?.body === body && answer.errors === errors ? answer : null;
}

/** What the change in this form would take away. */
export function useImpact(url: string | null, form: Record<string, unknown>, errors: object): Impact | null {
    return useAnswer<Impact>(url, form, errors) as Impact | null;
}

/** What there is less of each month, of what a change takes away: "Exports (−800)". Null when there is none. */
export function less(impact: Impact, labels: Record<string, string>, amounts: string[]): string | null {
    const things = amounts.filter((key) => impact[key] !== undefined).map((key) => `${labels[key]} (${impact[key] === Number.MAX_SAFE_INTEGER ? t('no longer unlimited') : `−${count(impact[key] ?? 0)}`})`);

    return things.length === 0 ? null : things.join(', ');
}

/** Said before saving, once it is known. */
export function Lost({ impact, labels, amounts }: { impact: Impact | null; labels: Record<string, string>; amounts: string[] }) {
    const lost = Object.entries(impact ?? {}).filter(([key]) => !amounts.includes(key));
    const monthly = less(impact ?? {}, labels, amounts);
    if (lost.length > 0 || monthly !== null) {
        return (
            <Warning>
                {lost.length > 0 && <p>{t('This goes out of use: :things. Nothing is deleted, and it comes back when there is room.', { things: lost.map(([key, many]) => `${labels[key] ?? key}: ${count(many)}`).join(', ') })}</p>}
                {monthly !== null && <p>{t('Less per month: :things. That counts at once, and what was used this month stays used.', { things: monthly })}</p>}
            </Warning>
        );
    }

    return impact === null ? null : <p className="saas:text-sm saas:text-muted-foreground">{t('Nothing goes out of use.')}</p>;
}

/** The number in a field, or null when there is none: never a guess. */
export function whole(text: string): number | null {
    return /^\d+$/.test(text.trim()) ? Number(text) : null;
}

/** To send: the number, null when the field is empty, and what can't be read as a number as it is. The server says what is wrong with it. */
export function typed(text: string): number | string | null {
    return text.trim() === '' ? null : whole(text) ?? text;
}

/** "31 Mar 2027", as in the rest of the panel. A mail and the paper of an invoice write the month in full. */
export const day = (date: string) => formatDate(date);
