import { t } from '@imajiner/admin-sdk';
import { Button, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@imajiner/admin-sdk/ui';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { count } from './state';

/** One page of a list (PHP: Http\Listing). */
export interface Listing<T> {
    rows: T[];
    total: number;
    page: number;
    pages: number;
    previous: string | null;
    next: string | null;
}

export interface Column<T> {
    label: string;
    cell: (row: T) => ReactNode;
    /** Beside the first column on a phone, instead of a line of its own. */
    action?: boolean;
    /** Set to the right, so that amounts line up. */
    number?: boolean;
    /** Names that people make up, as the first column has: a long one goes on in the next line, and pushes no column out of sight. */
    name?: boolean;
}

/** The panel's list: a table, and below 1024px compact rows with a "Label  value" line for each column. */
export function List<T extends { id: number | string }>({ list, columns, empty }: { list: Listing<T>; columns: Column<T>[]; empty: ReactNode }) {
    return (
        <>
            <Table>
                <TableHeader className="saas:bg-muted/60 saas:max-lg:hidden">
                    <TableRow>
                        {columns.map((column) => <TableHead key={column.label} className={`saas:first:pl-6 saas:last:pr-6 ${column.number ? 'saas:text-right' : ''}`}>{column.action ? <span className="saas:sr-only">{column.label}</span> : column.label}</TableHead>)}
                    </TableRow>
                </TableHeader>
                <TableBody className="saas:max-lg:block">
                    {list.rows.map((row) => (
                        <TableRow key={row.id} className="saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3">
                            {columns.map((column, index) => {
                                const line = index > 0 && !column.action;
                                return (
                                    <TableCell key={column.label} className={line
                                        ? `${column.number ? 'saas:text-right saas:tabular-nums' : ''} saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal`
                                        : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${column.action ? 'saas:text-right' : 'saas:max-lg:col-start-1'}`}>
                                        {line && <span className="saas:shrink-0 saas:text-muted-foreground saas:lg:hidden">{column.label}</span>}
                                        <div className={`saas:min-w-0 saas:[overflow-wrap:anywhere] ${(index === 0 || column.name) && !column.action ? 'saas:lg:w-max saas:lg:max-w-48 saas:lg:whitespace-normal' : ''}`}>{column.cell(row)}</div>
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    ))}
                    {list.rows.length === 0 && (
                        <TableRow className="saas:max-lg:block">
                            <TableCell colSpan={columns.length} className="saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8">{empty}</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            {list.pages > 1 && (
                <div className="saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground">
                    <span>{t(':count in total', { count: count(list.total) })}</span>
                    <div className="saas:flex saas:items-center saas:gap-2">
                        <span>{t('Page :page of :pages', { page: list.page, pages: list.pages })}</span>
                        <Turn href={list.previous} label={t('Previous page')}><ChevronLeft /></Turn>
                        <Turn href={list.next} label={t('Next page')}><ChevronRight /></Turn>
                    </div>
                </div>
            )}
        </>
    );
}

function Turn({ href, label, children }: { href: string | null; label: string; children: ReactNode }) {
    return href === null
        ? <Button variant="outline" size="icon" className="saas:size-8" disabled aria-label={label}>{children}</Button>
        : <Button variant="outline" size="icon" className="saas:size-8" asChild><Link href={href} preserveScroll aria-label={label}>{children}</Link></Button>;
}
