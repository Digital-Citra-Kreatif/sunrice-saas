import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, DatePicker, Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@imajiner/admin-sdk/ui';
import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { day, Field, Lost, Problem, Reason, useImpact, Warning } from '../../form';
import { included, type Included } from '../../state';

/** What staff decided for this customer. A null value is unlimited, a null until has no end. */
export interface Own { value: number | null; until: string | null; reason: string; by: string | null; on: string | null }
/** `next` is the id of the product of the next period, `chosen` its name when they chose another. `paid` and `nextPaid`: the last day they paid for, of this period and of one paid early. */
export interface Plan { name: string | null; interval: string; status: string; end: string | null; graceEnd: string | null; next: number; nextInterval: string; chosen: string | null; then: string; cancelled: boolean; paid: string | null; nextPaid: string | null }
/** An unpaid invoice that starts a plan in place of what they have. `waits`: a payment for it has to be looked at. */
export interface Open { number: string; plan: string; waits: boolean }
export interface Product { id: number; name: string; active: boolean; intervals: string[]; prices: (number | null)[]; currency: string; includes: Included[] }
/** What a dialog changes: it is the last part of its address. */
export type What = 'plan' | 'status' | 'dates';

export const per = (interval: string) => (interval === 'year' ? t('By the year') : t('By the month'));

function status(name: string): { label: string; variant: 'success' | 'warning' | 'secondary' } {
    switch (name) {
        case 'active': return { label: t('Running'), variant: 'success' };
        case 'trialing': return { label: t('On trial'), variant: 'success' };
        case 'grace': return { label: t('In grace'), variant: 'warning' };
        default: return { label: t('Ended'), variant: 'secondary' };
    }
}

export function Row({ label, value, action, children }: { label: string; value: ReactNode; action: ReactNode; children?: ReactNode }) {
    return (
        <div className="saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0">
            <div className="saas:min-w-0 saas:space-y-1 saas:text-sm">
                <h3 className="saas:font-medium">{label}</h3>
                <div className="saas:[overflow-wrap:anywhere]">{value}</div>
                {children && <div className="saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]">{children}</div>}
            </div>
            {action}
        </div>
    );
}

export function ChangeButton({ shown, name, label = t('Change'), onClick }: { shown: boolean; name: string; label?: string; onClick: () => void }) {
    return shown ? <Button variant="outline" size="sm" aria-label={name} onClick={onClick}>{label}</Button> : null;
}

export function Decision({ own, said }: { own: Own; said: string }) {
    const replace = { said, until: own.until ? day(own.until) : '', by: own.by ?? t('the system'), on: own.on ? day(own.on) : '' };

    return (
        <>
            <p>{own.until ? t('Set to :said until :until, by :by on :on.', replace) : t('Set to :said with no end date, by :by on :on.', replace)}</p>
            <p>{t('Reason: :reason', { reason: own.reason })}</p>
        </>
    );
}

export function PlanCard({ plan, off, products, grace, may, self, onChange, onGrace }: {
    plan: Plan | null; off: boolean; products: Product[]; grace: { days: number; own: Own | null }; may: Record<What | 'grace', boolean>; self: boolean; onChange: (what: What) => void; onGrace: () => void;
}) {
    const can = (what: What) => may[what] && !self && !off;
    const running = has(plan);
    const none = may.plan && !products.some((product) => product.active);
    const now = status(plan?.status ?? '');

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('Plan')}</CardTitle>
                <CardDescription>{t('What they have for all the workspaces they own.')}</CardDescription>
            </CardHeader>
            <CardContent className="saas:divide-y saas:divide-border/60">
                {off && <p className="saas:pb-4 saas:text-sm saas:text-muted-foreground">{t('Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.')}</p>}
                <Row label={t('Plan')} value={plan ? <>{plan.name}<span className="saas:text-muted-foreground"> · {per(plan.interval)}</span></> : t('None')}
                    action={<ChangeButton shown={can('plan') && !none} name={planTitle(plan)} label={has(plan) ? undefined : t('Give a plan')} onClick={() => onChange('plan')} />}>
                    {none ? t('There is no plan to give yet. Make one on the Plans page.') : !running && t('They have what everyone has.')}
                </Row>
                {plan && (
                    <Row label={t('Status')} value={<Badge variant={now.variant}>{now.label}</Badge>} action={<ChangeButton shown={can('status')} name={change(t('Status'))} onClick={() => onChange('status')} />}>
                        {plan.status === 'grace' && t('The period is over. They keep what they have until the grace ends.')}
                    </Row>
                )}
                {plan && running && (
                    <Row label={plan.status === 'grace' ? t('End of grace') : t('End date')} value={lastDay(plan) === null ? t('No end date') : day(lastDay(plan) ?? '')}
                        action={<ChangeButton shown={can('dates')} name={change(t('End date'))} onClick={() => onChange('dates')} />}>
                        {plan.status === 'grace' && plan.end && `${t('The period ended on :day.', { day: day(plan.end) })} `}
                        {plan.cancelled && `${t('Cancelled by the customer.')} `}
                        {then(plan)}
                    </Row>
                )}
                <Row label={t('Days of grace')} value={String(grace.days)} action={<ChangeButton shown={may.grace && !self} name={change(t('Days of grace'))} onClick={onGrace} />}>
                    {grace.own ? <Decision own={grace.own} said={String(grace.own.value)} /> : t('Same as everyone')}
                </Row>
            </CardContent>
        </Card>
    );
}

