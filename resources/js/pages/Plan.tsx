import { t } from '@imajiner/admin-sdk';
import { Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Confirm } from '../confirm';
import { day, useImpact, Warning, type Impact } from '../form';
import { amount, money, onOff, type Included } from '../state';

interface Mine {
    /** The id of the product. */
    product: number;
    name: string; interval: string; status: string; end: string | null; graceEnd: string | null;
    /** Its end has passed, and what follows starts within minutes. */
    over: boolean;
    /** What comes at the end: "never", "same", "next", "grace" or "end". */
    then: string;
    cancelled: boolean; graceDays: number;
    next: { name: string; free: boolean } | null;
}
interface Product {
    id: number; name: string; description: string | null; currency: string; trialDays: number;
    prices: { interval: string; price: number }[];
    includes: Included[];
    options: { what: What; interval: string }[];
}
type What = 'trial' | 'start' | 'next' | 'cancel' | 'keep';
interface Choice { what: What; product?: Product; interval?: string }

interface Props {
    /** Where this page is: an app can put it elsewhere. */
    url: string;
    /** The plan as it was when this page was loaded: nobody changes what they haven't seen. */
    version: string;
    plan: Mine | null;
    has: Included[];
    lost: Impact;
    products: Product[];
    may: { cancel: boolean; keep: boolean };
    labels: Record<string, string>;
    /** Which of those are features. */
    features: string[];
    contact: { text: string; url: string | null } | null;
    /** Staff who use the panel as this person only look. */
    impersonating: boolean;
}

const WITHOUT = () => t('Then you have what comes without a plan.');

export default function Plan({ url, version, plan, has, lost, products, may, labels, features, contact, impersonating }: Props) {
    useBreadcrumbs([{ label: t('Plan') }]);
    const [choice, setChoice] = useState<Choice | null>(null);
    const paid = products.some(({ prices }) => prices.some(({ price }) => price > 0));
    const later = plan !== null && Object.keys(lost).length > 0;

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Plan')} />
            <PageHeader title={t('Your plan')} description={t('It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.')} />
            {impersonating && <Warning>{t('You are using the panel as someone else. Change a plan on the page of the customer.')}</Warning>}

            <Card>
                <CardHeader>
                    <CardTitle className="saas:flex saas:flex-wrap saas:items-center saas:gap-2">
                        <span className="saas:[overflow-wrap:anywhere]">{plan?.name ?? t('You have no plan')}</span>
                        {plan?.status === 'trialing' && <Badge variant="success">{t('On trial')}</Badge>}
                        {plan?.status === 'grace' && <Badge variant="warning">{t('Period over')}</Badge>}
                        {plan?.cancelled && <Badge variant="secondary">{t('Cancelled')}</Badge>}
                    </CardTitle>
                    <CardDescription>{plan === null ? t('This is what you have without a plan.') : <Until plan={plan} />}</CardDescription>
                </CardHeader>
                <CardContent className="saas:grid saas:gap-5">
                    <Includes items={has} />
                    {later && <Lost lost={lost} labels={labels} features={features} later />}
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
                        {paid && <p className="saas:text-sm saas:text-muted-foreground"><Ask contact={contact} /></p>}
                    </div>
                    <div className="saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3">
                        {products.map((product) => <Offer key={product.id} product={product} mine={plan?.product === product.id} readOnly={impersonating} onChoose={(what, interval) => setChoice({ what, product, interval })} />)}
                    </div>
                </section>
            )}
            {choice && <ChoiceDialog choice={choice} url={url} version={version} plan={plan} labels={labels} features={features} onClose={() => setChoice(null)} />}
        </div>
    );
}

/** Until when they have it, and what that end means. */
function Until({ plan }: { plan: Mine }) {
    if (plan.over) return t('This period is over. What comes next starts within a few minutes.');
    if (plan.then === 'never') return t('It has no end date.');
    const until = day((plan.status === 'grace' ? plan.graceEnd : plan.end) ?? '');
    if (plan.status === 'grace') {
        return <>{plan.end && t('Your period ended on :day.', { day: day(plan.end) })} {t('You keep what you have until :day.', { day: until })} {plan.then === 'next' ? t('Then you get :plan.', { plan: plan.next?.name ?? '' }) : WITHOUT()}</>;
    }

    return <>{t('Until :day.', { day: until })} {what(plan)}</>;
}

function what({ then, next, graceDays }: Mine): string {
    switch (then) {
        case 'same': return t('Then it goes on by itself. It costs nothing.');
        case 'next': return next?.free ? t('Then you get :plan.', { plan: next.name }) : t('Then you get :plan. Ask us before that day how to pay for it.', { plan: next?.name ?? '' });
        case 'grace': return t('To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.', { count: graceDays });
        default: return WITHOUT();
    }
}

