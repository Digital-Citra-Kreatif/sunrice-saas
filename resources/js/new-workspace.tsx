import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, DialogFooter, Input } from '@imajiner/admin-sdk/ui';
import { useForm } from '@inertiajs/react';
import type { ChangeEvent, FormEvent } from 'react';
import { Field, useFirstWrong } from './form';

/** Whether they can make one now, and if not, why. */
export interface Creating { may: boolean; why: string | null }

/** With `onCancel` it is in a dialog. */
export function NewWorkspace({ onCancel }: { onCancel?: () => void }) {
    const form = useForm({ name: '' });
    useFirstWrong(form.errors);
    const save = (event: FormEvent) => {
        event.preventDefault();
        form.post(adminUrl('workspaces'));
    };

    const create = <Button type="submit" disabled={form.processing}>{t('Create workspace')}</Button>;

    return (
        <form noValidate onSubmit={save} className="saas:grid saas:gap-4">
            <Field id="name" required label={t('Name')} error={form.errors.name}>
                {(control) => <Input {...control} maxLength={255} autoComplete="organization" value={form.data.name} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('name', e.target.value)} />}
            </Field>
            {onCancel ? <DialogFooter><Button type="button" variant="outline" onClick={onCancel}>{t('Cancel')}</Button>{create}</DialogFooter> : <div>{create}</div>}
        </form>
    );
}
