import { t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardHeader, CardTitle, Label, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, useForm } from '@inertiajs/react';
import { Check, Copy, FileText, Upload } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react';
import { control, day, Problem, useFirstWrong, Warning } from '../../form';
import { forWhat, InvoiceState, PrintButton, Sums, type Account, type Attempt, type Invoice, type Parts } from '../../invoices';
import { money } from '../../state';

interface Props {
    invoice: Invoice & Parts;
    /** So many days of the new period they had already. */
    shorter: number;
    /** Where the list is: an app can put it elsewhere. */
    list: string;
    /** The last transfer. */
    payment: { status: string; account: Account | null; message: string; day: string; hasProof: boolean } | null;
    /** What came of each attempt, the last one first. */
    history: Attempt[];
    takesProof: boolean;
    /** Whether they can pay through Midtrans now, and what they did there: opened its page, or chose a way to pay on it. */
    midtrans: { offered: boolean; state: 'open' | 'chosen' | 'review' | null };
    maxKilobytes: number;
    /** Whom to ask, as the invoice says. */
    ask: string;
    impersonating: boolean;
}

export default function MyInvoicesShow({ invoice, shorter, list, payment, history, takesProof, midtrans, maxKilobytes, ask, impersonating }: Props) {
    useBreadcrumbs([{ label: t('Invoices'), href: list }, { label: invoice.number }]);
    const url = `${list}/${invoice.id}`;
    const total = money(invoice.total, invoice.currency);
    const back = history.reduce((sum, one) => sum + one.refunded, 0);
    // Money that came, or that may have: then nobody should read that it is still to be paid.
    const looking = invoice.state === 'review';
    const toPay = invoice.status === 'open' && !looking;
    const rejected = toPay && payment?.status === 'failed';
    const account = takesProof ? payment?.account : null;
    const mail = <a href={`mailto:${ask}`} className="saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]">{ask}</a>;

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={invoice.number} />
            <PageHeader title={invoice.number} description={forWhat(invoice)} back={{ href: list, label: t('Back to invoices') }} actions={<PrintButton href={`${url}/print`} number={invoice.number} />} />
            {impersonating && <Warning>{t('You are using the panel as someone else, so you can only look.')}</Warning>}

            <div className="saas:grid saas:items-start saas:gap-6 saas:xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Card className="saas:gap-6">
                    <CardContent className="saas:grid saas:gap-4">
                        <dl className="saas:flex saas:flex-wrap saas:items-start saas:gap-x-8 saas:gap-y-4 saas:text-sm">
                            <div className="saas:mr-auto">
                                <dt className="saas:text-muted-foreground">{toPay ? t('Amount due') : t('Total')}</dt>
                                <dd className={`saas:text-3xl saas:font-semibold saas:tracking-tight saas:tabular-nums ${invoice.status === 'void' ? 'saas:text-muted-foreground saas:line-through' : ''}`}>{total}</dd>
                            </div>
                            {toPay && <div><dt className="saas:text-muted-foreground">{t('Due date')}</dt><dd className="saas:mt-1 saas:font-medium">{day(invoice.due)}</dd></div>}
                            <div><dt className="saas:text-muted-foreground">{t('Status')}</dt><dd className="saas:mt-1"><InvoiceState state={invoice.state} /></dd></div>
                        </dl>
                        {rejected && <Warning><p>{t('We could not accept the proof you sent.')}</p>{payment?.message && <p className="saas:whitespace-pre-line saas:[overflow-wrap:anywhere]">{payment.message}</p>}</Warning>}
                        <p className="saas:text-sm">{next()}</p>
                        {!rejected && payment?.message && <p className="saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]">{payment.message}</p>}
                        {payment?.hasProof && <Button variant="outline" className="saas:w-fit" asChild><a href={`${url}/proof`} target="_blank" rel="noopener">{t('See the proof you sent')}</a></Button>}
                    </CardContent>

                    {(midtrans.offered || takesProof) && (
                        <CardContent className={`saas:grid saas:gap-6 saas:border-t saas:border-border saas:pt-6 ${midtrans.offered && takesProof ? 'saas:lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] saas:lg:gap-8' : ''}`}>
                            {midtrans.offered && <Online url={`${url}/midtrans`} total={total} state={midtrans.state} disabled={impersonating} />}
                            {takesProof && (
                                <section aria-labelledby="transfer" className={midtrans.offered ? 'saas:grid saas:content-start saas:gap-6 saas:max-lg:border-t saas:max-lg:border-border saas:max-lg:pt-6 saas:lg:border-l saas:lg:border-border saas:lg:pl-8' : 'saas:grid saas:gap-6 saas:lg:grid-cols-2 saas:lg:gap-8'}>
                                    <div className="saas:grid saas:content-start saas:gap-4">
                                        <Way id="transfer" title={t('Bank transfer')}>{t('Transfer exactly this amount, with the invoice number as the message.')}</Way>
                                        {account && (
                                            <dl className="saas:grid saas:gap-1 saas:text-sm">
                                                <Detail label={t('Bank')}>{account.bank}</Detail>
                                                <Detail label={t('Account number')} copy={account.number}>{account.number}</Detail>
                                                <Detail label={t('Account holder')}>{account.holder}</Detail>
                                                <Detail label={t('Amount')} copy={String(invoice.total)}>{total}</Detail>
                                                <Detail label={t('Transfer message')} copy={invoice.number}>{invoice.number}</Detail>
                                            </dl>
                                        )}
                                        {account?.instructions && <p className="saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]">{account.instructions}</p>}
                                    </div>
                                    {!impersonating && <Proof url={`${url}/proof`} maxKilobytes={maxKilobytes} />}
                                </section>
                            )}
                        </CardContent>
                    )}
                </Card>

                <div className="saas:grid saas:gap-6">
                    <Card>
                        <CardHeader><CardTitle>{t('Details')}</CardTitle></CardHeader>
                        <CardContent className="saas:grid saas:gap-4">
                            <Sums invoice={invoice} />
                            {shorter > 0 && <p className="saas:text-sm saas:text-muted-foreground">{t('The new period is :count days shorter, as you kept your plan for that long after the last one ended.', { count: shorter })}</p>}
                            {toPay && invoice.credit > 0 && <p className="saas:text-sm saas:text-muted-foreground">{t('If you pay later than the invoice date, the new period is shorter by the days of your current plan that you used until then.')}</p>}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>{t('History')}</CardTitle></CardHeader>
                        <CardContent><History invoice={invoice} history={history} /></CardContent>
                    </Card>
                </div>
            </div>
            <p className="saas:text-sm saas:text-muted-foreground">{t('Questions about this invoice?')} {mail}</p>
        </div>
    );

    function next(): string {
        switch (true) {
            case invoice.status === 'paid' && back > 0: return t('We received your payment, and refunded :amount.', { amount: money(back, invoice.currency) });
            case invoice.status === 'paid' && !invoice.end: return t('We received your payment. Your next period of :plan starts when the current one ends.', { plan: invoice.plan });
            case invoice.status === 'paid': return t('We received your payment. You have :plan until :day.', { plan: invoice.plan, day: day(invoice.end ?? '') });
            case looking && payment?.status === 'review' && midtrans.state !== 'review': return t('We received your proof on :day. We check whether the money is there, and send you an email.', { day: day(payment?.day ?? '') });
            case looking: return t('We are checking your payment through Midtrans. You need not do anything, and please do not pay again.');
            case invoice.status === 'void': return t('This invoice is no longer valid. Do not pay it.');
            case midtrans.offered && takesProof: return t('Choose one way to pay: online, and your plan starts by itself, or by bank transfer, and it starts when we have checked your proof.');
            case midtrans.offered: return t('Pay online, and your plan starts by itself, mostly within a few minutes.');
            case takesProof: return t('Transfer the amount, then send us the proof. Your plan starts when we have checked it.');
            default: return t('You can\'t send another proof here. Contact us about this invoice.');
        }
    }
}

