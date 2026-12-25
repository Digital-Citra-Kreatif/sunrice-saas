import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, PageHeader, SettingsLayout, useBreadcrumbs, useUnsavedChanges, type SettingsNavEntry } from '@imajiner/admin-sdk/ui';
import { Head, useForm } from '@inertiajs/react';
import type { ChangeEvent } from 'react';
import { Choice, Field, Problem, Reason, Warning, whole } from '../form';

interface Props {
    /** What the settings were when this page was loaded: nobody saves over a change they haven't seen. */
    version: string;
    plans: boolean;
    trials: boolean;
    graceDays: number;
    /** Before the end of a period: for the invoice of the next one, and for the mail that says it isn't paid. */
    renewalDays: number;
    reminderDays: number;
    /** How many have a plan; of those on trial, in grace, and with an end that has passed. */
    people: { all: number; trialing: number; grace: number; over: number };
    settingsNav: SettingsNavEntry[];
}

/** Starts afresh with what was saved: the version is another one then. */
export default function PlanRules(props: Props) {
    return <RulesForm key={props.version} {...props} />;
}

function RulesForm({ version, plans, trials, graceDays, renewalDays, reminderDays, people, settingsNav }: Props) {
    useBreadcrumbs([{ label: t('Settings'), href: adminUrl('settings') }, { label: t('Plan rules') }]);
    const form = useForm({ plans, trials, graceDays: String(graceDays), renewalDays: String(renewalDays), reminderDays: String(reminderDays), reason: '' });
    const { data } = form;
    const errors = form.errors as Record<string, string | undefined>;
    const save = () => {
        form.transform((now) => ({ ...now, version, graceDays: whole(now.graceDays), renewalDays: whole(now.renewalDays), reminderDays: whole(now.reminderDays) }) as unknown as typeof data);
        form.put(adminUrl('settings/plans'), { preserveScroll: true });
    };
    useUnsavedChanges(form.isDirty, save);
    const days = (id: 'graceDays' | 'renewalDays' | 'reminderDays', min: number, max: number) => ({
        id, type: 'number', min, max, step: 1, inputMode: 'numeric' as const, required: true, className: 'saas:w-28', value: data[id], 'aria-invalid': errors[id] !== undefined,
        onChange: (e: ChangeEvent<HTMLInputElement>) => form.setData(id, e.target.value),
    });

    return (
        <SettingsLayout items={settingsNav} current="plans">
            <Head title={t('Plan rules')} />
            <form className="saas:flex saas:flex-col saas:gap-6" onSubmit={(event) => { event.preventDefault(); save(); }}>
                <PageHeader title={t('Plan rules')} description={t('For all plans and everyone who has one. What you sell is under Plans.')} />

                <Card>
                    <CardHeader><CardTitle>{t('What customers can do')}</CardTitle></CardHeader>
                    <CardContent className="saas:grid saas:gap-5">
                        <Choice id="plans" label={t('Plans')} help={t('On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day.')}
                            checked={data.plans} onChange={(checked) => form.setData('plans', checked)} />
                        <Problem message={errors.plans} />
                        {plans && !data.plans && (
                            <Warning>{people.all === 1 ? t('1 person has a plan now, and keeps what it gives.') : t(':count people have a plan now, and keep what it gives.', { count: people.all })} {t('Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.')}</Warning>
                        )}
                        {!plans && data.plans && people.all > 0 && (
                            <Warning>
                                {people.all === 1 ? t('1 person has a plan now, and sees it from then on.') : t(':count people have a plan now, and see it from then on.', { count: people.all })}{' '}
                                {people.over > 0 && <>{people.over === 1 ? t('For 1 of them the end has passed.') : t('For :count of them the end has passed.', { count: people.over })} {t('Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.')}</>}
                            </Warning>
                        )}
                        <Choice id="trials" label={t('Trials')} help={t('On: a customer can try one plan that has days of trial, once per account.')} checked={data.trials} onChange={(checked) => form.setData('trials', checked)} />
                        {trials && !data.trials && people.trialing > 0 && <Warning>{people.trialing === 1 ? t('1 person is on trial now, and finishes it.') : t(':count people are on trial now, and finish it.', { count: people.trialing })}</Warning>}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t('Before the end of a period')}</CardTitle>
                        <CardDescription>{t('With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2">
                        <Field id="renewalDays" required label={t('Send the invoice, days before the end')} error={errors.renewalDays} help={t('Counts from the next run. Invoices that were sent stay.')}><Input {...days('renewalDays', 1, 60)} /></Field>
                        <Field id="reminderDays" required label={t('Send a reminder, days before the end')} error={errors.reminderDays} help={t('Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over.')}><Input {...days('reminderDays', 1, 60)} /></Field>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t('After a period')}</CardTitle>
                        <CardDescription>{t('A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:grid saas:gap-5">
                        <Field id="graceDays" required label={t('Days of grace')} error={errors.graceDays} help={t('0: the plan ends at once. A number set on a customer\'s own page comes before this one.')}>
                            <Input {...days('graceDays', 0, 365)} />
                        </Field>
                        {whole(data.graceDays) !== graceDays && people.grace > 0 && (
                            <Warning>{people.grace === 1 ? t('1 person is in grace now. Their end date stays as it is.') : t(':count people are in grace now. Their end dates stay as they are.', { count: people.grace })} {t('This is for grace that begins later.')}</Warning>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="saas:grid saas:gap-4">
                        <Reason value={data.reason} onChange={(reason) => form.setData('reason', reason)} error={errors.reason} />
                        <Problem message={errors.version} />
                        <div><Button type="submit" disabled={form.processing}>{t('Save')}</Button></div>
                    </CardContent>
                </Card>
            </form>
        </SettingsLayout>
    );
}
