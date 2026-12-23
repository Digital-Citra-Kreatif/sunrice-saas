import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, DatePicker, Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, Input, Label, PageHeader, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, useBreadcrumbs,
} from '@imajiner/admin-sdk/ui';
import { Head, Link, useForm } from '@inertiajs/react';
import { History } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { day, Field, Problem, Reason, useImpact, Warning, whole } from '../../form';
import { List, type Listing } from '../../list';
import { counted, role, State } from '../../state';

/** What staff decided for this customer. A null value is unlimited, a null until has no end. */
interface Own { value: number | null; until: string | null; reason: string; by: string | null; on: string | null }
interface Limit { key: string; label: string; limit: number | null; free: number | null; total: number; inUse: number; own: Own | null }
interface Feature { key: string; label: string; on: boolean; everyone: 'everyone' | 'own' | 'off'; own: Own | null }

interface Props {
    customer: { id: number; name: string; email: string };
    limits: Limit[];
    features: Feature[];
    suggested: string;
    workspaces: Listing<{ id: number; name: string; role: string; state: string; active: boolean }> | null;
    may: { override: boolean; log: boolean };
    /** It is the account of whoever looks: a colleague has to change it. */
    self: boolean;
}

const amount = (limit: number | null) => (limit === null ? t('Unlimited') : String(limit));
const onOff = (on: boolean) => (on ? t('On') : t('Off'));

