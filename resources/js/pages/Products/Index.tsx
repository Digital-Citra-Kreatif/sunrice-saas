import { adminUrl, t } from '@imajiner/admin-sdk';
import { Badge, Button, Card, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Confirm } from '../../confirm';
import { List } from '../../list';
import { included, money, type Included } from '../../state';

interface Product {
    id: number; name: string; description: string | null; currency: string; monthly: number | null; yearly: number | null; trial: number;
    active: boolean; used: boolean; customers: number; includes: Included[];
}

interface Props {
    products: Product[];
    may: { create: boolean; update: boolean; delete: boolean };
}

function Prices({ monthly, yearly, currency, trial }: Product) {
    return (
        <>
            {monthly !== null && <div>{t(':price a month', { price: money(monthly, currency) })}</div>}
            {yearly !== null && <div>{t(':price a year', { price: money(yearly, currency) })}</div>}
            {monthly === null && yearly === null && t('No price')}
            {trial > 0 && <div className="saas:text-xs saas:text-muted-foreground">{t(':count days of trial', { count: trial })}</div>}
        </>
    );
}

export default function ProductsIndex({ products, may }: Props) {
    useBreadcrumbs([{ label: t('Plans') }]);
    const [deleting, setDeleting] = useState<Product | null>(null);
    const [busy, setBusy] = useState(false);
    const [moved, setMoved] = useState('');
    // The buttons stay on: one that is turned off loses the focus, and with it the place of who moves a plan with the keyboard.
    const move = (from: number, to: number) => {
        const product = products[from];
        if (busy || !product || to < 0 || to >= products.length) return;
        const ids = products.map((product) => product.id);
        ids.splice(to, 0, ...ids.splice(from, 1));
        router.put(adminUrl('saas/products/order'), { ids }, {
            preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false),
            onSuccess: () => setMoved(t(':name is now number :place of :count.', { name: product.name, place: to + 1, count: products.length })),
        });
    };
    const add = <Button asChild><Link href={adminUrl('saas/products/create')}><Plus />{t('New plan')}</Link></Button>;

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Plans')} />
            <PageHeader title={t('Plans')} description={t('What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have.')} actions={may.create ? add : undefined} />
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={{ rows: products, total: products.length, page: 1, pages: 1, previous: null, next: null }} empty={t('No plans yet.')} columns={[
                    {
                        label: t('Plan'), cell: (row) => (
                            <>
                                {may.update ? <Link href={adminUrl(`saas/products/${row.id}`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.name}</Link> : <span className="saas:font-medium">{row.name}</span>}
                                {!row.active && <Badge variant="secondary" className="saas:ml-2">{t('No longer sold')}</Badge>}
                                {row.description && <div className="saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground">{row.description}</div>}
                            </>
                        ),
                    },
                    { label: t('Price'), cell: (row) => <Prices {...row} /> },
                    { label: t('Includes'), cell: (row) => <div className="saas:whitespace-normal saas:lg:min-w-44">{included(row.includes)}</div> },
                    { label: t('Customers'), cell: (row) => row.customers },
                    ...(may.update || may.delete ? [{
                        label: t('Order and delete'), action: true, cell: (row: Product) => {
                            const at = products.indexOf(row);
                            return (
                                <div className="saas:flex saas:justify-end saas:gap-1">
                                    {may.delete && !row.used && <Button variant="ghost" size="icon" className="saas:size-8" aria-label={t('Delete :name', { name: row.name })} onClick={() => setDeleting(row)}><Trash2 /></Button>}
                                    {may.update && products.length > 1 && (
                                        <>
                                            <Button variant="ghost" size="icon" className="saas:size-8 saas:aria-disabled:opacity-50" aria-disabled={at === 0} aria-label={t('Move :name up', { name: row.name })} onClick={() => move(at, at - 1)}><ArrowUp /></Button>
                                            <Button variant="ghost" size="icon" className="saas:size-8 saas:aria-disabled:opacity-50" aria-disabled={at === products.length - 1} aria-label={t('Move :name down', { name: row.name })} onClick={() => move(at, at + 1)}><ArrowDown /></Button>
                                        </>
                                    )}
                                </div>
                            );
                        },
                    }] : []),
                ]} />
            </Card>
            <p aria-live="polite" className="saas:sr-only">{moved}</p>
            {deleting && (
                <Confirm title={t('Delete :name?', { name: deleting.name })} action={t('Delete')} destructive onClose={() => setDeleting(null)}
                    send={(options) => router.delete(adminUrl(`saas/products/${deleting.id}`), options)}>
                    {t('Nobody ever had or chose this plan. It can\'t be brought back.')}
                </Confirm>
            )}
        </div>
    );
}
