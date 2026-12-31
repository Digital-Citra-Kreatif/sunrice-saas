import { adminUrl, t } from '@imajiner/admin-sdk';
import { Badge, Button, Card, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Confirm } from '../../confirm';
import { List, type Listing } from '../../list';
import { RowMenu } from '../../row-menu';
import { count, included, money, type Included } from '../../state';

interface Product {
    id: number; name: string; description: string | null; currency: string; monthly: number | null; yearly: number | null; trial: number;
    active: boolean; used: boolean; customers: number; includes: Included[];
}

interface Props {
    products: Listing<Product>;
    order: number[];
    may: { create: boolean; update: boolean; delete: boolean };
}

function Prices({ monthly, yearly, currency, trial }: Product) {
    return (
        <>
            {monthly !== null && <div>{t(':price a month', { price: money(monthly, currency) })}</div>}
            {yearly !== null && <div>{t(':price a year', { price: money(yearly, currency) })}</div>}
            {monthly === null && yearly === null && '—'}
            {trial > 0 && <div className="saas:text-xs saas:text-muted-foreground">{t(':count days of trial', { count: trial })}</div>}
        </>
    );
}

export default function ProductsIndex({ products, order, may }: Props) {
    useBreadcrumbs([{ label: t('Plans') }]);
    const [deleting, setDeleting] = useState<Product | null>(null);
    const [busy, setBusy] = useState(false);
    const [moved, setMoved] = useState('');
    const move = (product: Product, to: number) => {
        const from = order.indexOf(product.id);
        if (busy || from < 0) return;
        const ids = [...order];
        ids.splice(to, 0, ...ids.splice(from, 1));
        router.put(adminUrl('saas/products/order'), { ids }, {
            preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false),
            onSuccess: () => setMoved(t(':name is now number :place of :count.', { name: product.name, place: to + 1, count: order.length })),
        });
    };
    const add = <Button asChild><Link href={adminUrl('saas/products/create')}><Plus />{t('New plan')}</Link></Button>;

    return (
        <div className="saas:flex saas:flex-col saas:gap-6">
            <Head title={t('Plans')} />
            <PageHeader title={t('Plans')} primary={may.create && add} />
            <Card className="saas:gap-0 saas:overflow-hidden saas:py-0">
                <List list={products} empty={t('No plans yet.')} columns={[
                    {
                        label: t('Plan'), cell: (row) => (
                            <>
                                {may.update ? <Link href={adminUrl(`saas/products/${row.id}/edit`)} className="saas:font-medium saas:underline-offset-4 saas:hover:underline">{row.name}</Link> : <span className="saas:font-medium">{row.name}</span>}
                                {!row.active && <Badge variant="secondary" className="saas:ml-2">{t('No longer sold')}</Badge>}
                                {row.description && <div className="saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground">{row.description}</div>}
                            </>
                        ),
                    },
                    { label: t('Price'), number: true, cell: (row) => <Prices {...row} /> },
                    { label: t('Includes'), cell: (row) => <div className="saas:whitespace-normal saas:lg:min-w-44">{included(row.includes)}</div> },
                    { label: t('Customers'), number: true, cell: (row) => count(row.customers) },
                    ...(may.update || may.delete ? [{
                        label: t('Actions'), action: true, cell: (row: Product) => {
                            const at = order.indexOf(row.id);
                            const items = [
                                ...(may.update ? [{ label: t('Edit'), href: adminUrl(`saas/products/${row.id}/edit`) }] : []),
                                ...(may.update && order.length > 1 ? [
                                    { label: t('Move up'), disabled: at === 0, onSelect: () => move(row, at - 1) },
                                    { label: t('Move down'), disabled: at === order.length - 1, onSelect: () => move(row, at + 1) },
                                ] : []),
                                ...(may.delete && !row.used ? [{ label: t('Delete'), destructive: true, onSelect: () => setDeleting(row) }] : []),
                            ];
                            return items.length > 0 && <RowMenu of={row.name} items={items} />;
                        },
                    }] : []),
                ]} />
            </Card>
            <p aria-live="polite" className="saas:sr-only">{moved}</p>
            {deleting && (
                <Confirm question={t('Delete :name?', { name: deleting.name })} action={t('Delete')} destructive onClose={() => setDeleting(null)}
                    send={(options) => router.delete(adminUrl(`saas/products/${deleting.id}`), options)}>
                    {t('Nobody ever had or chose this plan. It can\'t be brought back.')}
                </Confirm>
            )}
        </div>
    );
}
