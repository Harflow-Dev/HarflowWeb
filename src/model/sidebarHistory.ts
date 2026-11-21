import type { SidebarEntry } from './types'

/**
 * Recent work listing state for the sidebar history page.
 * Rows are whatever is already loaded; selection may sit outside a retained page.
 * Model fields use listing kinds; note copy lives in presentation.
 */
export type RecentWorkListing =
  | { readonly kind: 'empty' }
  | { readonly kind: 'ready'; readonly rows: readonly SidebarEntry[] }
  | {
      readonly kind: 'loading_older'
      readonly rows: readonly SidebarEntry[]
      readonly olderCursor: string
    }
  | {
      readonly kind: 'older_error'
      readonly rows: readonly SidebarEntry[]
      readonly olderCursor: string
      readonly retrying: boolean
    }
  | {
      readonly kind: 'reconnecting'
      readonly rows: readonly SidebarEntry[]
    }
  | {
      readonly kind: 'retained'
      readonly rows: readonly SidebarEntry[]
    }

/** Visible Recent work rows for the current listing page. */
export function recentWorkRows(
  listing: RecentWorkListing,
): readonly SidebarEntry[] {
  return listing.kind === 'empty' ? [] : listing.rows
}

/** Opaque keyset cursor for an older Recent work page read. */
export type RecentWorkOlderQuery = {
  readonly olderCursor: string
}

/**
 * One older Recent work page answer.
 * Mock-only — keyed like task-list-page; not a live ctl claim.
 */
export type RecentWorkOlderLoad =
  | {
      readonly kind: 'ready'
      readonly rows: readonly SidebarEntry[]
      readonly olderCursor: string | null
      readonly hasOlder: boolean
    }
  | { readonly kind: 'unavailable'; readonly message: string }

/** Ready listing from a row array (may be empty without the empty-history note). */
export function readyRecentListing(
  rows: readonly SidebarEntry[],
): RecentWorkListing {
  return { kind: 'ready', rows }
}