const change = (name: string) => t('Change :name', { name });
const has = (plan: Plan | null): plan is Plan => plan !== null && plan.status !== 'ended';
const planTitle = (plan: Plan | null) => (has(plan) ? change(t('Plan')) : t('Give a plan'));

/** What comes at the end. */
function then({ then, chosen }: Plan): string | null {
    switch (then) {
        case 'same': return t('Then the next period begins by itself, since it costs nothing.');
        case 'paid': return t('The next period is paid already, and begins then.');
        case 'held': return t('It stays after that day: nobody can pay for the next period now. When they can again, the days of grace begin.');
        case 'next': return t('Then they get what they chose: :plan.', { plan: chosen ?? '' });
        case 'grace': return t('Then the days of grace begin.');
        case 'end': return t('Then the plan ends.');
        default: return null;
    }
}

/** Of the grace that is running, else of the period. */
const lastDay = (plan: Plan | null) => (plan?.status === 'grace' ? plan.graceEnd : plan?.end ?? null);

export function PlanDialog({ what, customer, plan, open, version, products, suggested, labels, amounts, onClose }: {
    what: What; customer: { id: number; name: string }; plan: Plan | null; open: Open | null; version: string; products: Product[]; suggested: string; labels: Record<string, string>; amounts: string[]; onClose: () => void;
}) {
    const sold = products.filter((product) => product.active);
    const first = sold.find((product) => product.id === plan?.next) ?? sold[0];
    const url = adminUrl(`saas/customers/${customer.id}/plan/${what}`);
    const form = useForm({
        product: first?.id ?? 0,
        interval: first?.intervals.find((interval) => interval === plan?.interval) ?? first?.intervals[0] ?? '',
        forever: false,
        to: '', // Neither is what they came for more than the other.
        until: (what === 'dates' && lastDay(plan)) || suggested as string | null,
        reason: '',
    });
    const { data } = form;
    const errors = form.errors as Record<string, string | undefined>;
    const values = what === 'plan' ? { product: data.product, interval: data.interval, forever: data.forever } : what === 'status' ? { to: data.to } : { until: data.until };
    const impact = useImpact(what === 'status' && data.to === '' ? null : `${url}/impact`, values, form.errors);
    const chosen = sold.find((product) => product.id === data.product);
    const next = products.find((product) => product.id === plan?.next);
    const ends = what === 'status' && data.to === 'ended';
    const noEnd = what === 'plan' ? data.forever : what === 'dates' && data.until === null;
    const title = what === 'plan' ? t('Plan') : what === 'status' ? t('Status') : plan?.status === 'grace' ? t('End of grace') : t('End date');

    const choose = (id: number) => {
        const intervals = sold.find((product) => product.id === id)?.intervals ?? [];
        form.setData((now) => ({ ...now, product: id, interval: intervals.includes(now.interval) ? now.interval : intervals[0] ?? '' }));
    };
    const save = (event: FormEvent) => {
        event.preventDefault();
        form.transform(({ reason }) => ({ ...values, version, reason, confirmed: impact }) as unknown as typeof data);
        form.post(url, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent className="saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{what === 'plan' ? planTitle(plan) : change(title)}</DialogTitle>
                    <DialogDescription>
                        {plan ? t('For :customer. Now: :state.', { customer: customer.name, state: `${plan.name} (${status(plan.status).label})` }) : t('For :customer, who has no plan now.', { customer: customer.name })}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="saas:grid saas:gap-4">
                    {what === 'plan' && (
                        <>
                            <Field id="product" label={t('Plan')} error={errors.product} help={chosen && t('Includes: :things. The rest is the same as for everyone.', { things: included(chosen.includes) })}>
                                <Choose id="product" value={String(data.product)} onChange={(id) => choose(Number(id))} options={sold.map((product) => [String(product.id), product.name])} />
                            </Field>
                            <Field id="interval" label={t('Period')} error={errors.interval} help={data.forever ? t('It stays until staff change it.') : t('It starts now, in place of what they have.')}>
                                {!data.forever && <Choose id="interval" value={data.interval} onChange={(interval) => form.setData('interval', interval)} options={(chosen?.intervals ?? []).map((interval) => [interval, per(interval)])} />}
                                <NoEnd checked={data.forever} onChange={(forever) => form.setData('forever', forever)} />
                            </Field>
                        </>
                    )}
                    {what === 'status' && (
                        <Field id="to" label={t('Set to')} error={errors.to}
                            help={ends ? t('They have what everyone has from now on.') : data.to !== '' && next && t('A new period begins, with what :plan includes now: :things.', { plan: next.name, things: included(next.includes) })}>
                            <Choose id="to" value={data.to} empty={t('Choose')} onChange={(to) => form.setData('to', to)} options={[
                                ...(plan?.status === 'active' ? [] : [['active', status('active').label] as [string, string]]),
                                ...(plan?.status === 'ended' ? [] : [['ended', status('ended').label] as [string, string]]),
                            ]} />
                        </Field>
                    )}
                    {what === 'dates' && (
                        <Field id="until" label={t('Last day')} error={errors.until}>
                            {data.until !== null && <DatePicker id="until" value={data.until} invalid={errors.until !== undefined} onChange={(until) => form.setData('until', until ?? suggested)} />}
                            {plan?.status === 'active' && <NoEnd checked={data.until === null} onChange={(checked) => form.setData('until', checked ? null : plan.end ?? suggested)} />}
                        </Field>
                    )}
                    {plan?.paid && (what === 'plan' || ends) && <Warning>{t('They have paid until :day. The days that are left are lost, and give no credit. To give them more time, change the end date instead.', { day: day(plan.paid) })}</Warning>}
                    {plan?.nextPaid && (noEnd || ends) && <Warning>{t('They have also paid for the next period, until :day. It no longer begins by itself.', { day: day(plan.nextPaid) })}</Warning>}
                    {open && (what === 'plan' || noEnd) && <Warning>{unpaid(open, noEnd)}</Warning>}
                    <Lost impact={impact} labels={labels} amounts={amounts} />
                    <Reason value={data.reason} onChange={(reason) => form.setData('reason', reason)} error={errors.reason} />
                    <Problem message={errors.confirmed ?? (what === 'status' ? undefined : errors.to)} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                        <Button type="submit" variant={ends ? 'destructive' : 'default'} disabled={form.processing || impact === null}>{ends ? t('End the plan') : t('Save')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/** What becomes of it when they get a plan by hand (PHP: Invoices::withdraw). */
function unpaid({ number, plan, waits }: Open, noEnd: boolean): string {
    if (waits) return t('A payment for invoice :number is waiting for an answer, so that invoice stays. If you approve it, :plan takes the place of this plan.', { number, plan });

    return noEnd ? t('Invoice :number for :plan is still unpaid. It becomes void when you save.', { number, plan }) : t('Invoice :number for :plan is still unpaid. Once it is paid, :plan takes the place of this plan.', { number, plan });
}

export function Choose({ id, value, options, empty, onChange }: { id: string; value: string; empty?: string; options: [string, string][]; onChange: (value: string) => void }) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger id={id} className="saas:w-full"><SelectValue placeholder={empty} /></SelectTrigger>
            <SelectContent>{options.map(([option, label]) => <SelectItem key={option} value={option}>{label}</SelectItem>)}</SelectContent>
        </Select>
    );
}

function NoEnd({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
    return (
        <div className="saas:flex saas:items-center saas:gap-2">
            <Checkbox id="no-end" checked={checked} onCheckedChange={onChange} />
            <Label htmlFor="no-end" className="saas:font-normal">{t('No end date')}</Label>
        </div>
    );
}
