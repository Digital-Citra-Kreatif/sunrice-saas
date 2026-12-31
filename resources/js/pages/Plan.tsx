import { t } from '@imajiner/admin-sdk';
import { Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Input, PageHeader, Textarea, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, router } from '@inertiajs/react';
import { useState, type ChangeEvent } from 'react';
import { Confirm, type Errors } from '../confirm';
import { DueCard, Until, WITHOUT, type Due, type Mine } from '../due';
import { day, Field, less, useImpact, Warning, type Impact } from '../form';
import { amount, count, money, onOff, type Included } from '../state';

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
    may: { cancel: boolean; keep: boolean; details: boolean };
    labels: Record<string, string>;
    /** Which of those are features. */
    features: string[];
    /** And which are an amount a month. */
    amounts: string[];
    invoice: Due | null;
    /** Whom an invoice is made out to. Null when nothing can be bought and there is nothing to change. */
    billTo: BillTo | null;
    contact: { text: string; url: string | null } | null;
    /** Staff who use the panel as this person only look. */
    impersonating: boolean;
}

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

            {invoice && <DueCard invoice={invoice} />}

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
                    {later && <Lost lost={lost} labels={labels} features={features} amounts={amounts} when="end" />}
                </CardContent>
                {!impersonating && (may.keep || may.cancel) && (
                    <CardFooter className="saas:gap-2">
                        {may.keep && <Button variant="outline" onClick={() => setChoice({ what: 'keep' })}>{plan?.cancelled ? t('Don\'t cancel') : t('Undo the change')}</Button>}
                        {may.cancel && <Button variant="outline" onClick={() => setChoice({ what: 'cancel' })}>{t('Cancel plan')}</Button>}
                    </CardFooter>
                )}
            </Card>

            {may.details && billTo && <Details url={url} billTo={billTo} readOnly={impersonating} />}

            {products.length > 0 && (
                <section className="saas:grid saas:gap-4" aria-labelledby="plans">
                    <div className="saas:grid saas:gap-1">
                        <h2 id="plans" className="saas:text-base saas:font-medium">{t('All plans')}</h2>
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
        if (what === 'trial') return t('Try it for :count days', { count: product.trialDays });
        if (what === 'start') return t('Take this plan');
        const yearly = interval === 'year';
        if (new Set(prices.map((one) => cost(one.price, one.interval, currency))).size === 1) return what === 'buy' ? t('Buy') : t('Take it after this period');
        if (what === 'buy') return yearly ? t('Buy by the year') : t('Buy by the month');

        return yearly ? t('Take it by the year after this period') : t('Take it by the month after this period');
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

/** What goes out of use now, once they paid, or at the end of the period, in the words of the app. */
function Lost({ lost, labels, features, amounts, when }: { lost: Impact; labels: Record<string, string>; features: string[]; amounts: string[]; when: 'now' | 'paid' | 'end' }) {
    const later = when !== 'now';
    const gone = Object.entries(lost).filter(([key]) => !amounts.includes(key));
    const monthly = less(lost, labels, amounts);
    const things = gone.map(([key, many]) => (features.includes(key) ? labels[key] : `${labels[key] ?? key}: ${count(many)}`)).join(', ');
    const items = gone.some(([key]) => !features.includes(key));

    return (
        <Warning>
            {gone.length > 0 && <p>{later ? t('As things are now, this goes out of use then: :things.', { things }) : t('This goes out of use: :things.', { things })} {t('Nothing is deleted.')}</p>}
            {monthly !== null && <p>{later ? t('As things are now, you have less per month then: :things.', { things: monthly }) : t('You have less per month: :things.', { things: monthly })}</p>}
            {items && <p>{when === 'end' ? t('The newest go first. To choose yourself, switch off what you can miss before that day.') : t('The newest go first. To choose yourself, switch off what you can miss first.')}</p>}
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
        trial: { question: t('Try :plan?', { plan: name }), action: t('Start the trial'), text: [t('You get it now, for :count days. It costs nothing and stops by itself.', { count: product?.trialDays ?? 0 }), t('You can try one plan, once.')] },
        start: { question: t('Take :plan?', { plan: name }), action: t('Take this plan'), text: [t('It starts now, goes on by itself, and costs nothing.')] },
        buy: {
            question: t('Buy :plan?', { plan: name }), action: t('Create invoice'), text: [
                price ? t('You get an invoice of :total, for :period.', { total: money(price.total, product?.currency ?? ''), period: interval === 'year' ? t('a year') : t('a month') }) : '',
                price && price.credit > 0 ? t('The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.', { price: money(price.price, product?.currency ?? ''), credit: money(price.credit, product?.currency ?? '') }) : '',
                plan?.status === 'grace' ? t('It follows on your period that ended on :day, so that is the day it counts from.', { day: end }) : plan === null ? t('The plan starts when we have your payment.') : t('The plan starts when we have your payment, in place of what you have.'),
                plan?.status === 'trialing' ? t('Days of your trial that are left by then are not kept.') : '',
                price && price.shorter > 0 ? t('The new period is :count days shorter, as you kept your plan for that long after the last one ended.', { count: price.shorter }) : '',
                replaced,
            ],
        },
        next: { question: t('Take :plan after this period?', { plan: name }), action: t('Take it after this period'), text: [t('You keep what you have until :day. Then you get :plan.', { day: end, plan: name }), price && price.price > 0 ? (renews ? t('It costs :price. You get an invoice before that day.', { price: cost(price.price, price.interval, product?.currency ?? '') }) : t('It costs :price. Ask us before that day how to pay for it.', { price: cost(price.price, price.interval, product?.currency ?? '') })) : t('It costs nothing.'), replaced, t('You can undo this until then.')] },
        cancel: { question: t('Cancel :plan?', { plan: name }), action: t('Cancel plan'), text: [t('You keep it until :day.', { day: plan?.paidUntil ? day(plan.paidUntil) : end }), WITHOUT(), open ? t('Invoice :number is no longer valid then, unless you sent a proof for it.', { number: open }) : '', t('You can undo this until then.')] },
        keep: { question: t('Keep :plan?', { plan: name }), action: t('Keep plan'), text: [t('What you chose for after this period is undone.')] },
    }[what];

    return (
        <Confirm question={said.question} action={said.action} back={what === 'cancel' ? t('Back') : undefined} ready={impact !== null} onClose={onClose}
            fields={what === 'buy' ? RECIPIENT : []}
            more={(errors) => (
                <>
                    {impact !== null && Object.keys(impact).length > 0 && <Lost lost={impact} labels={labels} features={features} amounts={amounts} when={what === 'buy' ? 'paid' : what === 'next' || what === 'cancel' ? 'end' : 'now'} />}
                    {what === 'buy' && <Recipient to={to} errors={errors} onChange={setTo} />}
                </>
            )}
            send={(options) => router.post(`${url}/${what}`, { ...values, version, confirmed: impact, ...(what === 'buy' && { ...to, replace: open ?? null }) }, { ...options, onError: (errors) => { setRefused(errors); options.onError(errors); } })}>
            {said.text.filter(Boolean).join(' ')}
        </Confirm>
    );
}

/** Whom the next invoices are made out to. */
function Details({ url, billTo, readOnly }: { url: string; billTo: BillTo; readOnly: boolean }) {
    const [to, setTo] = useState<BillTo | null>(null);
    const rows = [[t('Name on the invoice'), billTo.name], [t('Address'), billTo.address], [t('Tax number'), billTo.taxNumber]].filter(([, value]) => value);

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('Invoice details')}</CardTitle>
                <CardDescription>{t('For your next invoices. An invoice you already have stays as it is.')}</CardDescription>
            </CardHeader>
            <CardContent>
                <dl className="saas:grid saas:gap-3 saas:text-sm">
                    {rows.map(([label, value]) => (
                        <div key={label} className="saas:grid saas:gap-0.5">
                            <dt className="saas:text-muted-foreground">{label}</dt>
                            <dd className="saas:whitespace-pre-line saas:font-medium saas:[overflow-wrap:anywhere]">{value}</dd>
                        </div>
                    ))}
                </dl>
            </CardContent>
            {!readOnly && <CardFooter><Button variant="outline" onClick={() => setTo(billTo)}>{t('Edit')}</Button></CardFooter>}
            {to && (
                <Confirm title={t('Invoice details')} action={t('Save')} onClose={() => setTo(null)} fields={RECIPIENT} more={(errors) => <Recipient to={to} errors={errors} onChange={setTo} />} send={(options) => router.put(`${url}/details`, { ...to }, options)}>
                    {t('For your next invoices. An invoice you already have stays as it is.')}
                </Confirm>
            )}
        </Card>
    );
}

const RECIPIENT = ['name', 'address', 'taxNumber'];

/** Whom the invoice is made out to. Only the name is always there. */
function Recipient({ to, errors, onChange }: { to: BillTo; errors: Errors; onChange: (to: BillTo) => void }) {
    const text = (id: keyof BillTo) => ({ value: to[id], onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...to, [id]: e.target.value }) });

    return (
        <div className="saas:grid saas:gap-4">
            <Field id="name" label={t('Name on the invoice')} error={errors.name}>{(control) => <Input {...control} maxLength={100} autoComplete="organization" {...text('name')} />}</Field>
            <Field id="address" label={t('Address')} error={errors.address}>{(control) => <Textarea {...control} rows={2} maxLength={500} autoComplete="street-address" {...text('address')} />}</Field>
            <Field id="taxNumber" label={t('Tax number')} error={errors.taxNumber}>{(control) => <Input {...control} maxLength={50} autoComplete="off" {...text('taxNumber')} />}</Field>
        </div>
    );
}
