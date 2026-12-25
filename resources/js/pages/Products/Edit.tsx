import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, PageHeader, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Textarea,
    useBreadcrumbs, useUnsavedChanges,
} from '@imajiner/admin-sdk/ui';
import { Head, useForm } from '@inertiajs/react';
import { useState, type ChangeEvent } from 'react';
import { Confirm, type Sending } from '../../confirm';
import { Field, Problem, Warning, whole } from '../../form';
import { amount, money, onOff } from '../../state';
import { per } from '../Customers/Plan';

interface Props {
    /** Null for a new one. */
    id: number | null;
    product: {
        /** What it was when this page was loaded: nobody saves over a change they haven't seen. */
        version: string;
        name: string; description: string; monthly: number | null; yearly: number | null; trial: number; currency: string; active: boolean;
        includes: { key: string; label: string; feature: boolean; to: string; value: number | null; everyone: number | null; monthly?: boolean }[];
    };
    /** How many have it now. */
    customers: number;
    /** How many go on with it after the period they have, by its price. */
    renewing: { monthly: number; yearly: number };
    /** Whether they may see the list of plans. */
    list: boolean;
}

/** Null is not offered, so what can't be read as a price is sent as it is, and refused. */
const price = (text: string) => (text.trim() === '' ? null : whole(text) ?? text);

/** Starts afresh with what was saved: the version is another one then. */
export default function ProductsEdit(props: Props) {
    return <ProductForm key={props.product.version} {...props} />;
}

