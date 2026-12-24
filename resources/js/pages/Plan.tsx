import { t } from '@imajiner/admin-sdk';
import { Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Input, PageHeader, Textarea, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { useState, type ChangeEvent } from 'react';
import { Confirm } from '../confirm';
import { day, Field, less, useImpact, Warning, type Impact } from '../form';
import { amount, money, onOff, type Included } from '../state';

interface Mine {
    /** The id of the product. */
    product: number;
    name: string; interval: string; status: string; end: string | null; graceEnd: string | null;
    /** Its end has passed, and what follows starts within minutes. */
    over: boolean;
    /** They keep it for as long as we look at their proof. */
    held: boolean;
    /** What comes at the end: "never", "paid", "held", "same", "next", "grace" or "end". */
    then: string;
    /** Until when, with the period that they paid early. */
    paidUntil: string | null;
    cancelled: boolean; graceDays: number;
    next: { name: string; free: boolean } | null;
}
interface Product {
    id: number; name: string; description: string | null; currency: string; trialDays: number;
    /** `credit` comes off for days they paid and will not use. `shorter`: so many days of the new period they had already. `total` is what there is to pay, with the tax that comes on top. */
    prices: { interval: string; price: number; shorter: number; credit: number; total: number }[];
    includes: Included[];
    options: { what: What; interval: string }[];
}
type What = 'trial' | 'start' | 'buy' | 'next' | 'cancel' | 'keep';
interface Choice { what: What; product?: Product; interval?: string }
interface BillTo { name: string; address: string; taxNumber: string }

interface Props {
    /** Where this page is: an app can put it elsewhere. */
    url: string;
    /** The plan as it was when this page was loaded: nobody changes what they haven't seen. */
    version: string;
    plan: Mine | null;
    /** Whether there is an invoice for the next period before this one ends. */
    renews: boolean;
    has: Included[];
    lost: Impact;
    products: Product[];
    may: { cancel: boolean; keep: boolean };
    labels: Record<string, string>;
    /** Which of those are features. */
    features: string[];
    /** And which are an amount a month. */
    amounts: string[];
    /** What they have to pay. `waits`: they sent a proof or their money came, and we look at it. */
    invoice: { number: string; total: number; currency: string; due: string; waits: boolean; url: string } | null;
    /** Whom an invoice is made out to. Null when nothing can be bought. */
    billTo: BillTo | null;
    contact: { text: string; url: string | null } | null;
    /** Staff who use the panel as this person only look. */
    impersonating: boolean;
}

const WITHOUT = () => t('Then you have what comes without a plan.');

export default function Plan({ url, version, plan, renews, has, lost, products, may, labels, features, amounts, invoice, billTo, contact, impersonating }: Props) {
    useBreadcrumbs([{ label: t('Plan') }]);
    const [choice, setChoice] = useState<Choice | null>(null);
    // What can't be bought here now, they can ask for.
    const ask = products.some(({ prices }) => prices.some(({ price }) => price > 0)) && !invoice?.waits && (!renews || plan?.then === 'never');
    const later = plan !== null && Object.keys(lost).length > 0;

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Plan')} />
            <PageHeader title={t('Your plan')} description={t('It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.')} />
            {impersonating && <Warning>{t('You are using the panel as someone else. Change a plan on the page of the customer.')}</Warning>}

            {invoice && (
                <Card>
                    <CardHeader>
                        <CardTitle>{invoice.waits ? t('We are looking at your payment') : t('You have an invoice to pay')}</CardTitle>
                        <CardDescription>
                            {invoice.waits ? t('You get an email about :number when we have checked it.', { number: invoice.number }) : t(':number: :total, by :day.', { number: invoice.number, total: money(invoice.total, invoice.currency), day: day(invoice.due) })}
                        </CardDescription>
                    </CardHeader>
                    <CardFooter><Button variant={invoice.waits ? 'outline' : 'default'} asChild><Link href={invoice.url}>{invoice.waits ? t('Open the invoice') : t('Pay')}</Link></Button></CardFooter>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="saas:flex saas:flex-wrap saas:items-center saas:gap-2">
                        <span className="saas:[overflow-wrap:anywhere]">{plan?.name ?? t('You have no plan')}</span>
                        {plan?.status === 'trialing' && <Badge variant="success">{t('On trial')}</Badge>}
                        {plan?.status === 'grace' && <Badge variant="warning">{t('Period over')}</Badge>}
                        {plan?.cancelled && <Badge variant="secondary">{t('Cancelled')}</Badge>}
                    </CardTitle>
                    <CardDescription>{plan === null ? t('This is what you have without a plan.') : <Until plan={plan} renews={renews} />}</CardDescription>
                </CardHeader>
                <CardContent className="saas:grid saas:gap-5">
                    <Includes items={has} />
                    {later && <Lost lost={lost} labels={labels} features={features} amounts={amounts} later />}
                </CardContent>
                {!impersonating && (may.keep || may.cancel) && (
                    <CardFooter className="saas:gap-2">
                        {may.keep && <Button variant="outline" onClick={() => setChoice({ what: 'keep' })}>{plan?.cancelled ? t('Don\'t cancel') : t('Undo the change')}</Button>}
                        {may.cancel && <Button variant="outline" onClick={() => setChoice({ what: 'cancel' })}>{t('Cancel plan')}</Button>}
                    </CardFooter>
                )}
            </Card>

            {products.length > 0 && (
                <section className="saas:grid saas:gap-4" aria-labelledby="plans">
                    <div className="saas:grid saas:gap-1">
                        <h2 id="plans" className="saas:text-lg saas:font-medium">{t('All plans')}</h2>
                        {ask && <p className="saas:text-sm saas:text-muted-foreground"><Ask contact={contact} /></p>}
                    </div>
                    <div className="saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3">
                        {products.map((product) => <Offer key={product.id} product={product} mine={plan?.product === product.id} readOnly={impersonating} onChoose={(what, interval) => setChoice({ what, product, interval })} />)}
                    </div>
                </section>
            )}
            {choice && <ChoiceDialog choice={choice} url={url} version={version} plan={plan} labels={labels} features={features} amounts={amounts} billTo={billTo} renews={renews} open={invoice?.number} onClose={() => setChoice(null)} />}
        </div>
    );
}

/** Until when they have it, and what that end means. */
function Until({ plan, renews }: { plan: Mine; renews: boolean }) {
    if (plan.status === 'grace' && plan.held) return t('Your period is over. You keep what you have while we look at your payment.');
    if (plan.then === 'held') return t('Paid until :day. You can\'t pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.', { day: day(plan.end ?? '') });
    if (plan.over) return t('This period is over. What comes next starts within a few minutes.');
    if (plan.then === 'never') return t('It has no end date.');
    const until = day((plan.status === 'grace' ? plan.graceEnd : plan.end) ?? '');
    if (plan.status === 'grace') {
        return <>{plan.end && t('Your period ended on :day.', { day: day(plan.end) })} {t('You keep what you have until :day.', { day: until })} {plan.then === 'next' ? t('Then you get :plan.', { plan: plan.next?.name ?? '' }) : WITHOUT()}</>;
    }

    return <>{t('Until :day.', { day: until })} {what(plan, renews)}</>;
}

function what({ then, next, graceDays, paidUntil, cancelled }: Mine, renews: boolean): string {
    switch (then) {
        case 'same': return t('Then it goes on by itself. It costs nothing.');
        case 'paid': return `${t('You paid for the next period too: that is until :day.', { day: day(paidUntil ?? '') })}${cancelled ? ` ${WITHOUT()}` : ''}`;
        case 'next': return next?.free ? t('Then you get :plan.', { plan: next.name }) : renews ? t('Then you get :plan. You get an invoice for it before that day.', { plan: next?.name ?? '' }) : t('Then you get :plan. Ask us before that day how to pay for it.', { plan: next?.name ?? '' });
        case 'grace': return renews ? t('The next period starts when you pay its invoice, which you get before that day. If you don\'t, you keep what you have for :count more days, and then you have what comes without a plan.', { count: graceDays }) : t('To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.', { count: graceDays });
        default: return WITHOUT();
    }
}

function Includes({ items }: { items: Included[] }) {
    return (
        <dl className="saas:grid saas:gap-2 saas:text-sm">
            {items.map(({ label, feature, value, monthly }) => (
                <div key={label} className="saas:flex saas:justify-between saas:gap-4">
                    <dt className="saas:text-muted-foreground">{label}</dt>
                    <dd className="saas:font-medium saas:tabular-nums">{feature ? onOff(value === 1) : amount(value, monthly)}</dd>
                </div>
            ))}
        </dl>
    );
}

/** Whom to ask for what has to be paid. */
function Ask({ contact }: { contact: Props['contact'] }) {
    if (contact === null) return t('To get a plan that has a price, contact us.');

    return <>{t('To get a plan that has a price, contact us:')} {contact.url ? <a href={contact.url} className="saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]">{contact.text}</a> : <span className="saas:font-medium saas:text-foreground">{contact.text}</span>}</>;
}

const cost = (price: number, interval: string, currency: string) => (price === 0 ? t('Free') : interval === 'year' ? t(':price a year', { price: money(price, currency) }) : t(':price a month', { price: money(price, currency) }));

function Offer({ product, mine, readOnly, onChoose }: { product: Product; mine: boolean; readOnly: boolean; onChoose: (what: What, interval: string) => void }) {
    const { options, prices, currency } = product;
    const label = (what: What, interval: string) => {
        const said = what === 'trial' ? t('Try it for :count days', { count: product.trialDays }) : what === 'start' ? t('Take this plan') : what === 'buy' ? t('Buy') : t('Take it after this period');

        return (what === 'buy' || what === 'next') && new Set(prices.map((one) => cost(one.price, one.interval, currency))).size > 1 ? `${said} (${interval === 'year' ? t('By the year') : t('By the month')})` : said;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="saas:flex saas:flex-wrap saas:items-center saas:gap-2">
                    <span className="saas:[overflow-wrap:anywhere]">{product.name}</span>
                    {mine && <Badge variant="secondary">{t('Your plan')}</Badge>}
                </CardTitle>
                <div className="saas:font-medium">{[...new Set(prices.map(({ price, interval }) => cost(price, interval, currency)))].map((said) => <p key={said}>{said}</p>)}</div>
                {prices.some(({ price, credit, total }) => total > price - credit) && <p className="saas:text-sm saas:text-muted-foreground">{t('Tax comes on top.')}</p>}
                {product.description && <CardDescription className="saas:whitespace-pre-line saas:[overflow-wrap:anywhere]">{product.description}</CardDescription>}
            </CardHeader>
            <CardContent className="saas:flex-1"><Includes items={product.includes} /></CardContent>
            {!readOnly && options.length > 0 && (
                <CardFooter className="saas:flex-wrap saas:gap-2">
                    {options.map(({ what, interval }) => (
                        <Button key={what + interval} className="saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal" variant={what === 'next' || (what === 'trial' && options.some((option) => option.what === 'buy')) ? 'outline' : 'default'} aria-label={`${product.name}: ${label(what, interval)}`} onClick={() => onChoose(what, interval)}>{label(what, interval)}</Button>
                    ))}
                </CardFooter>
            )}
        </Card>
    );
}

/** What goes out of use, now or at the end of the period, in the words of the app. */
function Lost({ lost, labels, features, amounts, later = false }: { lost: Impact; labels: Record<string, string>; features: string[]; amounts: string[]; later?: boolean }) {
    const gone = Object.entries(lost).filter(([key]) => !amounts.includes(key));
    const monthly = less(lost, labels, amounts);
    const things = gone.map(([key, count]) => (features.includes(key) ? labels[key] : `${labels[key]}: ${count}`)).join(', ');
    const items = gone.some(([key]) => !features.includes(key));

    return (
        <Warning>
            {gone.length > 0 && <p>{later ? t('As things are now, this goes out of use then: :things.', { things }) : t('This goes out of use: :things.', { things })} {t('Nothing is deleted.')}</p>}
            {monthly !== null && <p>{later ? t('As things are now, you have less per month then: :things.', { things: monthly }) : t('You have less per month: :things.', { things: monthly })}</p>}
            {items && <p>{later ? t('The newest go first. To choose yourself, switch off what you can miss before that day.') : t('The newest go first. To choose yourself, switch off what you can miss first.')}</p>}
        </Warning>
    );
}

function ChoiceDialog({ choice: { what, product, interval }, url, version, plan, labels, features, amounts, billTo, renews, open, onClose }: {
    choice: Choice; url: string; version: string; plan: Mine | null; labels: Record<string, string>; features: string[]; amounts: string[]; billTo: BillTo | null; renews: boolean;
    /** The number of the invoice they have to pay now. */
    open?: string; onClose: () => void;
}) {
    const [to, setTo] = useState(billTo ?? { name: '', address: '', taxNumber: '' });
    const [refused, setRefused] = useState<object>({});
    const values = { product: product?.id, interval };
    const impact = useImpact(`${url}/${what}/impact`, values, refused);
    const name = product?.name ?? plan?.name ?? '';
    const end = plan?.end ? day(plan.end) : '';
    const price = product?.prices.find((one) => one.interval === interval);
    const replaced = open ? t('Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.', { number: open }) : '';
    const said = {
        trial: { title: t('Try :plan?', { plan: name }), action: t('Start the trial'), text: [t('You get it now, for :count days. It costs nothing and stops by itself.', { count: product?.trialDays ?? 0 }), t('You can try one plan, once.')] },
        start: { title: t('Take :plan?', { plan: name }), action: t('Take this plan'), text: [t('It starts now, goes on by itself, and costs nothing.')] },
        buy: {
            title: t('Buy :plan?', { plan: name }), action: t('Make the invoice'), text: [
                price ? t('You get an invoice of :total, for :period.', { total: money(price.total, product?.currency ?? ''), period: interval === 'year' ? t('a year') : t('a month') }) : '',
                price && price.credit > 0 ? t('The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.', { price: money(price.price, product?.currency ?? ''), credit: money(price.credit, product?.currency ?? '') }) : '',
                plan?.status === 'grace' ? t('It follows on your period that ended on :day, so that is the day it counts from.', { day: end }) : t('The plan starts when we have your payment, in place of what you have.'),
                plan?.status === 'trialing' ? t('Days of your trial that are left by then are not kept.') : '',
                price && price.shorter > 0 ? t('The new period is :count days shorter, as you kept your plan for that long after the last one ended.', { count: price.shorter }) : '',
                replaced,
            ],
        },
        next: { title: t('Take :plan after this period?', { plan: name }), action: t('Take it after this period'), text: [t('You keep what you have until :day. Then you get :plan.', { day: end, plan: name }), price && price.price > 0 ? (renews ? t('It costs :price. You get an invoice before that day.', { price: cost(price.price, price.interval, product?.currency ?? '') }) : t('It costs :price. Ask us before that day how to pay for it.', { price: cost(price.price, price.interval, product?.currency ?? '') })) : t('It costs nothing.'), replaced, t('You can undo this until then.')] },
        cancel: { title: t('Cancel :plan?', { plan: name }), action: t('Cancel plan'), text: [t('You keep it until :day.', { day: plan?.paidUntil ? day(plan.paidUntil) : end }), WITHOUT(), open ? t('Invoice :number is no longer valid then, unless you sent a proof for it.', { number: open }) : '', t('You can undo this until then.')] },
        keep: { title: t('Keep :plan?', { plan: name }), action: t('Yes, undo it'), text: [t('What you chose for after this period is undone.')] },
    }[what];

    return (
        <Confirm title={said.title} action={said.action} back={t('Back')} destructive={what === 'cancel'} ready={impact !== null} onClose={onClose}
            more={(
                <>
                    {impact !== null && Object.keys(impact).length > 0 && <Lost lost={impact} labels={labels} features={features} amounts={amounts} later={what === 'next' || what === 'cancel' || what === 'buy'} />}
                    {what === 'buy' && <Recipient to={to} onChange={setTo} />}
                </>
            )}
            send={(options) => router.post(`${url}/${what}`, { ...values, version, confirmed: impact, ...(what === 'buy' && to) }, { ...options, onError: (errors) => { setRefused(errors); options.onError(errors); } })}>
            {said.text.filter(Boolean).join(' ')}
        </Confirm>
    );
}

/** Whom the invoice is made out to. Only the name is always there. */
function Recipient({ to, onChange }: { to: BillTo; onChange: (to: BillTo) => void }) {
    const text = (id: keyof BillTo) => ({ id, value: to[id], onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...to, [id]: e.target.value }) });

    return (
        <div className="saas:grid saas:gap-4">
            <Field id="name" label={t('Name on the invoice')}><Input maxLength={100} autoComplete="organization" {...text('name')} /></Field>
            <Field id="address" label={t('Address (optional)')}><Textarea rows={2} maxLength={500} autoComplete="street-address" {...text('address')} /></Field>
            <Field id="taxNumber" label={t('Tax number (optional)')}><Input maxLength={50} autoComplete="off" {...text('taxNumber')} /></Field>
        </div>
    );
}
