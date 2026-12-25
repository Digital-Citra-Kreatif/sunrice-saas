import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Input } from '@imajiner/admin-sdk/ui';
import { useForm } from '@inertiajs/react';
import type { ChangeEvent, FormEvent } from 'react';
import { Field, Lost, Problem, Reason, useImpact, whole } from '../../form';
import { money } from '../../state';
import { Choose } from '../Customers/Plan';
import type { Payment } from './Index';

/** `left`: how much can still go back. `has`: whether they have what it paid for, the period that runs, the one after it, or one that they bought with credit from it. */
export interface Refundable extends Payment { left: number; has: 'now' | 'next' | 'credit' | null }

/** Keeps that money went back, and asks what becomes of the plan. */
export function Refund({ payment, customer, plan, labels, amounts, onClose }: { payment: Refundable; customer: string; plan: string; labels: Record<string, string>; amounts: string[]; onClose: () => void }) {
    const url = adminUrl(`saas/payments/${payment.id}/refund`);
    // Nothing was given for it yet, so there is no part to keep.
    const entire = payment.status === 'review';
    const form = useForm({ amount: String(payment.left), end: '', reason: '' });
    const { data } = form;
    const errors = form.errors as Record<string, string | undefined>;
    const values = { amount: whole(data.amount), ...(payment.has && data.end && { end: data.end === 'yes' }) };
    const impact = useImpact(`${url}/impact`, { end: values.end === true }, form.errors);

    const save = (event: FormEvent) => {
        event.preventDefault();
        form.transform(({ reason }) => ({ ...values, refunded: payment.refunded, reason, confirmed: impact }) as unknown as typeof data);
        form.post(url, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent className="saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{t('Money back to :customer', { customer })}</DialogTitle>
                    <DialogDescription>{payment.method === 'midtrans' ? t('Give the money back in Midtrans first. Here you only note that it went back, and the customer gets a mail.') : t('Send the money in your bank first. Here you only note that it went back, and the customer gets a mail.')}</DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="saas:grid saas:gap-4">
                    <Field id="amount" required label={t('How much went back')} error={errors.amount}
                        help={entire ? t('All of it, as nobody approved this payment. They get nothing for it.') : t(':amount at most.', { amount: money(payment.left, payment.currency) })}>
                        <Input id="amount" type="number" min={1} max={payment.left} step={1} inputMode="numeric" required readOnly={entire} value={data.amount} aria-invalid={errors.amount !== undefined}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('amount', e.target.value)} />
                    </Field>
                    {payment.has && (
                        <Field id="end" label={t('What happens with the plan')} error={errors.end}
                            help={payment.has === 'next' ? t('This paid for the period after the one they have.') : payment.has === 'credit' ? t('They bought the plan they have now with credit from this payment.') : t('They have :plan now with this payment.', { plan })}>
                            <Choose id="end" value={data.end} empty={t('Choose')} onChange={(end) => form.setData('end', end)} options={payment.has === 'next'
                                ? [['no', t('They keep the next period')], ['yes', t('The next period doesn\'t come, and the plan is cancelled')]]
                                : [['no', t('They keep the plan')], ['yes', t('The plan ends now')]]} />
                        </Field>
                    )}
                    {(payment.has === 'now' || payment.has === 'credit') && data.end === 'yes' && <Lost impact={impact} labels={labels} amounts={amounts} />}
                    <Reason value={data.reason} onChange={(reason) => form.setData('reason', reason)} error={errors.reason} />
                    <Problem message={errors.confirmed ?? errors.refunded} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                        <Button type="submit" disabled={form.processing || impact === null || (payment.has !== null && data.end === '')}>{t('Save')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
