import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, PageHeader, Textarea, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { useState, type ChangeEvent } from 'react';
import { Confirm } from '../../confirm';
import { day, Field, Warning } from '../../form';
import { Facts, forWhat, InvoiceState, PaymentState, PrintButton, type Account, type Invoice } from '../../invoices';
import { money } from '../../state';
import { Refund, type Refundable } from './Refund';

/**
 * What Midtrans said when it was last asked. `came`: whether the money is there. `wentBack`: all of it did, so there is nothing to approve.
 * `back`: how much went back, null when it didn't say. `unrecorded`: staff have yet to record that. `stuck`: Midtrans can't say what becomes of it.
 * `replaces`: it came a second time for this invoice, and the first is gone, so it can take that place.
 */
interface Gateway { order: string; came: boolean; wentBack: boolean; back: number | null; unrecorded: boolean; stuck: boolean; replaces: boolean; ownMode: boolean; sandbox?: boolean; status?: string; type?: string; transaction?: string; amount?: string; currency?: string }

interface Props {
    payment: Refundable & { midtrans: Gateway | null; customer: string; account: Account | null; message: string; proof: 'picture' | 'pdf' | null };
    /** `renews`: it is for the period after the one they have. */
    invoice: Invoice & { end: string | null; renews: boolean };
    /** So many days of the new period they had already. */
    shorter: number;
    customer: { id: number; name: string; email: string };
    /** The plan they have now, which this one replaces. */
    has: { name: string; status: string; held: boolean; end: string | null } | null;
    /** Of what a plan includes, for what goes out of use. */
    labels: Record<string, string>;
    /** Which of those are an amount a month. */
    amounts: string[];
    may: { review: boolean; refund: boolean; invoices: boolean; customers: boolean };
}

