import { t } from '@imajiner/admin-sdk';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@imajiner/admin-sdk/ui';
import { Link } from '@inertiajs/react';
import { Ellipsis } from 'lucide-react';
import { Fragment } from 'react';

/** `href` goes to a page, and with `paper` to one beside the panel. */
export interface RowAction { label: string; href?: string; paper?: boolean; disabled?: boolean; destructive?: boolean; onSelect?: () => void }

/** What can be done with one row of a list. What deletes comes last, apart from the rest. */
export function RowMenu({ of, items }: { of: string; items: RowAction[] }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="saas:size-8" aria-label={t('Actions for :name', { name: of })}><Ellipsis /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {items.map(({ label, href, paper, disabled, destructive, onSelect }, index) => (
                    <Fragment key={label}>
                        {destructive && index > 0 && <DropdownMenuSeparator />}
                        {href === undefined
                            ? <DropdownMenuItem variant={destructive ? 'destructive' : 'default'} disabled={disabled} onSelect={onSelect}>{label}</DropdownMenuItem>
                            : <DropdownMenuItem asChild>{paper ? <a href={href} target="_blank" rel="noopener">{label}</a> : <Link href={href}>{label}</Link>}</DropdownMenuItem>}
                    </Fragment>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