function Includes({ items }: { items: Included[] }) {
    return (
        <dl className="saas:grid saas:gap-2 saas:text-sm">
            {items.map(({ label, feature, value }) => (
                <div key={label} className="saas:flex saas:justify-between saas:gap-4">
                    <dt className="saas:text-muted-foreground">{label}</dt>
                    <dd className="saas:font-medium saas:tabular-nums">{feature ? onOff(value === 1) : amount(value)}</dd>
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
        const said = what === 'trial' ? t('Try it for :count days', { count: product.trialDays }) : what === 'start' ? t('Take this plan') : t('Take it after this period');

        return options.filter((option) => option.what === what).length > 1 ? `${said} (${interval === 'year' ? t('By the year') : t('By the month')})` : said;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="saas:flex saas:flex-wrap saas:items-center saas:gap-2">
                    <span className="saas:[overflow-wrap:anywhere]">{product.name}</span>
                    {mine && <Badge variant="secondary">{t('Your plan')}</Badge>}
                </CardTitle>
                <div className="saas:font-medium">{[...new Set(prices.map(({ price, interval }) => cost(price, interval, currency)))].map((said) => <p key={said}>{said}</p>)}</div>
                {product.description && <CardDescription className="saas:whitespace-pre-line saas:[overflow-wrap:anywhere]">{product.description}</CardDescription>}
            </CardHeader>
            <CardContent className="saas:flex-1"><Includes items={product.includes} /></CardContent>
            {!readOnly && options.length > 0 && (
                <CardFooter className="saas:flex-wrap saas:gap-2">
                    {options.map(({ what, interval }) => (
                        <Button key={what + interval} className="saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal" variant={what === 'next' ? 'outline' : 'default'} aria-label={`${product.name}: ${label(what, interval)}`} onClick={() => onChoose(what, interval)}>{label(what, interval)}</Button>
                    ))}
                </CardFooter>
            )}
        </Card>
    );
}

/** What goes out of use, now or at the end of the period, in the words of the app. */
function Lost({ lost, labels, features, later = false }: { lost: Impact; labels: Record<string, string>; features: string[]; later?: boolean }) {
    const things = Object.entries(lost).map(([key, count]) => (features.includes(key) ? labels[key] : `${labels[key]}: ${count}`)).join(', ');
    const items = Object.keys(lost).some((key) => !features.includes(key));

    return (
        <Warning>
            <p>{later ? t('As things are now, this goes out of use then: :things.', { things }) : t('This goes out of use: :things.', { things })} {t('Nothing is deleted.')}</p>
            {items && <p>{later ? t('The newest go first. To choose yourself, switch off what you can miss before that day.') : t('The newest go first. To choose yourself, switch off what you can miss first.')}</p>}
        </Warning>
    );
}

function ChoiceDialog({ choice: { what, product, interval }, url, version, plan, labels, features, onClose }: {
    choice: Choice; url: string; version: string; plan: Mine | null; labels: Record<string, string>; features: string[]; onClose: () => void;
}) {
    const [refused, setRefused] = useState<object>({});
    const values = { product: product?.id, interval };
    const impact = useImpact(`${url}/${what}/impact`, values, refused);
    const name = product?.name ?? plan?.name ?? '';
    const end = plan?.end ? day(plan.end) : '';
    const price = product?.prices.find((one) => one.interval === interval);
    const said = {
        trial: { title: t('Try :plan?', { plan: name }), action: t('Start the trial'), text: [t('You get it now, for :count days. It costs nothing and stops by itself.', { count: product?.trialDays ?? 0 }), t('You can try one plan, once.')] },
        start: { title: t('Take :plan?', { plan: name }), action: t('Take this plan'), text: [t('It starts now, goes on by itself, and costs nothing.')] },
        next: { title: t('Take :plan after this period?', { plan: name }), action: t('Take it after this period'), text: [t('You keep what you have until :day. Then you get :plan.', { day: end, plan: name }), price && price.price > 0 ? t('It costs :price. Ask us before that day how to pay for it.', { price: cost(price.price, price.interval, product?.currency ?? '') }) : t('It costs nothing.'), t('You can undo this until then.')] },
        cancel: { title: t('Cancel :plan?', { plan: name }), action: t('Cancel plan'), text: [t('You keep it until :day.', { day: end }), WITHOUT(), t('You can undo this until then.')] },
        keep: { title: t('Keep :plan?', { plan: name }), action: t('Yes, undo it'), text: [t('What you chose for after this period is undone.')] },
    }[what];

    return (
        <Confirm title={said.title} action={said.action} back={t('Back')} destructive={what === 'cancel'} ready={impact !== null} onClose={onClose}
            more={impact !== null && Object.keys(impact).length > 0 && <Lost lost={impact} labels={labels} features={features} later={what === 'next' || what === 'cancel'} />}
            send={(options) => router.post(`${url}/${what}`, { ...values, version, confirmed: impact }, { ...options, onError: (errors) => { setRefused(errors); options.onError(errors); } })}>
            {said.text.join(' ')}
        </Confirm>
    );
}