export default function PaymentsShow({ payment, invoice, shorter, customer, has, labels, amounts, may }: Props) {
    useBreadcrumbs([{ label: t('Payments'), href: adminUrl('saas/payments') }, { label: payment.invoice }]);
    const [choice, setChoice] = useState<'approve' | 'reject' | null>(null);
    const [refunding, setRefunding] = useState(false);
    const [note, setNote] = useState('');
    const url = adminUrl(`saas/payments/${payment.id}`);
    const amount = money(payment.amount, payment.currency);
    const waits = payment.status === 'review';
    const online = payment.midtrans;
    // Midtrans says whether the money is there, so staff only say what it is for, and only while the invoice can be paid.
    const approves = waits && may.review && (online === null || online.replaces || (online.came && !online.wentBack && online.ownMode && invoice.status === 'open'));
    const rejects = waits && may.review && (online === null || online.stuck);
    const refunds = payment.left > 0 && may.refund;

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={payment.invoice} />
            <PageHeader title={t('Payment of :number', { number: payment.invoice })} description={forWhat(payment)} back={{ href: adminUrl('saas/payments'), label: t('Back to payments') }} actions={may.invoices && <PrintButton href={adminUrl(`saas/invoices/${invoice.id}/print`)} number={invoice.number} />} />

            <div className="saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{waits && !online ? t('Is the money there?') : t('Payment')}</CardTitle>
                        {waits && !online && <CardDescription>{t('Look in your bank for this amount. A proof alone shows no money.')}</CardDescription>}
                        {waits && online?.came && !online.wentBack && <CardDescription>{online.replaces ? t('This invoice was paid twice, and the first payment went back. Approve this one in its place, or give it back.') : invoice.status === 'open' && online.ownMode ? t('The money is at Midtrans, and it could not be settled by itself. Approve it, or give it back.') : t('The money is at Midtrans, and this invoice can\'t be paid any more. Give it back.')}</CardDescription>}
                    </CardHeader>
                    <CardContent className="saas:grid saas:gap-5">
                        <Facts facts={[
                            [t('Status'), <PaymentState method={payment.method} status={payment.status} />],
                            [t('Amount'), amount],
                            ...(payment.refunded > 0 ? [[t('Refunded'), money(payment.refunded, payment.currency)] as [string, string]] : []),
                            ...(payment.account ? [[t('To the account'), `${payment.account.bank} ${payment.account.number}, ${payment.account.holder}`] as [string, string]] : []),
                            [t('Customer'), <>{may.customers ? <Link href={adminUrl(`saas/customers/${customer.id}`)} className="saas:underline-offset-4 saas:hover:underline">{customer.name}</Link> : customer.name} ({customer.email})</>],
                            [t('Name on the invoice'), payment.customer],
                            [t('Invoice'), <span className="saas:inline-flex saas:items-center saas:gap-2">{may.invoices ? <Link href={adminUrl(`saas/invoices/${invoice.id}`)} className="saas:underline-offset-4 saas:hover:underline">{invoice.number}</Link> : invoice.number}<InvoiceState staff state={invoice.state} /></span>],
                            ...(invoice.end ? [[t('Paid until'), day(invoice.end)] as [string, string]] : []),
                        ]} />
                        {payment.message && <Field id="said" label={t('What we told the customer')}><p id="said" className="saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]">{payment.message}</p></Field>}
                        {waits && has && !online?.replaces && (
                            <Warning>
                                {has.status === 'grace'
                                    ? has.held ? t('The period of :plan is over, and they keep it while this waits. The new period follows on that one.', { plan: has.name }) : t('The period of :plan is over, and they keep it until :day. The new period follows on that one.', { plan: has.name, day: day(has.end ?? '') })
                                    : invoice.renews ? t('They have :plan now, until :day. This is for the period after it, which starts then.', { plan: has.name, day: day(has.end ?? '') }) : has.end ? t('They have :plan now, until :day. Approving this starts the new plan at once, in its place.', { plan: has.name, day: day(has.end) }) : t('They have :plan now, without an end. Approving this starts the new plan at once, in its place.', { plan: has.name })}
                            </Warning>
                        )}
                    </CardContent>
                    {shorter > 0 && <CardContent><p className="saas:text-sm">{t('The new period is :count days shorter, as they kept their plan for that long after the last one ended.', { count: shorter })}</p></CardContent>}
                    {(approves || rejects || refunds) && (
                        <CardFooter className="saas:flex-wrap saas:gap-2">
                            {approves && <Button onClick={() => setChoice('approve')}>{t('Approve')}</Button>}
                            {rejects && <Button variant="outline" onClick={() => setChoice('reject')}>{t('Reject')}</Button>}
                            {refunds && <Button variant="outline" onClick={() => setRefunding(true)}>{t('Record refund')}</Button>}
                        </CardFooter>
                    )}
                </Card>

                {online ? <AtMidtrans payment={payment} online={online} waits={waits} /> : <Card>
                    <CardHeader><CardTitle>{t('Proof')}</CardTitle></CardHeader>
                    <CardContent>
                        {payment.proof === 'picture' && <a href={`${url}/proof`} target="_blank" rel="noopener"><img src={`${url}/proof`} alt={t('The proof of :customer', { customer: customer.name })} className="saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" /></a>}
                        {payment.proof === 'pdf' && <Button variant="outline" asChild><a href={`${url}/proof`}>{t('Download the PDF')}</a></Button>}
                        {payment.proof === null && <p className="saas:text-sm saas:text-muted-foreground">{payment.status === 'pending' ? t('The customer has not sent one yet.') : t('There is none. The proof of a rejected payment is not kept.')}</p>}
                    </CardContent>
                </Card>}
            </div>

            {refunding && <Refund payment={payment} customer={customer.name} plan={payment.plan} labels={labels} amounts={amounts} onClose={() => setRefunding(false)} />}
            {choice && (
                <Confirm question={choice === 'approve' ? t('Approve :amount?', { amount }) : t('Reject this payment?')} action={choice === 'approve' ? t('Approve payment') : t('Reject')} onClose={() => setChoice(null)}
                    fields={['note']}
                    more={(errors) => (
                        <Field id="note" required={choice === 'reject'} label={choice === 'approve' ? t('Note for the customer') : t('What is wrong')} help={t('The customer reads this in the mail and on the invoice.')} error={errors.note}>
                            {(control) => <Textarea {...control} rows={3} maxLength={500} value={note} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)} />}
                        </Field>
                    )}
                    send={(options) => router.post(`${url}/${choice}`, { note }, options)}>
                    {choice === 'approve' && online?.replaces ? t('This payment takes the place of the one that went back. The plan of :customer stays as it is.', { customer: customer.name }) : choice === 'approve' ? t(':customer gets :plan. This can\'t be undone here.', { customer: customer.name, plan: payment.plan }) : online ? t('Only when you are sure that nothing was paid. :customer can pay in another way then.', { customer: customer.name }) : t(':customer can send another proof. This one is deleted.', { customer: customer.name })}
                </Confirm>
            )}
        </div>
    );
}