function Way({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <div className="saas:grid saas:gap-1">
            <h2 id={id} className="saas:text-[15px] saas:font-semibold">{title}</h2>
            <p className="saas:text-sm saas:text-muted-foreground">{children}</p>
        </div>
    );
}

/** On to the page of Midtrans. It gives the same page again for as long as that can be paid on. */
function Online({ url, total, state, disabled }: { url: string; total: string; state: string | null; disabled: boolean }) {
    const form = useForm<{ midtrans?: string }>({});

    return (
        <section aria-labelledby="online" className="saas:grid saas:content-start saas:gap-4">
            <Way id="online" title={t('Pay online')}>{t('With QRIS, an e-wallet, a virtual account or a card, on the page of Midtrans.')}</Way>
            {state === 'chosen' && <p className="saas:text-sm">{t('We are waiting for your payment. Did you pay already? Then it can take a few minutes, and you need not do anything.')}</p>}
            {form.errors.midtrans && <Warning>{form.errors.midtrans}</Warning>}
            <Button className="saas:h-auto saas:min-h-10 saas:w-full saas:whitespace-normal saas:sm:w-fit" disabled={disabled || form.processing} onClick={() => form.post(url, { preserveScroll: true })}>
                {state === null ? t('Pay :amount', { amount: total }) : t('Open the payment page again')}
            </Button>
        </section>
    );
}

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

