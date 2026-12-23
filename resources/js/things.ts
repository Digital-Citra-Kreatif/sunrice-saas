/** An entity type in somebody's workspaces (PHP: Customer\Things). The addresses are null when there is no page for it, or not for them. */
export interface Thing { key: string; label: string; total: number; inUse: number; list: string | null; create: string | null }
