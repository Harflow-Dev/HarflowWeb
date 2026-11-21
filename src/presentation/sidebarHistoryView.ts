import type { RecentWorkListing } from '../model'
import {
  HISTORY_NOTE_EMPTY,
  HISTORY_NOTE_LOADING_OLDER,
  HISTORY_NOTE_OLDER_ERROR,
  HISTORY_NOTE_RECONNECTING,
  HISTORY_NOTE_RETAINED,
  HISTORY_RETRY_OLDER_LABEL,
} from './sidebarHistoryCopy'

/** Drawn chrome for the Recent work note / Retry (rows come from the listing). */
export type RecentWorkHistoryChrome = {
  readonly note: string | null
  readonly showRetry: boolean
  readonly retryLabel: string
  /**
   * When true and Running is empty, show "No running work" and count 0.
   * Set only for sidebar/history-* specimens.
   */
  readonly showRunningEmpty: boolean
}

export type RecentWorkChromeOptions = {
  readonly historySpecimen: boolean
  readonly runningEmpty: boolean
}

export function recentWorkHistoryChrome(
  listing: RecentWorkListing,
  options: RecentWorkChromeOptions,
): RecentWorkHistoryChrome {
  const showRunningEmpty =
    options.historySpecimen && options.runningEmpty
  switch (listing.kind) {
    case 'empty':
      return chrome(HISTORY_NOTE_EMPTY, false, showRunningEmpty)
    case 'ready':
      return chrome(null, false, showRunningEmpty)
    case 'loading_older':
      return chrome(HISTORY_NOTE_LOADING_OLDER, false, showRunningEmpty)
    case 'older_error':
      return chrome(HISTORY_NOTE_OLDER_ERROR, true, showRunningEmpty)
    case 'reconnecting':
      return chrome(HISTORY_NOTE_RECONNECTING, false, showRunningEmpty)
    case 'retained':
      return chrome(HISTORY_NOTE_RETAINED, false, showRunningEmpty)
  }
}

function chrome(
  note: string | null,
  showRetry: boolean,
  showRunningEmpty: boolean,
): RecentWorkHistoryChrome {
  return {
    note,
    showRetry,
    retryLabel: HISTORY_RETRY_OLDER_LABEL,
    showRunningEmpty,
  }
}

/** Whether Retry older work can start from this listing. */
export function canRetryOlderRecentWork(listing: RecentWorkListing): boolean {
  return listing.kind === 'older_error'
}

/**
 * Begin Retry: older_error → loading_older.
 * Null when Retry cannot start (wrong kind or already loading).
 */
export function startedOlderRetryListing(
  listing: RecentWorkListing,
): RecentWorkListing | null {
  if (listing.kind !== 'older_error') return null
  return {
    kind: 'loading_older',
    rows: listing.rows,
    olderCursor: listing.olderCursor,
  }
}

/** Apply an older-page answer onto a loading_older listing with the same cursor. */
export function applyOlderRecentWorkLoad(
  listing: RecentWorkListing,
  load: import('../model').RecentWorkOlderLoad,
): RecentWorkListing {
  if (listing.kind !== 'loading_older') return listing
  if (load.kind !== 'ready') {
    return {
      kind: 'older_error',
      rows: listing.rows,
      olderCursor: listing.olderCursor,
    }
  }
  return {
    kind: 'ready',
    rows: [...listing.rows, ...load.rows],
    nextCursor: load.nextCursor,
    hasMore: load.hasMore,
  }
}
