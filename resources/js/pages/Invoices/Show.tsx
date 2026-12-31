import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Input, Card, CardContent, CardFooter, CardHeader, CardTitle, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, router } from '@inertiajs/react';
import { useState, type ChangeEvent } from 'react';
import { Confirm } from '../../confirm';
import { day, Field, Reason, typed } from '../../form';
import { Attempts, Facts, forWhat, InvoiceState, PrintButton, Sums, Whose, type Attempt, type Customer, type Invoice, type Parts } from '../../invoices';
import { money } from '../../state';

interface Props {
    /** `credited`: how much of it was taken off a later invoice. */
    invoice: Invoice & Parts & { credited: number; paid: string | null; voided: string | null };
    customer: Customer;
    payments: Attempt[];
    /** Whether the customer can send a proof of a transfer now. */
    proof: boolean;
    may: { customers: boolean; payments: boolean; paid: boolean; void: boolean };
}

export default function InvoicesShow({ invoice, customer, payments, proof, may }: Props) {
    useBreadcrumbs([{ label: t('Invoices'), href: adminUrl('saas/invoices') }, { label: invoice.number }]);
    const [action, setAction] = useState<'paid' | 'void'>();
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const url = adminUrl(`saas/invoices/${invoice.id}`);
    const line = (shown: unknown, label: string, value: string): [string, string][] => (shown ? [[label, value]] : []);

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={invoice.number} />
            <PageHeader title={invoice.number} description={forWhat(invoice)} back={{ href: adminUrl('saas/invoices'), label: t('Back to invoices') }} actions={<PrintButton href={`${url}/print`} number={invoice.number} />} />

            <div className="saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2">
                <Card>
                    <CardHeader><CardTitle>{t('Invoice')}</CardTitle></CardHeader>
                    <CardContent className="saas:grid saas:gap-6">
                        <Facts facts={[
                            [t('Status'), <InvoiceState staff state={invoice.state} />],
                            [t('Customer'), <Whose customer={customer} link={may.customers} />],
                            [t('Invoice date'), day(invoice.issued)],
                            [t('Due date'), day(invoice.due)],
                            ...line(invoice.paid, t('Paid on'), day(invoice.paid ?? '')),
                            ...line(invoice.voided, t('Void since'), day(invoice.voided ?? '')),
                            ...line(invoice.status === 'paid' && !invoice.end, t('Period'), t('After the one they have')),
                            ...line(invoice.credited, t('Credited to a later invoice'), money(invoice.credited, invoice.currency)),
                        ]} />
                        <div className="saas:border-t saas:border-border saas:pt-6"><Sums invoice={invoice} /></div>
                    </CardContent>
                    {may.void && <CardFooter><Button variant="outline" onClick={() => { setReason(''); setAction('void'); }}>{t('Void invoice')}</Button></CardFooter>}
                </Card>

                <Card>
                    <CardHeader><CardTitle>{t('Payments')}</CardTitle></CardHeader>
                    <CardContent className="saas:grid saas:gap-4">
                        {payments.length === 0 ? <p className="saas:text-sm saas:text-muted-foreground">{t('No payments yet.')}</p> : <Attempts list={payments} link={may.payments ? (id) => adminUrl(`saas/payments/${id}`) : undefined} />}
                        {may.paid ? <div><Button onClick={() => { setReason(''); setAmount(''); setAction('paid'); }}>{t('Mark as paid')}</Button></div> : proof && <p className="saas:text-sm">{t('Is the money in the bank already? Ask the customer to send the proof on their invoice page, then approve it under Payments.')}</p>}
                    </CardContent>
                </Card>
            </div>

            {action === 'paid' && (
                <Confirm question={t('Mark :number as paid?', { number: invoice.number })} action={t('Mark as paid')} onClose={() => setAction(undefined)}
                    fields={['amount', 'reason']}
                    more={(errors) => <>
                        <Field id="amount" label={t('Amount received (:currency)', { currency: invoice.currency })} required error={errors.amount}>
                            {(control) => <Input {...control} inputMode="numeric" value={amount} onChange={(e: ChangeEvent<HTMLInputElement>) => setAmount(e.target.value)} />}
                        </Field>
                        <Reason value={reason} onChange={setReason} error={errors.reason} />
                    </>}
                    send={(options) => router.post(`${url}/paid`, { amount: typed(amount), currency: invoice.currency, reason }, options)}>
                    {t('Check your bank statement for a transfer of :amount.', { amount: money(invoice.total, invoice.currency) })}{' '}
                    {invoice.renews ? t('This pays for the next period.') : t('The plan starts immediately and replaces any current plan.')}
                </Confirm>
            )}
            {action === 'void' && (
                <Confirm question={t('Make :number void?', { number: invoice.number })} action={t('Void invoice')} onClose={() => setAction(undefined)}
                    fields={['reason']} more={(errors) => <Reason value={reason} onChange={setReason} error={errors.reason} />} send={(options) => router.post(`${url}/void`, { reason }, options)}>
                    {t('It keeps its number, and nobody can pay it any more. This can\'t be undone.')}{' '}
                    {invoice.renews && t('It is for the next period: while the plan goes on, a new invoice is made for that within minutes, with the price of now.')}
                </Confirm>
            )}
        </div>
    );
}
