import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Input } from '@imajiner/admin-sdk/ui';
import { useForm } from '@inertiajs/react';
import type { ChangeEvent, FormEvent } from 'react';
import { Field } from './form';

/** Whether they can make one now, and if not, why. */
export interface Creating { may: boolean; why: string | null }

export function NewWorkspace() {
    const form = useForm({ name: '' });
    const save = (event: FormEvent) => {
        event.preventDefault();
        form.post(adminUrl('workspaces'));
    };

    return (
        <form onSubmit={save} className="saas:grid saas:gap-4">
            <Field id="name" required label={t('Name')} error={form.errors.name}>
                <Input id="name" required maxLength={255} autoComplete="organization" value={form.data.name} aria-invalid={form.errors.name !== undefined} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('name', e.target.value)} />
            </Field>
            <div><Button type="submit" disabled={form.processing}>{t('Make workspace')}</Button></div>
        </form>
    );
}