function Proof({ url, maxKilobytes }: { url: string; maxKilobytes: number }) {
    const form = useForm<{ proof: File | null }>({ proof: null });
    const file = form.data.proof;
    const [picture, setPicture] = useState<string | null>(null);
    const [over, setOver] = useState(false);
    const megabytes = (bytes: number) => Math.max(0.1, Math.round(bytes / 104857.6) / 10);
    const size = megabytes(maxKilobytes * 1024);
    const [tried, setTried] = useState(false);
    const unfit = file === null ? undefined
        : file.type !== '' && !TYPES.includes(file.type) ? t('Choose a JPG, PNG, WebP or PDF.')
            : file.size > maxKilobytes * 1024 ? t('This file is too large. It can have :size MB at most.', { size }) : undefined;

    const problem = unfit ?? form.errors.proof ?? (tried && file === null ? t('Choose the file first.') : undefined);
    useFirstWrong(problem);

    useEffect(() => {
        const shown = file?.type.startsWith('image/') ? URL.createObjectURL(file) : null;
        setPicture(shown);
        return () => { if (shown) URL.revokeObjectURL(shown); };
    }, [file]);

    const choose = (chosen?: File) => {
        if (!chosen || form.processing) return;
        form.clearErrors();
        form.setData('proof', chosen);
    };
    const drag = (event: DragEvent, on: boolean) => { event.preventDefault(); setOver(on); };

    return (
        <form noValidate className="saas:grid saas:content-start saas:gap-3" onSubmit={(event) => { event.preventDefault(); setTried(true); if (file && !unfit) form.post(url, { preserveScroll: true, forceFormData: true }); }}>
            <Label htmlFor="proof">{t('Proof of transfer')}<span className="saas:text-destructive" aria-hidden>*</span></Label>
            <label onDragOver={(event) => drag(event, true)} onDragLeave={(event) => drag(event, false)} onDrop={(event) => { drag(event, false); choose(event.dataTransfer.files[0]); }}
                className={`saas:flex saas:min-h-24 saas:cursor-pointer saas:items-center saas:gap-4 saas:rounded-md saas:border saas:border-dashed saas:p-4 saas:text-sm saas:hover:bg-muted/50 saas:has-focus-visible:outline-2 saas:has-focus-visible:outline-offset-2 saas:has-focus-visible:outline-foreground ${over ? 'saas:border-foreground saas:bg-muted' : 'saas:border-muted-foreground/50'}`}>
                <input {...control('proof', { required: true, help: true, error: problem })} type="file" accept={TYPES.join(',')} className="saas:sr-only" onChange={(event: ChangeEvent<HTMLInputElement>) => choose(event.target.files?.[0])} />
                {picture ? <img src={picture} alt="" className="saas:size-16 saas:shrink-0 saas:rounded-sm saas:object-cover" />
                    : file ? <FileText aria-hidden="true" className="saas:size-8 saas:shrink-0 saas:text-muted-foreground" /> : <Upload aria-hidden="true" className="saas:size-5 saas:shrink-0 saas:text-muted-foreground" />}
                <span className="saas:grid saas:min-w-0 saas:gap-0.5">
                    <span className="saas:font-medium saas:[overflow-wrap:anywhere]">{file ? file.name : t('Choose a file, or drop it here')}</span>
                    <span id="proof-help" className="saas:text-muted-foreground">{file ? <>{t(':size MB', { size: megabytes(file.size) })} · <span className="saas:underline saas:underline-offset-4">{t('Choose another file')}</span></> : t('JPG, PNG, WebP or PDF, :size MB at most.', { size })}</span>
                </span>
            </label>
            <Problem id="proof-error" message={problem} />
            <Button type="submit" variant={file ? 'default' : 'outline'} className="saas:w-full saas:sm:w-fit" disabled={form.processing}>{t('Send the proof')}</Button>
        </form>
    );
}

