import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, PageHeader, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
    SettingsLayout, useBreadcrumbs, useUnsavedChanges, type SettingsNavEntry,
} from '@imajiner/admin-sdk/ui';
import { Head, useForm } from '@inertiajs/react';
import type { ChangeEvent } from 'react';
import { Choice, control, Problem, Reason, typed, useImpact, Warning } from '../form';
import { Refused, renewable, Save, useSeen, type Renew } from '../saving';

interface Limit { key: string; label: string; value: number | null; open: boolean | null; monthly?: boolean }

interface Props {
    /** What the settings were when this page was loaded: nobody saves over a change they haven't seen. */
    version: string;
    /** `value` null is unlimited; `open` is null for what can't be closed here; `monthly`: an amount a month. */
    limits: Limit[];
    features: { key: string; label: string; state: string }[];
    /** What customers can do themselves. */
    customers: Record<string, boolean>;
    settingsNav: SettingsNavEntry[];
}

interface Answers {
    limits: Record<string, { to: string; value: string }>;
    open: Record<string, boolean>;
    features: Record<string, string>;
    customers: Record<string, boolean>;
    reason: string;
}

const answers = ({ limits, features, customers }: Props): Answers => ({
    limits: Object.fromEntries(limits.map(({ key, value }) => [key, { to: value === null ? 'unlimited' : 'number', value: value === null ? '' : String(value) }])),
    open: Object.fromEntries(limits.filter(({ open }) => open !== null).map(({ key, open }) => [key, open === true])),
    features: Object.fromEntries(features.map(({ key, state }) => [key, state])),
    customers,
    reason: '',
});

const switches = () => [
    { key: 'create', label: t('Create workspaces'), help: t('Off: customers work in the workspaces they have now.') },
    { key: 'invite', label: t('Invite people'), help: t('Off: open invitations stop working. Who is in a workspace stays in it.') },
    { key: 'transfer', label: t('Transfer a workspace'), help: t('Off: owners cannot offer a workspace to a member, and open offers stop working.') },
];

export default renewable(AccessForm);

