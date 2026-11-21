import type { SidebarEntry } from './types'

/**
 * Recent work listing state for the sidebar history page.
 * Rows are whatever is already loaded; selection may sit outside a retained page.
 * Model fields use listing kinds; note copy lives in presentation.
 */
export type RecentWorkListing =
  | { readonly kind: 'empty' }
  | {
      readonly kind: 'ready'
      readonly rows: readonly SidebarEntry[]
      /** Contract `next_cursor`; null when no further older page. */
      readonly nextCursor: string | null
      /** Contract `has_more`. */
      readonly hasMore: boolean
    }
  | {
      readonly kind: 'loading_older'
      readonly rows: readonly SidebarEntry[]
      readonly olderCursor: string
    }
  | {
      readonly kind: 'older_error'
      readonly rows: readonly SidebarEntry[]
      readonly olderCursor: string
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
      readonly nextCursor: string | null
      readonly hasMore: boolean
    }
  | { readonly kind: 'unavailable'; readonly message: string }

/** Ready listing from a row array (may be empty without the empty-history note). */
export function readyRecentListing(
  rows: readonly SidebarEntry[],
): RecentWorkListing {
  return { kind: 'ready', rows, nextCursor: null, hasMore: false }
}

/** Stable identity of a first-page listing (row ids in order). */
export function recentListingKey(listing: RecentWorkListing): string {
  return recentWorkRows(listing)
    .map((row) => row.id)
    .join('\0')
}

/** First-page rows, then older rows not already present (by id). */
export function mergeRecentRows(
  firstPage: readonly SidebarEntry[],
  olderRows: readonly SidebarEntry[],
): readonly SidebarEntry[] {
  const seen = new Set(firstPage.map((row) => row.id))
  const extra = olderRows.filter((row) => !seen.has(row.id))
  return extra.length === 0 ? firstPage : [...firstPage, ...extra]
}