/** A line of the account. What has to be exactly so in the app of the bank can be copied. */
function Detail({ label, copy, children }: { label: string; copy?: string; children: string }) {
    const [copied, setCopied] = useState(false);
    const put = async (text: string) => {
        await navigator.clipboard?.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="saas:grid saas:min-h-8 saas:grid-cols-[minmax(0,1fr)_2rem] saas:items-center saas:sm:grid-cols-[7.5rem_minmax(0,1fr)_2rem] saas:gap-x-2">
            <dt className="saas:text-muted-foreground saas:max-sm:col-span-2">{label}</dt>
            <dd className="saas:font-medium saas:tabular-nums saas:[overflow-wrap:anywhere]">{children}</dd>
            {copy !== undefined && <dd><Button type="button" variant="ghost" size="icon" className="saas:size-8" aria-label={copied ? t('Copied') : t('Copy :text', { text: children })} onClick={() => put(copy)}>{copied ? <Check /> : <Copy />}</Button></dd>}
        </div>
    );
}

/** What happened so far, the first on top. */
function History({ invoice, history }: { invoice: Invoice; history: Attempt[] }) {
    const said = ({ method, status }: Attempt) => {
        const online = method === 'midtrans';
        switch (status) {
            case 'paid': return online ? t('Paid online') : t('Paid by bank transfer');
            case 'review': return online ? t('Payment in review') : t('Proof sent, in review');
            case 'refunded': return t('Payment refunded');
            default: return online ? t('Payment not accepted') : t('Proof not accepted');
        }
    };
    const events: { what: string; when?: string; more?: string }[] = [
        { what: t('Invoice issued'), when: invoice.issued },
        ...[...history].reverse().map((one) => ({ what: said(one), when: one.day, more: one.refunded > 0 ? t('Refunded: :amount', { amount: money(one.refunded, one.currency) }) : undefined })),
        ...(invoice.status === 'void' ? [{ what: t('No longer valid') }] : []),
    ];

    return (
        <ol className="saas:ml-1 saas:text-sm">
            {events.map(({ what, when, more }, index) => (
                <li key={index} className="saas:relative saas:border-l saas:border-border saas:pb-5 saas:pl-5 saas:last:border-transparent saas:last:pb-0">
                    <span aria-hidden="true" className={`saas:absolute saas:top-1.5 saas:-left-1 saas:size-2 saas:rounded-full ${index === events.length - 1 ? 'saas:bg-foreground' : 'saas:bg-muted-foreground'}`} />
                    <p className="saas:font-medium">{what}</p>
                    {when && <p className="saas:text-muted-foreground">{day(when)}</p>}
                    {more && <p>{more}</p>}
                </li>
            ))}
        </ol>
    );
}
