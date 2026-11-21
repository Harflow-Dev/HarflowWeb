import type {
  RecentWorkListing,
  RecentWorkOlderLoad,
  SidebarEntry,
} from '../model'
import {
  mergeRecentRows,
  recentListingKey,
  recentWorkRows,
} from '../model'

/**
 * Session overlay for older Recent work pages and in-flight Retry chrome.
 * Keyed by the first-page listing identity so context re-emits keep appends.
 */
export type RecentWorkSessionState = {
  readonly listingKey: string
  readonly olderRows: readonly SidebarEntry[]
  readonly nextCursor: string | null
  readonly hasMore: boolean
  readonly phase:
    | { readonly kind: 'idle' }
    | { readonly kind: 'loading_older'; readonly olderCursor: string }
    | { readonly kind: 'older_error'; readonly olderCursor: string }
}

export type RecentWorkUiCue = {
  readonly focus: 'note' | 'retry' | { readonly rowId: string }
  readonly announce: string | null
  readonly nonce: number
}

export function emptyRecentWorkSession(
  listingKey: string,
): RecentWorkSessionState {
  return {
    listingKey,
    olderRows: [],
    nextCursor: null,
    hasMore: false,
    phase: { kind: 'idle' },
  }
}

/** Merge first-page listing with session older rows and Retry phase. */
export function mergeRecentListing(
  firstPage: RecentWorkListing,
  session: RecentWorkSessionState | null,
): RecentWorkListing {
  const key = recentListingKey(firstPage)
  if (session === null || session.listingKey !== key) return firstPage
  const rows = mergeRecentRows(recentWorkRows(firstPage), session.olderRows)
  if (session.phase.kind === 'loading_older') {
    return {
      kind: 'loading_older',
      rows,
      olderCursor: session.phase.olderCursor,
    }
  }
  if (session.phase.kind === 'older_error') {
    return {
      kind: 'older_error',
      rows,
      olderCursor: session.phase.olderCursor,
    }
  }
  if (session.olderRows.length === 0) return firstPage
  return {
    kind: 'ready',
    rows,
    nextCursor: session.nextCursor,
    hasMore: session.hasMore,
  }
}

/** Begin Retry: older_error → loading_older. Null when Retry cannot start. */
export function sessionStartOlderRetry(
  session: RecentWorkSessionState,
  listing: RecentWorkListing,
): RecentWorkSessionState | null {
  if (listing.kind !== 'older_error') return null
  if (session.phase.kind === 'loading_older') return null
  return {
    ...session,
    phase: { kind: 'loading_older', olderCursor: listing.olderCursor },
  }
}

/** Apply an older-page answer while phase is loading_older for that cursor. */
export function sessionApplyOlderLoad(
  session: RecentWorkSessionState,
  cursor: string,
  load: RecentWorkOlderLoad,
): {
  readonly session: RecentWorkSessionState
  readonly focus: RecentWorkUiCue['focus']
  readonly announce: string | null
  readonly appendedRowId: string | null
} | null {
  if (session.phase.kind !== 'loading_older') return null
  if (session.phase.olderCursor !== cursor) return null
  if (load.kind !== 'ready') {
    return {
      session: {
        ...session,
        phase: { kind: 'older_error', olderCursor: cursor },
      },
      focus: 'retry',
      announce: 'Older work could not be loaded. Loaded work is retained.',
      appendedRowId: null,
    }
  }
  const olderRows = mergeRecentRows(session.olderRows, load.rows)
  const appendedRowId = load.rows[0]?.id ?? null
  return {
    session: {
      ...session,
      olderRows,
      nextCursor: load.nextCursor,
      hasMore: load.hasMore,
      phase: { kind: 'idle' },
    },
    focus: appendedRowId !== null ? { rowId: appendedRowId } : 'note',
    announce: null,
    appendedRowId,
  }
}
