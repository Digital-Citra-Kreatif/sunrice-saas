import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, DatePicker, Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, Input, Label, PageHeader, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, useBreadcrumbs,
} from '@imajiner/admin-sdk/ui';
import { Head, Link, useForm } from '@inertiajs/react';
import { History } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Field, Lost, Problem, Reason, useImpact, Warning, whole } from '../../form';
import type { Invoice } from '../../invoices';
import { List, type Listing } from '../../list';
import { amount, counted, onOff, role, State, Whole } from '../../state';
import { Invoices } from './Invoices';
import { ChangeButton, Decision, PlanCard, PlanDialog, Row, type Open, type Own, type Plan, type Product, type What } from './Plan';

/** `monthly`: an amount a month, and then `total` is what they used this month. */
interface Limit { key: string; label: string; limit: number | null; free: number | null; total: number; inUse: number; own: Own | null; plan: string | null; monthly?: boolean }
/** `free` is what it is without a decision of staff; `off` is off for everyone. */
interface Feature { key: string; label: string; on: boolean; free: boolean; off: boolean; own: Own | null; plan: string | null }
/** Of a plan: how long they keep it after a period. */
interface Grace { days: number; everyone: number; own: Own | null }
interface Days extends Grace { key: string; label: string }

interface Props {
    customer: { id: number; name: string; email: string };
    plan: Plan | null;
    open: Open | null;
    /** The plan as it was when this page was loaded: nobody changes what they haven't seen. */
    version: string;
    products: Product[];
    grace: Grace;
    limits: Limit[];
    features: Feature[];
    /** The last few. Null for who may not see them. */
    invoices: Invoice[] | null;
    suggested: string;
    workspaces: Listing<{ id: number; name: string; role: string; state: string; active: boolean }> | null;
    may: { override: boolean; plan: boolean; dates: boolean; status: boolean; grace: boolean; invoice: boolean; log: boolean };
    /** It is the account of whoever looks: a colleague has to change it. */
    self: boolean;
    /** Then nothing about a plan can be changed. */
    plansOff: boolean;
}