function AccessForm(props: Props & Renew) {
    const { version, limits, features, settingsNav, renew } = props;
    useBreadcrumbs([{ label: t('Settings'), href: adminUrl('settings') }, { label: t('Access') }]);
    const form = useForm<Answers>(answers(props));
    const errors = form.errors as Record<string, string | undefined>;
    const values = {
        limits: Object.fromEntries(Object.entries(form.data.limits).map(([key, { to, value }]) => [key, { to, value: typed(value) }])),
        open: form.data.open,
        features: form.data.features,
        customers: form.data.customers,
    };
    const impact = useImpact(adminUrl('saas/access/impact'), values, form.errors);
    const seen = useSeen(version);
    // Before the numbers of people are there it can be saved too: the server refuses what takes away more than was shown.
    const save = () => {
        form.transform((data) => ({ ...values, version: seen.version(), reason: data.reason, confirmed: impact }));
        form.put(adminUrl('settings/access'), { preserveScroll: true, onSuccess: renew });
    };
    useUnsavedChanges(form.isDirty, save);
    const setLimit = (key: string, change: Partial<Answers['limits'][string]>) => form.setData('limits', { ...form.data.limits, [key]: { to: 'number', value: '', ...form.data.limits[key], ...change } });
    const people = (key: string) => impact?.[key] ?? 0;
    const amounts = limits.filter(({ monthly }) => monthly);
    const row = ({ key, label, open, monthly }: Limit) => (
        <div key={key} className="saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0">
            <div className="saas:grid saas:gap-2">
                <Label htmlFor={`limit-${key}`}>{label}</Label>
                <div className="saas:flex saas:flex-wrap saas:gap-2">
                    <Select value={form.data.limits[key]?.to} onValueChange={(to: string) => setLimit(key, { to })}>
                        <SelectTrigger {...control(`limit-${key}`, { error: errors[`limits.${key}.to`] })} className="saas:w-40"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="number">{t('A number')}</SelectItem>
                            <SelectItem value="unlimited">{t('Unlimited')}</SelectItem>
                        </SelectContent>
                    </Select>
                    {form.data.limits[key]?.to === 'number' && (
                        <Input {...control(`limit-${key}`, { required: true, error: errors[`limits.${key}.value`] })} id={undefined} type="number" min={0} step={1} inputMode="numeric" className="saas:w-28" aria-label={t('How many :things', { things: label })}
                            value={form.data.limits[key]?.value ?? ''} onChange={(e: ChangeEvent<HTMLInputElement>) => setLimit(key, { value: e.target.value })} />
                    )}
                    {monthly && form.data.limits[key]?.to === 'number' && <span className="saas:self-center saas:text-sm saas:text-muted-foreground">{t('per month')}</span>}
                </div>
                <Problem id={`limit-${key}-error`} message={errors[`limits.${key}.to`] ?? errors[`limits.${key}.value`]} />
            </div>
            {people(key) > 0 && <Warning>{monthly ? (people(key) === 1 ? t('1 person has less per month from now on.') : t(':count people have less per month from now on.', { count: people(key) })) : people(key) === 1 ? t('1 person has more in use. The newest go out of use for them, and nothing is deleted.') : t(':count people have more in use. The newest go out of use for them, and nothing is deleted.', { count: people(key) })}</Warning>}
            {open !== null && (
                <Choice id={`open-${key}`} label={t('New ones can be added')} help={t('Off closes this for everyone. What is there already stays in use.')}
                    checked={form.data.open[key] === true} onChange={(checked) => form.setData('open', { ...form.data.open, [key]: checked })} />
            )}
        </div>
    );

    return (
        <SettingsLayout items={settingsNav} current="access">
            <Head title={t('Access')} />
            <form noValidate className="saas:flex saas:flex-col saas:gap-6" onSubmit={(event) => { event.preventDefault(); save(); }}>
                <PageHeader title={t('Access')} description={t('What every customer may have. A limit set on a customer\'s own page comes before the one here.')} primary={<Save busy={form.processing} />} />
                <Refused seen={seen} busy={form.processing} errors={errors} onMine={save} renew={renew} />

                <Card>
                    <CardHeader>
                        <CardTitle>{t('Limits for everyone')}</CardTitle>
                        <CardDescription>{t('How much one person may have in all the workspaces they own.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:divide-y saas:divide-border/60">
                        {limits.filter(({ monthly }) => !monthly).map(row)}
                    </CardContent>
                </Card>

                {amounts.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Per month, for everyone')}</CardTitle>
                            <CardDescription>{t('How much one person may use in a calendar month, in all the workspaces they own. At 0 only who gets it from a plan or from staff has any.')}</CardDescription>
                        </CardHeader>
                        <CardContent className="saas:divide-y saas:divide-border/60">{amounts.map(row)}</CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>{t('What customers can do themselves')}</CardTitle>
                        <CardDescription>{t('What is there stays, and staff can still make changes.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:grid saas:gap-5">
                        {switches().map(({ key, label, help }) => (
                            <Choice key={key} id={`customers-${key}`} label={label} help={help}
                                checked={form.data.customers[key] === true} onChange={(checked) => form.setData('customers', { ...form.data.customers, [key]: checked })} />
                        ))}
                    </CardContent>
                </Card>

                {features.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Features')}</CardTitle>
                            <CardDescription>{t('A feature that is off for everyone is also off for customers who were given it.')}</CardDescription>
                        </CardHeader>
                        <CardContent className="saas:divide-y saas:divide-border/60">
                            {features.map(({ key, label }) => (
                                <div key={key} className="saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0">
                                    <div className="saas:grid saas:gap-2">
                                        <Label htmlFor={`feature-${key}`}>{label}</Label>
                                        <Select value={form.data.features[key]} onValueChange={(state: string) => form.setData('features', { ...form.data.features, [key]: state })}>
                                            <SelectTrigger {...control(`feature-${key}`, { error: errors[`features.${key}`] })} className="saas:w-full saas:sm:w-72"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="everyone">{t('Everyone has it')}</SelectItem>
                                                <SelectItem value="own">{t('Only customers who were given it')}</SelectItem>
                                                <SelectItem value="off">{t('Off for everyone')}</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Problem id={`feature-${key}-error`} message={errors[`features.${key}`]} />
                                    </div>
                                    {people(key) > 0 && <Warning>{people(key) === 1 ? t('1 person loses it.') : t(':count people lose it.', { count: people(key) })}</Warning>}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardContent><Reason value={form.data.reason} onChange={(reason) => form.setData('reason', reason)} error={errors.reason} /></CardContent>
                </Card>
            </form>
        </SettingsLayout>
    );
}
