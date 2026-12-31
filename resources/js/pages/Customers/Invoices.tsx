import { adminUrl, t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardFooter, CardHeader, CardTitle, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@imajiner/admin-sdk/ui';
import { Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { day, Field, Problem, Reason, useFirstWrong, useReply } from '../../form';
import { forWhat, InvoiceState, Sums, type Invoice, type Parts } from '../../invoices';
import { money } from '../../state';
import { Choose, per, type Plan, type Product } from './Plan';

interface Props { invoices: Invoice[] | null; customer: { id: number; name: string; email: string }; plan: Plan | null; version: string; products: Product[]; mayMake: boolean }

/** The last few of this customer, and a new one. */
export function Invoices({ mayMake, ...props }: Props) {
    const { invoices, customer, plan } = props;
    const [making, setMaking] = useState(false);
    // What is no longer sold can still be renewed.
    const sold = props.products.filter((product) => (product.active || (product.id === plan?.next && plan.status !== 'ended')) && product.prices.some((price) => price !== null && price > 0));

    return (
        <Card>
            <CardHeader><CardTitle>{t('Invoices')}</CardTitle></CardHeader>
            {invoices && (
                <CardContent>
                    {invoices.length === 0 ? <p className="saas:text-sm saas:text-muted-foreground">{t('No invoices yet.')}</p> : (
                        <ul className="saas:divide-y saas:divide-border/60 saas:text-sm">
                            {invoices.map((invoice) => (
                                <li key={invoice.id} className="saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0">
                                    <div className="saas:min-w-0 saas:[overflow-wrap:anywhere]">
                                        <Link href={adminUrl(`saas/invoices/${invoice.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{invoice.number}</Link>
                                        <div className="saas:text-muted-foreground">{forWhat(invoice)} · {money(invoice.total, invoice.currency)} · {day(invoice.issued)}</div>
                                    </div>
                                    <InvoiceState staff state={invoice.state} />
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            )}
            {(mayMake && sold.length > 0 || (invoices?.length ?? 0) > 0) && (
                <CardFooter className="saas:flex-wrap saas:gap-2">
                    {mayMake && sold.length > 0 && <Button variant="outline" onClick={() => setMaking(true)}>{t('New invoice')}</Button>}
                    {invoices && invoices.length > 0 && <Button variant="ghost" asChild><Link href={`${adminUrl('saas/invoices')}?search=${encodeURIComponent(customer.email)}`}>{t('See all of them')}</Link></Button>}
                </CardFooter>
            )}
            {making && <Make {...props} sold={sold} onClose={() => setMaking(false)} />}
        </Card>
    );
}

function Make({ customer, plan, version, sold, onClose }: Omit<Props, 'mayMake'> & { sold: Product[]; onClose: () => void }) {
    const first = sold.find((product) => product.id === plan?.next) ?? sold[0];
    const intervals = (product?: Product) => product?.intervals.filter((_, index) => (product.prices[index] ?? 0) > 0) ?? [];
    const pick = (product?: Product, wish?: string) => ({ product: product?.id ?? 0, interval: intervals(product).find((interval) => interval === wish) ?? intervals(product)[0] ?? '' });
    const form = useForm({ ...pick(first, plan?.nextInterval), reason: '' });
    const { data } = form;
    useFirstWrong(form.errors);
    const errors = form.errors as Record<string, string | undefined>;
    const chosen = sold.find((product) => product.id === data.product);
    const url = adminUrl(`saas/customers/${customer.id}/invoices`);
    // They get it by mail: nobody makes one before its total is on the screen, also not just after they chose another plan or period.
    const reply = useReply<Parts & Pick<Invoice, 'total' | 'currency'>>(`${url}/preview`, { product: data.product, interval: data.interval }, form.errors);
    const draft = reply?.said.lines ? reply.said as Parts & Invoice : null;
    const renews = plan !== null && plan.status !== 'ended' && plan.end !== null && plan.next === data.product && plan.nextInterval === data.interval;

    const save = (event: FormEvent) => {
        event.preventDefault();
        form.transform((now) => ({ ...now, version, total: draft?.total, currency: draft?.currency }));
        form.post(url, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => open || onClose()}>
            <DialogContent className="saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{t('New invoice')}</DialogTitle>
                    <DialogDescription>{t('For :customer, who gets it by mail and pays it on their own page. One that is still to be paid is no longer valid then. Did they transfer the money for that one already? Then ask them to send the proof there, and make no new one.', { customer: customer.name })}</DialogDescription>
                </DialogHeader>
                <form noValidate onSubmit={save} className="saas:grid saas:gap-4">
                    <Field id="product" label={t('Plan')} error={errors.product ?? reply?.refused}>
                        {(control) => <Choose {...control} value={String(data.product)} options={sold.map((product) => [String(product.id), product.name])}
                            onChange={(id) => form.setData((now) => ({ ...now, ...pick(sold.find((product) => product.id === Number(id)), now.interval) }))} />}
                    </Field>
                    <Field id="interval" label={t('Period')} error={errors.interval}
                        help={renews ? t('This is their next period. It starts when the one they have ends.') : t('It starts when it is paid, in place of what they have. Days they paid and would not use come off.')}>
                        {(control) => <Choose {...control} value={data.interval} onChange={(interval) => form.setData('interval', interval)} options={intervals(chosen).map((interval) => [interval, per(interval)])} />}
                    </Field>
                    <Problem message={errors.total} />
                    {draft && <div className="saas:rounded-md saas:border saas:border-border saas:p-4"><Sums invoice={draft} /></div>}
                    {reply === null && <p className="saas:text-sm saas:text-muted-foreground">{t('Working out the total…')}</p>}
                    {reply && !draft && !reply.refused && (
                        <div className="saas:flex saas:flex-wrap saas:items-center saas:gap-3">
                            <Problem message={t('The total could not be loaded, so the invoice can\'t be made yet.')} />
                            {/* It is asked again when the errors are others. */}
                            <Button type="button" variant="outline" size="sm" onClick={() => form.clearErrors()}>{t('Try again')}</Button>
                        </div>
                    )}
                    <Reason value={data.reason} onChange={(reason) => form.setData('reason', reason)} error={errors.reason ?? errors.to} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button>
                        <Button type="submit" disabled={form.processing || draft === null}>{t('Create invoice')}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
