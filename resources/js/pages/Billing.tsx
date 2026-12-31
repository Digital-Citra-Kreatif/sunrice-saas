import { adminUrl, t } from '@imajiner/admin-sdk';
import {
    Card, CardContent, CardDescription, CardHeader, CardTitle, Input, PageHeader, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SettingsLayout, Textarea,
    useBreadcrumbs, useUnsavedChanges, type SettingsNavEntry,
} from '@imajiner/admin-sdk/ui';
import { Head, useForm } from '@inertiajs/react';
import type { ChangeEvent } from 'react';
import { Choice, Field, Reason, typed, useAnswer, Warning } from '../form';
import { Refused, renewable, Save, useSeen, type Renew } from '../saving';

interface Values {
    billing: boolean; daysToPay: number;
    /** Who gets a mail for each new proof. Empty is nobody. */
    proofEmail: string;
    sellerName: string; sellerAddress: string; sellerTaxNumber: string; sellerEmail: string;
    midtrans: boolean;
    bankTransfer: boolean; bankName: string; bankNumber: string; bankHolder: string; bankInstructions: string;
    /** In percent: "11" or "11.5". */
    taxRate: string; taxIncluded: boolean;
    numberFormat: string; numberDigits: number; numberYearly: boolean;
}

interface Props {
    /** What the settings were when this page was loaded: nobody saves over a change they haven't seen. */
    version: string;
    values: Values;
    /** The keys are in the config of the server. `problem`: why it can't be used. */
    midtrans: { hasKey: boolean; sandbox: boolean; problem: string | null };
    /** Whether plans are on. Billing needs them. */
    plans: boolean;
    /** How many invoices are still to be paid. */
    open: number;
    /** How many payments somebody has to look at. */
    waiting: number;
    /** How many have a plan that they paid, and would have to pay again. */
    held: number;
    settingsNav: SettingsNavEntry[];
}

export default renewable(BillingForm);

type Text = 'bankName' | 'bankNumber' | 'bankHolder' | 'bankInstructions' | 'sellerName' | 'sellerAddress' | 'sellerTaxNumber' | 'sellerEmail' | 'taxRate' | 'numberFormat' | 'numberDigits' | 'daysToPay' | 'proofEmail';