function AtMidtrans({ payment, online, waits }: { payment: Refundable; online: Gateway; waits: boolean }) {
    // As Midtrans writes it: "111000.00".
    const other = online.amount && (Number(online.amount) !== payment.amount || online.currency !== payment.currency) ? money(Number(online.amount), online.currency ?? payment.currency) : null;
    const gone = online.unrecorded || (waits && online.back !== 0);

    return (
        <Card>
            <CardHeader><CardTitle>Midtrans</CardTitle></CardHeader>
            <CardContent className="saas:grid saas:gap-5">
                {online.sandbox && <Warning>{t('This is a test in the sandbox of Midtrans: there is no real money.')}</Warning>}
                {online.stuck && <Warning>{t('Midtrans can\'t say what became of this payment. Look for the order there. If nothing was paid, reject it here.')}</Warning>}
                {waits && !online.came && !online.stuck && <Warning>{t('Midtrans has doubts about this card. Accept or refuse it in Midtrans, and this follows by itself.')}</Warning>}
                {online.came && other && <Warning>{t('Another amount came than the invoice asks: :amount.', { amount: other })}</Warning>}
                {gone && <Warning>{online.back === null ? t('Midtrans says that a part of this money went back. Look there how much, and note it here with "Record refund".') : t('Midtrans says that :amount of this money went back. Note it here with "Record refund".', { amount: money(online.back, payment.currency) })}{online.unrecorded && <> {t('Until then they get no credit for it.')}</>}</Warning>}
                <Facts facts={[
                    [t('Status at Midtrans'), online.status ? statusAtMidtrans(online.status) : t('No way to pay chosen yet')],
                    ...(online.type ? [[t('Way to pay'), typeAtMidtrans(online.type)] as [string, string]] : []),
                    [t('Order at Midtrans'), online.order],
                    ...(online.transaction ? [[t('Transaction'), online.transaction] as [string, string]] : []),
                ]} />
            </CardContent>
        </Card>
    );
}

/** What Midtrans may say later, before there are words for it here. */
const asItIs = (word: string) => word.replaceAll('_', ' ');

function statusAtMidtrans(status: string): string {
    switch (status) {
        case 'capture': return t('Card charged');
        case 'settlement': return t('Money received');
        case 'authorize': return t('Card approved, not charged yet');
        case 'pending': return t('Waiting for the customer to pay');
        case 'deny': return t('Refused');
        case 'cancel': return t('Cancelled');
        case 'expire': return t('Not paid in time');
        case 'failure': return t('Failed');
        case 'refund': return t('Refunded');
        case 'partial_refund': return t('Partly refunded');
        case 'chargeback': return t('Taken back by the card holder');
        case 'partial_chargeback': return t('Partly taken back by the card holder');
        default: return asItIs(status);
    }
}

function typeAtMidtrans(type: string): string {
    switch (type) {
        case 'credit_card': return t('Card');
        case 'bank_transfer': return t('Virtual account');
        case 'echannel': return t('Mandiri bill payment');
        case 'permata': return t('Permata virtual account');
        case 'cstore': return t('Convenience store');
        case 'gopay': return 'GoPay';
        case 'shopeepay': return 'ShopeePay';
        case 'qris': return 'QRIS';
        case 'akulaku': return 'Akulaku';
        case 'kredivo': return 'Kredivo';
        default: return asItIs(type);
    }
}