export default function CustomersShow({ customer, plan, open, version, products, grace, limits, features, invoices, suggested, workspaces, may, self, plansOff }: Props) {
    useBreadcrumbs([{ label: t('Customers'), href: adminUrl('saas/customers') }, { label: customer.name }]);
    const [changing, setChanging] = useState<Limit | Feature | Days | null>(null);
    const [planning, setPlanning] = useState<What | null>(null);
    const labels = Object.fromEntries(limits.map((limit) => [limit.key, limit.label]));
    const change = (item: Limit | Feature) => <ChangeButton shown={may.override && !self} name={item.label} onClick={() => setChanging(item)} />;
    const amounts = limits.filter(({ monthly }) => monthly);
    const keys = amounts.map(({ key }) => key);
    const days: Days = { key: 'grace_days', label: t('Days of grace'), ...grace };

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={customer.name} />
            <PageHeader title={<Whole>{customer.name}</Whole>} description={customer.email === customer.name ? undefined : <Whole>{customer.email}</Whole>} back={{ href: adminUrl('saas/customers'), label: t('Back to customers') }}
                menu={may.log ? [{ label: t('What staff changed'), href: adminUrl(`activity?type=customer&subject=${customer.id}`), icon: <History /> }] : undefined} />
            {self && (may.override || may.plan || may.dates || may.status || may.grace) && <Warning>{t('This is your own account. A colleague has to change its plan, limits and features.')}</Warning>}

            <PlanCard plan={plan} off={plansOff} products={products} grace={grace} may={may} self={self} onChange={setPlanning} onGrace={() => setChanging(days)} />

            {(invoices !== null || may.invoice) && <Invoices invoices={invoices} customer={customer} plan={plan} version={version} products={products} mayMake={may.invoice && !self} />}

            <Card>
                <CardHeader>
                    <CardTitle>{t('Limits')}</CardTitle>
                    <CardDescription>{t('How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.')}</CardDescription>
                </CardHeader>
                <CardContent className="saas:divide-y saas:divide-border/60">
                    {limits.filter(({ monthly }) => !monthly).map((limit) => (
                        <Row key={limit.key} label={limit.label} action={change(limit)}
                            value={<>{t('May have: :limit', { limit: amount(limit.limit) })}<span className="saas:text-muted-foreground"> · {t('Has: :count', { count: counted(limit) })}</span></>}>
                            {limit.own ? <Decision own={limit.own} said={amount(limit.own.value)} /> : asWhom(limit.plan)}
                        </Row>
                    ))}
                </CardContent>
            </Card>

            {amounts.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>{t('Per month')}</CardTitle>
                        <CardDescription>{t('How much they may use in a calendar month, in all the workspaces they own. Nothing goes out of use when it is used up.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:divide-y saas:divide-border/60">
                        {amounts.map((limit) => (
                            <Row key={limit.key} label={limit.label} action={change(limit)}
                                value={<>{t('May have: :limit', { limit: amount(limit.limit, true) })}<span className="saas:text-muted-foreground"> · {t('Used this month: :count', { count: limit.total })}</span></>}>
                                {limit.own ? <Decision own={limit.own} said={amount(limit.own.value, true)} /> : asWhom(limit.plan)}
                            </Row>
                        ))}
                    </CardContent>
                </Card>
            )}

            {features.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>{t('Features')}</CardTitle>
                        <CardDescription>{t('What works in the workspaces they own.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:divide-y saas:divide-border/60">
                        {features.map((feature) => (
                            <Row key={feature.key} label={feature.label} action={change(feature)} value={<Badge variant={feature.on ? 'success' : 'secondary'}>{onOff(feature.on)}</Badge>}>
                                {feature.off && <p>{t('Off for everyone, in Settings → Access. That comes before what is set here.')}</p>}
                                {feature.own ? <Decision own={feature.own} said={onOff(feature.own.value === 1)} /> : !feature.off && asWhom(feature.plan)}
                            </Row>
                        ))}
                    </CardContent>
                </Card>
            )}

            {workspaces && (
                <Card className="saas:gap-0 saas:overflow-hidden saas:pb-0">
                    <CardHeader className="saas:pb-5"><CardTitle>{t('Workspaces')}</CardTitle></CardHeader>
                    <List list={workspaces} empty={t('They are in no workspace yet.')} columns={[
                        { label: t('Workspace'), cell: (row) => <Link href={adminUrl(`saas/workspaces/${row.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.name}</Link> },
                        { label: t('Their role'), cell: (row) => role(row.role) },
                        { label: t('State'), cell: (row) => <State {...row} /> },
                    ]} />
                </Card>
            )}

            {changing && <Change key={changing.key} customer={customer} item={changing} suggested={suggested} labels={labels} amounts={keys} onClose={() => setChanging(null)} />}
            {planning && <PlanDialog what={planning} customer={customer} plan={plan} open={open} version={version} products={products} suggested={suggested} labels={labels} amounts={keys} onClose={() => setPlanning(null)} />}
        </div>
    );
}

/** Whose word counts when staff decided nothing for them. */
const asWhom = (plan: string | null) => (plan === null ? t('Same as everyone') : t('By their plan, :plan', { plan }));

function Change({ customer, item, suggested, labels, amounts, onClose }: { customer: Props['customer']; item: Limit | Feature | Days; suggested: string; labels: Record<string, string>; amounts: string[]; onClose: () => void }) {
    const limit = 'limit' in item ? item : null;
    const days = 'days' in item ? item : null;
    const feature = 'on' in item ? item : null;
    const free = limit ? amount(limit.free, limit.monthly) : days ? String(days.everyone) : onOff(feature?.free === true);
    const plan = 'plan' in item ? item.plan : null;
    const url = adminUrl(`saas/customers/${customer.id}/limits`);
    const form = useForm({
        key: item.key,
        to: feature ? (feature.on ? 'off' : 'on') : 'number',
        value: String(limit?.limit ?? days?.days ?? ''),
        until: days ? null : suggested as string | null,
        reason: '',
    });
    const errors = form.errors as Record<string, string | undefined>;
    const values = { key: form.data.key, to: form.data.to, value: whole(form.data.value), until: form.data.until };
    const impact = useImpact(`${url}/impact`, values, form.errors);

    const save = (event: FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({ ...data, ...values, confirmed: impact }));
        form.post(url, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent className="saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{t('Change :name', { name: item.label })}</DialogTitle>
                    <DialogDescription>
                        {limit?.monthly ? t('For :customer. May have now: :limit. Used this month: :count.', { customer: customer.name, limit: amount(limit.limit, true), count: limit.total })
                            : limit ? t('For :customer. May have now: :limit. Has: :count.', { customer: customer.name, limit: amount(limit.limit), count: counted(limit) })
                            : t('For :customer. Now: :state.', { customer: customer.name, state: days ? days.days : onOff(feature?.on === true) })}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="saas:grid saas:gap-4">
                    <Field id="to" label={limit ? t('May have') : t('Set to')} help={days && t('It counts for grace that begins later. For grace that is running, change its end date.')} error={errors.to}>
                        <Select value={form.data.to} onValueChange={(value: string) => form.setData('to', value)}>
                            <SelectTrigger id="to" className="saas:w-full"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {!feature ? <>
                                    <SelectItem value="number">{t('A number')}</SelectItem>
                                    {limit && <SelectItem value="unlimited">{t('Unlimited')}</SelectItem>}
                                </> : <>
                                    <SelectItem value="on">{t('On')}</SelectItem>
                                    <SelectItem value="off">{t('Off')}</SelectItem>
                                </>}
                                {item.own && <SelectItem value="default">{plan === null ? t('Same as everyone (:default)', { default: free }) : t('As in their plan, :plan (:default)', { plan, default: free })}</SelectItem>}
                            </SelectContent>
                        </Select>
                    </Field>
                    {form.data.to === 'number' && (
                        <Field id="value" required label={days ? t('How many days') : limit?.monthly ? t('How many per month') : t('How many')} error={errors.value}>
                            <Input id="value" type="number" min={0} step={1} inputMode="numeric" required value={form.data.value} aria-invalid={errors.value !== undefined}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('value', e.target.value)} />
                        </Field>
                    )}
                    {form.data.to !== 'default' && (
                        <Field id="until" label={t('Last day')} error={errors.until}
                            help={form.data.until === null ? t('It stays until staff change it.') : plan === null ? t('After that it is the same as everyone again: :default.', { default: free }) : t('After that their plan counts again, :plan: :default.', { plan, default: free })}>
                            {form.data.until !== null && <DatePicker id="until" value={form.data.until} invalid={errors.until !== undefined} onChange={(until) => form.setData('until', until ?? suggested)} />}
                            <div className="saas:flex saas:items-center saas:gap-2">
                                <Checkbox id="no-end" checked={form.data.until === null} onCheckedChange={(checked: boolean) => form.setData('until', checked ? null : suggested)} />
                                <Label htmlFor="no-end" className="saas:font-normal">{t('No end date')}</Label>
                            </div>
                        </Field>
                    )}
                    {limit && <Lost impact={impact} labels={labels} amounts={amounts} />}
                    <Reason value={form.data.reason} onChange={(reason) => form.setData('reason', reason)} error={errors.reason} />
                    <Problem message={errors.confirmed} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                        <Button type="submit" disabled={form.processing || impact === null}>{t('Save')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