function BillingForm({ version, values, midtrans, plans, open, waiting, held, settingsNav, renew }: Props & Renew) {
    useBreadcrumbs([{ label: t('Settings'), href: adminUrl('settings') }, { label: t('Billing') }]);
    const form = useForm({ ...values, numberDigits: String(values.numberDigits), daysToPay: String(values.daysToPay), reason: '' });
    const { data } = form;
    const errors = form.errors as Record<string, string | undefined>;
    const number = { numberFormat: data.numberFormat, numberDigits: typed(data.numberDigits), numberYearly: data.numberYearly };
    const answer = useAnswer<{ next: string; problem: string }>(adminUrl('saas/billing/number'), number, form.errors);
    const seen = useSeen(version);
    const save = () => {
        form.transform((now) => ({ ...now, version: seen.version(), taxRate: now.taxRate.trim().replace(',', '.'), numberDigits: typed(now.numberDigits), daysToPay: typed(now.daysToPay) }) as unknown as typeof data);
        form.put(adminUrl('settings/billing'), { preserveScroll: true, onSuccess: renew });
    };
    useUnsavedChanges(form.isDirty, save);
    const text = (id: Text) => ({
        value: data[id],
        onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => form.setData(id, e.target.value),
    });

    return (
        <SettingsLayout items={settingsNav} current="billing">
            <Head title={t('Billing')} />
            <form noValidate className="saas:flex saas:flex-col saas:gap-6" onSubmit={(event) => { event.preventDefault(); save(); }}>
                <PageHeader title={t('Billing')} description={t('How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.')} primary={<Save busy={form.processing} />} />
                <Refused seen={seen} busy={form.processing} errors={errors} onMine={save} renew={renew} />

                <Card>
                    <CardContent className="saas:grid saas:gap-5">
                        <Choice id="billing" label={t('Billing')} help={t('On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts.')}
                            error={errors.billing} checked={data.billing} onChange={(checked) => form.setData('billing', checked)} />
                        {!plans && <Warning>{t('Plans are off. Turn them on first, under Plan rules.')}</Warning>}
                        {values.billing && !data.billing && open > 0 && <Warning>{open === 1 ? t('1 invoice is still to be paid, and stays.') : t(':count invoices are still to be paid, and stay.', { count: open })}</Warning>}
                        {values.billing && !data.billing && held > 0 && <Warning>{held === 1 ? t('1 customer has a plan they paid. It doesn\'t end while billing is off, as they can\'t pay for the next period.') : t(':count customers have a plan they paid. Those don\'t end while billing is off, as they can\'t pay for the next period.', { count: held })}</Warning>}
                        <Field id="daysToPay" required label={t('Days to pay')} help={t('For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid.')} error={errors.daysToPay}>
                            {(control) => <Input {...control} type="number" min={1} max={60} step={1} inputMode="numeric" className="saas:w-28" {...text('daysToPay')} />}
                        </Field>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader><CardTitle>{t('Ways to pay')}</CardTitle></CardHeader>
                    <CardContent className="saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2">
                        <div className="saas:sm:col-span-2 saas:grid saas:gap-5">
                            <Choice id="bankTransfer" label={t('Bank transfer')} help={t('Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments.')}
                                error={errors.bankTransfer} checked={data.bankTransfer} onChange={(checked) => form.setData('bankTransfer', checked)} />
                            {values.bankTransfer && !data.bankTransfer && waiting > 0 && <Warning>{waiting === 1 ? t('1 payment waits for you. You can still approve it.') : t(':count payments wait for you. You can still approve them.', { count: waiting })}</Warning>}
                        </div>
                        <Field id="bankName" required={data.bankTransfer} label={t('Bank')} error={errors.bankName}>{(control) => <Input {...control} maxLength={100} {...text('bankName')} />}</Field>
                        <Field id="bankNumber" required={data.bankTransfer} label={t('Account number')} error={errors.bankNumber}>{(control) => <Input {...control} maxLength={50} inputMode="numeric" autoComplete="off" {...text('bankNumber')} />}</Field>
                        <Field id="bankHolder" required={data.bankTransfer} label={t('Account holder')} error={errors.bankHolder}>{(control) => <Input {...control} maxLength={100} {...text('bankHolder')} />}</Field>
                        <Field id="bankInstructions" label={t('What else to know')} help={t('Shown under the account. A new account is for new invoices: who was told this one keeps it.')} error={errors.bankInstructions}>{(control) => <Textarea {...control} rows={2} maxLength={500} {...text('bankInstructions')} />}</Field>
                        <Field id="proofEmail" label={t('Mail for each payment that waits to')} help={t('The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard.')} error={errors.proofEmail}>{(control) => <Input {...control} type="email" maxLength={255} {...text('proofEmail')} />}</Field>
                        <div className="saas:sm:col-span-2 saas:grid saas:gap-5 saas:border-t saas:border-border/60 saas:pt-5">
                            <Choice id="midtrans" label="Midtrans" help={t('Customers pay on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card, and their plan starts by itself.')}
                                error={errors.midtrans} checked={data.midtrans} onChange={(checked) => form.setData('midtrans', checked)} />
                            <p className="saas:text-sm">{!midtrans.hasKey ? t('There is no key of Midtrans on the server yet. Your developer puts it there: it is never kept here.') : midtrans.sandbox ? t('The key is on the server, and Midtrans is set to its sandbox.') : t('The key is on the server, and Midtrans is set to production.')}</p>
                            {midtrans.hasKey && midtrans.problem && <Warning>{midtrans.problem} {t('Ask your developer to fix this.')}</Warning>}
                            {midtrans.hasKey && midtrans.sandbox && data.midtrans && <Warning>{t('The sandbox is for trying out: customers get a plan without paying real money.')}</Warning>}
                            {values.midtrans && !data.midtrans && <Warning>{t('Who has a page of Midtrans open can still pay on it, and that counts.')}</Warning>}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t('Who sells')}</CardTitle>
                        <CardDescription>{t('It is on every invoice, so billing needs it. The tax number only when you ask tax.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2">
                        <Field id="sellerName" required={data.billing} label={t('Name')} error={errors.sellerName}>{(control) => <Input {...control} maxLength={100} {...text('sellerName')} />}</Field>
                        <Field id="sellerTaxNumber" required={data.billing && Number(data.taxRate.trim().replace(',', '.')) > 0} label={t('Tax number')} error={errors.sellerTaxNumber}>{(control) => <Input {...control} maxLength={50} {...text('sellerTaxNumber')} />}</Field>
                        <Field id="sellerAddress" required={data.billing} label={t('Address')} error={errors.sellerAddress}>{(control) => <Textarea {...control} rows={3} maxLength={500} {...text('sellerAddress')} />}</Field>
                        <Field id="sellerEmail" required={data.billing} label={t('Email address')} help={t('Where customers can ask about an invoice.')} error={errors.sellerEmail}>{(control) => <Input {...control} type="email" maxLength={255} {...text('sellerEmail')} />}</Field>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader><CardTitle>{t('Tax')}</CardTitle></CardHeader>
                    <CardContent className="saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2">
                        <Field id="taxRate" required label={t('Rate in percent')} help={t('0: no tax on the invoice.')} error={errors.taxRate}>
                            {(control) => <Input {...control} inputMode="decimal" maxLength={6} className="saas:w-28" {...text('taxRate')} />}
                        </Field>
                        <Field id="taxIncluded" label={t('The price of a plan')} help={t('The tax is counted over the whole invoice. Half a unit goes up.')}>
                            {(control) => <Select value={data.taxIncluded ? 'included' : 'added'} onValueChange={(value: string) => form.setData('taxIncluded', value === 'included')}>
                                <SelectTrigger {...control} className="saas:w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="added">{t('Is without tax: it is added')}</SelectItem>
                                    <SelectItem value="included">{t('Has the tax in it')}</SelectItem>
                                </SelectContent>
                            </Select>}
                        </Field>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t('Invoice number')}</CardTitle>
                        <CardDescription>{t('The counter goes on when you change the format.')}</CardDescription>
                    </CardHeader>
                    <CardContent className="saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2">
                        <Field id="numberFormat" required label={t('Format')} error={errors.numberFormat ?? answer?.problem}>
                            {(control) => <>
                                <Input {...control} maxLength={40} spellCheck={false} autoComplete="off" {...text('numberFormat')} />
                                <p className="saas:text-sm" aria-live="polite">{t('The next one:')} <strong className="saas:font-medium saas:[overflow-wrap:anywhere]">{answer?.next ?? '…'}</strong></p>
                            </>}
                        </Field>
                        <dl className="saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground">
                            {[['{number}', t('the counter')], ['{year}', t('the year it is issued in, such as 2027')], ['{month}', t('the month, such as 03')]].map(([place, meaning]) => (
                                <div key={place} className="saas:flex saas:gap-2"><dt className="saas:font-mono saas:text-foreground">{place}</dt><dd>{meaning}</dd></div>
                            ))}
                        </dl>
                        <Field id="numberDigits" required label={t('Digits of the counter')} help={t('With zeros in front. It gets longer when it has to.')} error={errors.numberDigits}>
                            {(control) => <Input {...control} type="number" min={1} max={10} step={1} inputMode="numeric" className="saas:w-28" {...text('numberDigits')} />}
                        </Field>
                        <Field id="numberYearly" label={t('Start again from 1')} help={t('It counts from the next new year. Until then the counter goes on.')}>
                            {(control) => <Select value={data.numberYearly ? 'yearly' : 'never'} onValueChange={(value: string) => form.setData('numberYearly', value === 'yearly')}>
                                <SelectTrigger {...control} className="saas:w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="yearly">{t('Each year')}</SelectItem>
                                    <SelectItem value="never">{t('Never')}</SelectItem>
                                </SelectContent>
                            </Select>}
                        </Field>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent><Reason value={data.reason} onChange={(reason) => form.setData('reason', reason)} error={errors.reason} /></CardContent>
                </Card>
            </form>
        </SettingsLayout>
    );
}
