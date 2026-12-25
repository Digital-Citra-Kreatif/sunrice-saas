import { t } from '@imajiner/admin-sdk';
import { Label, Switch, Textarea } from '@imajiner/admin-sdk/ui';
import { TriangleAlert } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react';
import { count } from './state';

/** How many of each thing a change takes away, by key. */
export type Impact = Record<string, number>;

/** `required` is for the eye, as in the panel's own forms: the field itself says it to who doesn't see it. */
export function Field({ id, label, required, help, error, children }: { id: string; label: string; required?: boolean; help?: ReactNode; error?: string; children: ReactNode }) {
    return (
        <div className="saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2">
            <Label htmlFor={id}>{label}{required && <span className="saas:text-destructive" aria-hidden>*</span>}</Label>
            {children}
            {help && <p className="saas:text-sm saas:text-muted-foreground">{help}</p>}
            <Problem message={error} />
        </div>
    );
}

export function Problem({ message }: { message?: string }) {
    return message ? <p role="alert" className="saas:text-sm saas:text-destructive">{message}</p> : null;
}

/** A switch with its meaning. */
export function Choice({ id, label, help, checked, onChange }: { id: string; label: string; help: string; checked: boolean; onChange: (checked: boolean) => void }) {
    return (
        <div className="saas:flex saas:items-start saas:gap-3">
            <Switch id={id} checked={checked} onCheckedChange={onChange} />
            <div className="saas:grid saas:gap-0.5">
                <Label htmlFor={id} className="saas:font-normal">{label}</Label>
                <p className="saas:text-[13px] saas:text-muted-foreground">{help}</p>
            </div>
        </div>
    );
}

/** Every change needs one. */
export function Reason({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
    return (
        <Field id="reason" label={t('Reason')} required error={error} help={t('Kept in the activity log with your name. The customer does not see it.')}>
            <Textarea id="reason" aria-required rows={2} maxLength={250} value={value} aria-invalid={error !== undefined} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)} />
        </Field>
    );
}

export function Warning({ children }: { children: ReactNode }) {
    return (
        <div role="status" className="saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300">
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
    const body = JSON.stringify(form);
    const [answer, setAnswer] = useState<{ body: string; errors: object; said: Partial<T> } | null>(null);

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
                setAnswer({ body, errors, said: response.ok ? { ...await response.json() } : {} });
            } catch {
                if (!request.signal.aborted) setAnswer({ body, errors, said: {} });
            }
        }, 250);

        return () => {
            window.clearTimeout(timer);
            request.abort();
        };
    }, [url, body, errors]);

    return answer?.body === body && answer.errors === errors ? answer.said : null;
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

/** "31 March 2027" from "2027-03-31", also in English: the paper of an invoice writes it so. */
export function day(date: string): string {
    const [year = 0, month = 1, dayOfMonth = 1] = date.split('-').map(Number);

    const { lang } = document.documentElement;

    return new Date(year, month - 1, dayOfMonth).toLocaleDateString(lang === 'en' ? 'en-GB' : lang || undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}
