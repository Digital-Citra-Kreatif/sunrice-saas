import { t } from '@imajiner/admin-sdk';
import { Button, Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@imajiner/admin-sdk/ui';
import { Link } from '@inertiajs/react';
import { day } from './form';
import { money } from './state';

/** What they have to pay. `waits`: they sent a proof or their money came, and we look at it. `refused`: that was no good, and we wait for another. */
export interface Due { number: string; total: number; currency: string; due: string; waits: boolean; refused: boolean; url: string }

export function DueCard({ invoice }: { invoice: Due }) {
    const { number, waits, refused } = invoice;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{waits ? t('We are looking at your payment') : t('You have an invoice to pay')}</CardTitle>
                <CardDescription>
                    {waits ? t('You get an email about :number when we have checked it.', { number }) : t(':number: :total, by :day.', { number, total: money(invoice.total, invoice.currency), day: day(invoice.due) })}
                </CardDescription>
                {refused && <p className="saas:text-sm saas:text-destructive">{t('We could not accept the proof you sent.')} {t('Open the invoice to send another proof.')}</p>}
            </CardHeader>
            <CardFooter><Button variant={waits ? 'outline' : 'default'} asChild><Link href={invoice.url}>{waits || refused ? t('Open the invoice') : t('Pay')}</Link></Button></CardFooter>
        </Card>
    );
}

export interface Mine {
    /** The id of the product. */
    product: number;
    name: string; interval: string; status: string; end: string | null; graceEnd: string | null;
    /** Its end has passed, and what follows starts within minutes. */
    over: boolean;
    /** They keep it for as long as we look at their proof. */
    held: boolean;
    /** What comes at the end: "never", "paid", "held", "same", "next", "grace" or "end". */
    then: string;
    /** Until when, with the period that they paid early. */
    paidUntil: string | null;
    cancelled: boolean; graceDays: number;
    next: { name: string; free: boolean } | null;
}

export const WITHOUT = () => t('Then you have what comes without a plan.');

/** Until when they have it, and what that end means. */
export function Until({ plan, renews = false }: { plan: Mine; renews?: boolean }) {
    if (plan.status === 'grace' && plan.held) return t('Your period is over. You keep what you have while we look at your payment.');
    if (plan.then === 'held') return t('Paid until :day. You can\'t pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.', { day: day(plan.end ?? '') });
    if (plan.over) return t('This period is over. What comes next starts within a few minutes.');
    if (plan.then === 'never') return t('It has no end date.');
    const until = day((plan.status === 'grace' ? plan.graceEnd : plan.end) ?? '');
    if (plan.status === 'grace') {
        return <>{plan.end && t('Your period ended on :day.', { day: day(plan.end) })} {t('You keep what you have until :day.', { day: until })} {plan.then === 'next' ? t('Then you get :plan.', { plan: plan.next?.name ?? '' }) : WITHOUT()}</>;
    }

    return <>{t('Until :day.', { day: until })} {what(plan, renews)}</>;
}

function what({ then, next, graceDays, paidUntil, cancelled }: Mine, renews: boolean): string {
    switch (then) {
        case 'same': return t('Then it goes on by itself. It costs nothing.');
        case 'paid': return `${t('You paid for the next period too: that is until :day.', { day: day(paidUntil ?? '') })}${cancelled ? ` ${WITHOUT()}` : ''}`;
        case 'next': return next?.free ? t('Then you get :plan.', { plan: next.name }) : renews ? t('Then you get :plan. You get an invoice for it before that day.', { plan: next?.name ?? '' }) : t('Then you get :plan. Ask us before that day how to pay for it.', { plan: next?.name ?? '' });
        case 'grace': return renews ? t('The next period starts when you pay its invoice, which you get before that day. If you don\'t, you keep what you have for :count more days, and then you have what comes without a plan.', { count: graceDays }) : t('To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.', { count: graceDays });
        default: return WITHOUT();
    }
}
