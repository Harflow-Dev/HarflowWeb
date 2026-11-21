import type {
  RecentWorkListing,
  RecentWorkOlderLoad,
  SidebarEntry,
} from '../model'
import { mergeRecentRows, recentWorkRows } from '../model'
import { HISTORY_NOTE_OLDER_ERROR } from './sidebarHistoryCopy'

/**
 * Session overlay for older Recent work pages and in-flight Retry chrome.
 * One listing per session — not keyed by row content — so a new top row on
 * the first page does not drop appended older rows.
 */
export type RecentWorkSessionState = {
  readonly olderRows: readonly SidebarEntry[]
  readonly nextCursor: string | null
  readonly hasMore: boolean
  readonly phase:
    | { readonly kind: 'idle' }
    | { readonly kind: 'loading_older'; readonly olderCursor: string }
    | { readonly kind: 'older_error'; readonly olderCursor: string }
}

export type RecentWorkUiCue = {
  readonly focus: 'note' | 'retry' | 'section' | { readonly rowId: string }
  readonly announce: string | null
  readonly nonce: number
}

export function emptyRecentWorkSession(): RecentWorkSessionState {
  return {
    olderRows: [],
    nextCursor: null,
    hasMore: false,
    phase: { kind: 'idle' },
  }
}

/**
 * Merge first-page listing with session older rows and Retry phase.
 * ready / older_error / loading_older: overlay phase + append.
 * reconnecting: keep reconnecting note, append older rows, ignore phase.
 * retained / empty: keep that page as drawn; do not append.
 */
export function mergeRecentListing(
  firstPage: RecentWorkListing,
  session: RecentWorkSessionState | null,
): RecentWorkListing {
  if (session === null) return firstPage
  if (firstPage.kind === 'retained' || firstPage.kind === 'empty') {
    return firstPage
  }
  if (firstPage.kind === 'reconnecting') {
    return {
      kind: 'reconnecting',
      rows: mergeRecentRows(firstPage.rows, session.olderRows),
    }
  }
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
      announce: HISTORY_NOTE_OLDER_ERROR,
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
    focus: appendedRowId !== null ? { rowId: appendedRowId } : 'section',
    announce: null,
    appendedRowId,
  }
}
