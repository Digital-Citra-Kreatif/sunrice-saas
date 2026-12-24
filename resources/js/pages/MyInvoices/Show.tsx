import { t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Input, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, useForm } from '@inertiajs/react';
import { Check, Copy } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { day, Field, Warning } from '../../form';
import { Attempts, Facts, forWhat, InvoiceState, PrintButton, type Account, type Attempt, type Invoice } from '../../invoices';
import { money } from '../../state';

interface Props {
    /** `start` and `end` are of the period, once it is paid. */
    invoice: Invoice & { start: string | null; end: string | null; renews: boolean; credit: number };
    /** So many days of the new period they had already. */
    shorter: number;
    /** Where the list is: an app can put it elsewhere. */
    list: string;
    /** The last attempt. */
    payment: { status: string; account: Account | null; message: string; day: string; hasProof: boolean } | null;
    /** What came of each attempt. */
    history: Attempt[];
    takesProof: boolean;
    maxKilobytes: number;
    /** Whom to ask, as the invoice says. */
    ask: string;
    impersonating: boolean;
}

export default function MyInvoicesShow({ invoice, shorter, list, payment, history, takesProof, maxKilobytes, ask, impersonating }: Props) {
    useBreadcrumbs([{ label: t('Invoices'), href: list }, { label: invoice.number }]);
    const url = `${list}/${invoice.id}`;
    const total = money(invoice.total, invoice.currency);
    const back = history.reduce((sum, one) => sum + one.refunded, 0);
    const rejected = invoice.status === 'open' && payment?.status === 'failed';

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={invoice.number} />
            <PageHeader title={invoice.number} description={forWhat(invoice)} actions={<PrintButton href={`${url}/print`} number={invoice.number} />} />
            {impersonating && <Warning>{t('You are using the panel as someone else, so you can only look.')}</Warning>}

            <div className="saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2">
                <Card>
                    <CardHeader><CardTitle>{t('Invoice')}</CardTitle></CardHeader>
                    <CardContent>
                        <Facts facts={[
                            [t('State'), <InvoiceState status={invoice.status} />],
                            [t('Total'), total],
                            [t('Date'), day(invoice.issued)],
                            ...(invoice.status === 'open' ? [[t('To be paid by'), day(invoice.due)] as [string, string]] : []),
                            ...(invoice.start && invoice.end ? [[t('Period'), `${day(invoice.start)} – ${day(invoice.end)}`] as [string, string]] : []),
                        ]} />
                    </CardContent>
                </Card>

                {invoice.status === 'open' && takesProof && payment?.account && (
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Pay by bank transfer')}</CardTitle>
                            <CardDescription>{t('Transfer exactly this amount, and put the number of the invoice in the message.')}</CardDescription>
                        </CardHeader>
                        <CardContent className="saas:grid saas:gap-5">
                            <Facts facts={[
                                [t('Amount'), <Copyable text={String(invoice.total)} shown={total} />],
                                [t('Bank'), payment.account.bank],
                                [t('Account number'), <Copyable text={payment.account.number} />],
                                [t('Account holder'), payment.account.holder],
                                [t('Message'), <Copyable text={invoice.number} />],
                            ]} />
                            {payment.account.instructions && <p className="saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]">{payment.account.instructions}</p>}
                        </CardContent>
                    </Card>
                )}

                <Card className="saas:lg:col-span-2">
                    <CardHeader>
                        <CardTitle>{t('What happens next')}</CardTitle>
                        <CardDescription>{next()}</CardDescription>
                    </CardHeader>
                    {(rejected || payment?.message) && (
                        <CardContent>
                            {rejected
                                ? <Warning><p>{t('We could not accept the proof you sent.')}</p>{payment?.message && <p className="saas:whitespace-pre-line saas:[overflow-wrap:anywhere]">{payment.message}</p>}</Warning>
                                : <p className="saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]">{payment?.message}</p>}
                        </CardContent>
                    )}
                    {shorter > 0 && <CardContent><p className="saas:text-sm">{t('The new period is :count days shorter, as you kept your plan for that long after the last one ended.', { count: shorter })}</p></CardContent>}
                    {takesProof && !impersonating && <Proof url={`${url}/proof`} maxKilobytes={maxKilobytes} />}
                    {invoice.status === 'open' && invoice.credit > 0 && <CardContent><p className="saas:text-sm saas:text-muted-foreground">{t(':credit came off for days you paid and would not use. If you pay later than the day of this invoice, the new period is shorter by the days you used until then.', { credit: money(invoice.credit, invoice.currency) })}</p></CardContent>}
                    {payment?.hasProof && <CardFooter><Button variant="outline" asChild><a href={`${url}/proof`} target="_blank" rel="noopener">{t('See the proof you sent')}</a></Button></CardFooter>}
                </Card>

                {history.length > 0 && (
                    <Card className="saas:lg:col-span-2">
                        <CardHeader><CardTitle>{t('Your payments')}</CardTitle></CardHeader>
                        <CardContent><Attempts list={history} mine /></CardContent>
                    </Card>
                )}
            </div>
            <p className="saas:text-sm saas:text-muted-foreground">{t('Questions about this invoice?')} <a href={`mailto:${ask}`} className="saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]">{ask}</a></p>
        </div>
    );

    function next(): string {
        switch (true) {
            case invoice.status === 'paid' && back > 0: return t('Nothing. We have your payment, and sent you back :amount.', { amount: money(back, invoice.currency) });
            case invoice.status === 'paid' && !invoice.end: return t('Nothing. We have your payment. Your next period of :plan starts when the one you have ends.', { plan: invoice.plan });
            case invoice.status === 'paid': return t('Nothing. We have your payment, and you have :plan until :day.', { plan: invoice.plan, day: day(invoice.end ?? '') });
            case payment?.status === 'review': return t('You sent a proof on :day. We look whether the money is there, and send you a mail.', { day: day(payment?.day ?? '') });
            case invoice.status === 'void': return t('Nothing. This invoice is no longer valid, so do not pay it.');
            case takesProof: return t('Send a picture or PDF of the transfer here. We look whether the money is there, and send you a mail.');
            default: return t('You cannot send another proof here. Ask us how to go on.');
        }
    }
}