export default function CustomersShow({ customer, limits, features, suggested, workspaces, may, self }: Props) {
    useBreadcrumbs([{ label: t('Customers'), href: adminUrl('saas/customers') }, { label: customer.name }]);
    const [changing, setChanging] = useState<Limit | Feature | null>(null);
    const change = (item: Limit | Feature) => may.override && !self && (
        <Button variant="outline" size="sm" aria-label={t('Change :name', { name: item.label })} onClick={() => setChanging(item)}>{t('Change')}</Button>
    );

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={customer.name} />
            <PageHeader title={customer.name} description={customer.email === customer.name ? undefined : customer.email} back={{ href: adminUrl('saas/customers'), label: t('Back to customers') }}
                menu={may.log ? [{ label: t('What staff changed'), href: adminUrl(`activity?type=customer&subject=${customer.id}`), icon: <History /> }] : undefined} />
            {self && may.override && <Warning>{t('This is your own account. A colleague has to change its limits and features.')}</Warning>}

            <Card>
                <CardHeader>
                    <CardTitle>{t('Limits')}</CardTitle>
                    <CardDescription>{t('How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.')}</CardDescription>
                </CardHeader>
                <CardContent className="saas:divide-y saas:divide-border/60">
                    {limits.map((limit) => (
                        <Row key={limit.key} label={limit.label} action={change(limit)}
                            value={<>{t('May have: :limit', { limit: amount(limit.limit) })}<span className="saas:text-muted-foreground"> · {t('Has: :count', { count: counted(limit) })}</span></>}>
                            {limit.own ? <Decision own={limit.own} /> : t('Same as everyone')}
                        </Row>
                    ))}
                </CardContent>
            </Card>

            {features.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>{t('Features')}</CardTitle>
                        <CardDescription>{t('What works in the workspaces they own.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:divide-y saas:divide-border/60">
                        {features.map((feature) => (
                            <Row key={feature.key} label={feature.label} action={change(feature)} value={<Badge variant={feature.on ? 'success' : 'secondary'}>{onOff(feature.on)}</Badge>}>
                                {feature.everyone === 'off' && <p>{t('Off for everyone, in Settings → Access. That comes before what is set here.')}</p>}
                                {feature.own ? <Decision own={feature.own} said={onOff(feature.own.value === 1)} /> : feature.everyone !== 'off' && t('Same as everyone')}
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

            {changing && <Change key={changing.key} customer={customer} item={changing} suggested={suggested} labels={Object.fromEntries(limits.map((limit) => [limit.key, limit.label]))} onClose={() => setChanging(null)} />}
        </div>
    );
}

function Row({ label, value, action, children }: { label: string; value: ReactNode; action: ReactNode; children: ReactNode }) {
    return (
        <div className="saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0">
            <div className="saas:min-w-0 saas:space-y-1 saas:text-sm">
                <h3 className="saas:font-medium">{label}</h3>
                <div>{value}</div>
                <div className="saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]">{children}</div>
            </div>
            {action}
        </div>
    );
}

function Decision({ own, said }: { own: Own; said?: string }) {
    const replace = { said: said ?? amount(own.value), until: own.until ? day(own.until) : '', by: own.by ?? t('the system'), on: own.on ? day(own.on) : '' };

    return (
        <>
            <p>{own.until ? t('Set to :said until :until, by :by on :on.', replace) : t('Set to :said with no end date, by :by on :on.', replace)}</p>
            <p>{t('Reason: :reason', { reason: own.reason })}</p>
        </>
    );
}

function Change({ customer, item, suggested, labels, onClose }: { customer: Props['customer']; item: Limit | Feature; suggested: string; labels: Record<string, string>; onClose: () => void }) {
    const limit = 'limit' in item ? item : null;
    const free = limit ? amount(limit.free) : onOff((item as Feature).everyone === 'everyone');
    const url = adminUrl(`saas/customers/${customer.id}/limits`);
    const form = useForm({
        key: item.key,
        to: limit ? 'number' : (item as Feature).on ? 'off' : 'on',
        value: limit?.limit == null ? '' : String(limit.limit),
        until: suggested as string | null,
        reason: '',
    });
    const errors = form.errors as Record<string, string | undefined>;
    const values = { key: form.data.key, to: form.data.to, value: whole(form.data.value), until: form.data.until };
    const impact = useImpact(`${url}/impact`, values, form.errors);
    const lost = Object.entries(impact ?? {});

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
                        {limit ? t('For :customer. May have now: :limit. Has: :count.', { customer: customer.name, limit: amount(limit.limit), count: counted(limit) })
                            : t('For :customer. Now: :state.', { customer: customer.name, state: onOff((item as Feature).on) })}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="saas:grid saas:gap-4">
                    <Field id="to" label={limit ? t('May have') : t('Set to')} error={errors.to}>
                        <Select value={form.data.to} onValueChange={(value: string) => form.setData('to', value)}>
                            <SelectTrigger id="to" className="saas:w-full"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {limit ? <>
                                    <SelectItem value="number">{t('A number')}</SelectItem>
                                    <SelectItem value="unlimited">{t('Unlimited')}</SelectItem>
                                </> : <>
                                    <SelectItem value="on">{t('On')}</SelectItem>
                                    <SelectItem value="off">{t('Off')}</SelectItem>
                                </>}
                                {item.own && <SelectItem value="default">{t('Same as everyone (:default)', { default: free })}</SelectItem>}
                            </SelectContent>
                        </Select>
                    </Field>
                    {limit && form.data.to === 'number' && (
                        <Field id="value" label={t('How many')} error={errors.value}>
                            <Input id="value" type="number" min={0} step={1} inputMode="numeric" required value={form.data.value} aria-invalid={errors.value !== undefined}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('value', e.target.value)} />
                        </Field>
                    )}
                    {form.data.to !== 'default' && (
                        <Field id="until" label={t('Last day')} error={errors.until}
                            help={form.data.until ? t('After that it is the same as everyone again: :default.', { default: free }) : t('It stays until staff change it.')}>
                            {form.data.until !== null && <DatePicker id="until" value={form.data.until} invalid={errors.until !== undefined} onChange={(until) => form.setData('until', until ?? suggested)} />}
                            <div className="saas:flex saas:items-center saas:gap-2">
                                <Checkbox id="no-end" checked={form.data.until === null} onCheckedChange={(checked: boolean) => form.setData('until', checked ? null : suggested)} />
                                <Label htmlFor="no-end" className="saas:font-normal">{t('No end date')}</Label>
                            </div>
                        </Field>
                    )}
                    {limit && lost.length > 0 && (
                        <Warning>{t('This goes out of use: :things. Nothing is deleted, and it comes back when there is room.', { things: lost.map(([key, count]) => `${labels[key] ?? key}: ${count}`).join(', ') })}</Warning>
                    )}
                    {limit && impact !== null && lost.length === 0 && <p className="saas:text-sm saas:text-muted-foreground">{t('Nothing goes out of use.')}</p>}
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
