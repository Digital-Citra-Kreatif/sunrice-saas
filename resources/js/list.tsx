import { ListFooter, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@imajiner/admin-sdk/ui';
import type { ReactNode } from 'react';

/** One page of a list (PHP: Http\Listing). */
export interface Listing<T> {
    rows: T[];
    from: number | null;
    to: number | null;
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
            <Table className="sunrice-resource-table" role="table">
                <TableHeader className="saas:bg-muted/60" role="rowgroup">
                    <TableRow role="row">
                        {columns.map((column) => (
                            <TableHead key={column.label} role="columnheader" className={column.number ? 'saas:text-right' : undefined}>
                                {column.action ? <span className="saas:sr-only">{column.label}</span> : column.label}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody role="rowgroup">
                    {list.rows.map((row) => (
                        <TableRow key={row.id} role="row">
                            {columns.map((column, index) => (
                                <TableCell key={column.label} role="cell" data-col={column.action ? 'actions' : index === 0 ? 'title' : 'field'}
                                    data-label={column.label} className={column.action ? 'saas:w-px saas:text-right' : column.number ? 'saas:text-right' : undefined}>
                                    <div className={index === 0 || column.name ? 'saas:min-w-0 saas:whitespace-normal saas:[overflow-wrap:anywhere] saas:lg:w-max saas:lg:max-w-48' : undefined}>
                                        {column.cell(row)}
                                    </div>
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                    {list.rows.length === 0 && (
                        <TableRow role="row">
                            <TableCell role="cell" data-col="empty" colSpan={columns.length} className="saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground">{empty}</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            {list.total > 0 && <ListFooter from={list.from} to={list.to} total={list.total} page={list.page} pages={list.pages} prevUrl={list.previous} nextUrl={list.next} />}
        </>
    );
}