function ProductForm({ id, product, customers, renewing, list }: Props) {
    const title = id === null ? t('New plan') : product.name;
    useBreadcrumbs([list ? { label: t('Plans'), href: adminUrl('saas/products') } : { label: t('Plans') }, { label: title }]);
    const form = useForm({
        name: product.name, description: product.description, active: product.active,
        monthly: product.monthly === null ? '' : String(product.monthly), yearly: product.yearly === null ? '' : String(product.yearly), trial: String(product.trial),
        includes: Object.fromEntries(product.includes.map(({ key, to, value }) => [key, { to, value: value === null ? '' : String(value) }])) as Record<string, { to: string; value: string }>,
    });
    const { data } = form;
    const errors = form.errors as Record<string, string | undefined>;
    const [asking, setAsking] = useState(false);
    // Whom a new price concerns. An empty one is refused as long as there is anybody.
    const isFree = (field: 'monthly' | 'yearly') => price(data[field]) === 0 && data.active && !(id !== null && product.active && product[field] === 0);
    const asks = (['monthly', 'yearly'] as const).filter((field) => typeof price(data[field]) === 'number' && (isFree(field) || (renewing[field] > 0 && price(data[field]) !== product[field])));
    const send = (options?: Sending) => {
        form.transform((now) => ({
            ...now, version: product.version, monthly: price(now.monthly), yearly: price(now.yearly), trial: whole(now.trial),
            includes: Object.fromEntries(Object.entries(now.includes).map(([key, { to, value }]) => [key, { to, value: whole(value) }])),
        }) as unknown as typeof data);
        if (id === null) form.post(adminUrl('saas/products'), options);
        else form.put(adminUrl(`saas/products/${id}`), options);
    };
    const save = () => (asks.length > 0 ? setAsking(true) : send());
    const said = (value: string | number | null) => (typeof value !== 'number' ? t('Not offered') : value === 0 ? t('Free') : money(value, product.currency));
    /** As customers read it. */
    const shown = (field: 'monthly' | 'yearly') => {
        const typed = price(data[field]);

        return typeof typed === 'number' && <span className="saas:block saas:font-medium saas:text-foreground">{typed === 0 ? t('Free') : field === 'monthly' ? t(':price a month', { price: money(typed, product.currency) }) : t(':price a year', { price: money(typed, product.currency) })}</span>;
    };
    useUnsavedChanges(form.isDirty, save);
    const include = (key: string, change: Partial<{ to: string; value: string }>) => form.setData('includes', { ...data.includes, [key]: { to: 'default', value: '', ...data.includes[key], ...change } });

    return (
        <form className="saas:flex saas:flex-col saas:gap-6" onSubmit={(event) => { event.preventDefault(); save(); }}>
            <Head title={title} />
            <PageHeader title={title} back={list ? { href: adminUrl('saas/products'), label: t('Back to plans') } : undefined} />
            {id !== null && (
                <Warning>
                    <p>{customers === 1 ? t('1 customer has this plan now.') : t(':count customers have this plan now.', { count: customers })} {t('What you change here reaches them with their next period. Until then they keep what they have.')}</p>
                    <p>{t('A plan without an end date has no next period: give it to the customer again.')}</p>
                </Warning>
            )}

            <Card>
                <CardHeader><CardTitle>{t('Plan')}</CardTitle></CardHeader>
                <CardContent className="saas:grid saas:gap-5">
                    <Field id="name" required label={t('Name')} error={errors.name}>
                        <Input id="name" required maxLength={100} value={data.name} aria-invalid={errors.name !== undefined} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('name', e.target.value)} />
                    </Field>
                    <Field id="description" label={t('Description')} error={errors.description}>
                        <Textarea id="description" rows={3} maxLength={1000} value={data.description} aria-invalid={errors.description !== undefined} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => form.setData('description', e.target.value)} />
                    </Field>
                    <div className="saas:grid saas:gap-5 saas:sm:grid-cols-2">
                        {(['monthly', 'yearly'] as const).map((field) => (
                            <Field key={field} id={field} label={field === 'monthly' ? t('Price a month (:currency)', { currency: product.currency }) : t('Price a year (:currency)', { currency: product.currency })}
                                error={errors[field]} help={<>{shown(field)}{t('Empty: not offered. 0: free, and customers can take it themselves.')}</>}>
                                <Input id={field} type="number" min={0} step={1} inputMode="numeric" value={data[field]} aria-invalid={errors[field] !== undefined} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData(field, e.target.value)} />
                            </Field>
                        ))}
                    </div>
                    <Field id="trial" required label={t('Days of trial')} error={errors.trial} help={t('0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has.')}>
                        <Input id="trial" type="number" min={0} max={365} step={1} inputMode="numeric" required className="saas:w-28" value={data.trial} aria-invalid={errors.trial !== undefined} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('trial', e.target.value)} />
                    </Field>
                    <div className="saas:flex saas:items-start saas:gap-3">
                        <Switch id="active" checked={data.active} onCheckedChange={(active: boolean) => form.setData('active', active)} />
                        <div className="saas:grid saas:gap-0.5">
                            <Label htmlFor="active" className="saas:font-normal">{t('Sold')}</Label>
                            <p className="saas:text-[13px] saas:text-muted-foreground">{t('Off: nobody gets it any more. Who has it keeps it, also for the next periods.')}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('What it includes')}</CardTitle>
                    <CardDescription>{t('For all the workspaces a customer owns. A limit set on a customer\'s own page comes before the one here.')}</CardDescription>
                </CardHeader>
                <CardContent className="saas:divide-y saas:divide-border/60">
                    {product.includes.map(({ key, label, feature, everyone, monthly }) => (
                        <div key={key} className="saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0">
                            <Label htmlFor={`include-${key}`}>{label}</Label>
                            <div className="saas:flex saas:flex-wrap saas:gap-2">
                                <Select value={data.includes[key]?.to} onValueChange={(to: string) => include(key, { to })}>
                                    <SelectTrigger id={`include-${key}`} className="saas:w-full saas:sm:w-72"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="default">{t('Same as everyone (:default)', { default: feature ? onOff(everyone === 1) : amount(everyone, monthly) })}</SelectItem>
                                        {feature ? <>
                                            <SelectItem value="on">{t('On')}</SelectItem>
                                            <SelectItem value="off">{t('Off')}</SelectItem>
                                        </> : <>
                                            <SelectItem value="number">{t('A number')}</SelectItem>
                                            <SelectItem value="unlimited">{t('Unlimited')}</SelectItem>
                                        </>}
                                    </SelectContent>
                                </Select>
                                {data.includes[key]?.to === 'number' && (
                                    <Input type="number" min={0} step={1} inputMode="numeric" required className="saas:w-28" aria-label={t('How many :things', { things: label })} value={data.includes[key]?.value ?? ''}
                                        aria-invalid={errors[`includes.${key}.value`] !== undefined} onChange={(e: ChangeEvent<HTMLInputElement>) => include(key, { value: e.target.value })} />
                                )}
                                {monthly && data.includes[key]?.to === 'number' && <span className="saas:self-center saas:text-sm saas:text-muted-foreground">{t('per month')}</span>}
                            </div>
                            <Problem message={errors[`includes.${key}.to`] ?? errors[`includes.${key}.value`]} />
                        </div>
                    ))}
                </CardContent>
            </Card>

            <div className="saas:grid saas:gap-4">
                <Problem message={errors.version} />
                <div><Button type="submit" disabled={form.processing}>{t('Save')}</Button></div>
            </div>

            {asking && (
                <Confirm title={t('Save the new price?')} action={t('Save')} onClose={() => setAsking(false)} send={send}>
                    {asks.map((field) => (
                        <span key={field} className="saas:mb-3 saas:block saas:last:mb-0">
                            <span className="saas:block saas:font-medium saas:text-foreground">{per(field === 'monthly' ? 'month' : 'year')}: {said(product[field])} → {said(price(data[field]))}</span>
                            {renewing[field] > 0 && <span className="saas:block">{price(data[field]) === 0 ? t('Customers it concerns: :count. Their next period begins by itself, for free.', { count: renewing[field] }) : t('Customers it concerns: :count, from their next invoice on. An invoice that is there already keeps its price.', { count: renewing[field] })}</span>}
                            {isFree(field) && <span className="saas:block">{t('Customers can take this plan themselves then, without paying.')}</span>}
                        </span>
                    ))}
                </Confirm>
            )}
        </form>
    );
}