function Proof({ url, maxKilobytes }: { url: string; maxKilobytes: number }) {
    const form = useForm<{ proof: File | null }>({ proof: null });
    const tooLarge = form.data.proof !== null && form.data.proof.size > maxKilobytes * 1024;
    const size = Math.round(maxKilobytes / 102.4) / 10;

    return (
        <form className="saas:contents" onSubmit={(event) => { event.preventDefault(); form.post(url, { preserveScroll: true, forceFormData: true }); }}>
            <CardContent>
                <Field id="proof" label={t('Proof of the transfer')} help={t('JPG, PNG, WebP or PDF, :size MB at most.', { size })}
                    error={tooLarge ? t('This file is too large. It can have :size MB at most.', { size }) : form.errors.proof}>
                    <Input id="proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="saas:max-w-md" onChange={(e: ChangeEvent<HTMLInputElement>) => { form.clearErrors(); form.setData('proof', e.target.files?.[0] ?? null); }} />
                </Field>
            </CardContent>
            <CardFooter><Button type="submit" disabled={form.processing || form.data.proof === null || tooLarge}>{t('Send the proof')}</Button></CardFooter>
        </form>
    );
}

/** What has to be exactly so in the app of the bank. */
function Copyable({ text, shown = text }: { text: string; shown?: string }) {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        await navigator.clipboard?.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
    };

    return (
        <span className="saas:inline-flex saas:items-center saas:gap-1 saas:tabular-nums">
            {shown}
            <Button type="button" variant="ghost" size="icon" className="saas:size-7" aria-label={copied ? t('Copied') : t('Copy :text', { text: shown })} onClick={copy}>{copied ? <Check /> : <Copy />}</Button>
        </span>
    );
}
