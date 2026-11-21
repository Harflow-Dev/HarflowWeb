import type { RecentWorkListing, SidebarEntry } from '../model'
import { recentWorkRows } from '../model'
import {
  HISTORY_NOTE_EMPTY,
  HISTORY_NOTE_LOADING_OLDER,
  HISTORY_NOTE_OLDER_ERROR,
  HISTORY_NOTE_RECONNECTING,
  HISTORY_NOTE_RETAINED,
  HISTORY_RETRY_OLDER_LABEL,
  HISTORY_RUNNING_EMPTY,
} from './sidebarHistoryCopy'

/** Drawn chrome for the Recent work listing under the row list. */
export type RecentWorkHistoryChrome = {
  readonly note: string | null
  readonly showRetry: boolean
  readonly retryDisabled: boolean
  readonly retryLabel: string
  readonly rows: readonly SidebarEntry[]
  /** Running empty label when the listing is the empty history specimen. */
  readonly runningEmptyLabel: string | null
  /** Show Running count even when zero (history-empty). */
  readonly showRunningCountZero: boolean
}

export function recentWorkHistoryChrome(
  listing: RecentWorkListing,
): RecentWorkHistoryChrome {
  const rows = recentWorkRows(listing)
  switch (listing.kind) {
    case 'empty':
      return emptyChrome()
    case 'ready':
      return noteChrome(null, rows)
    case 'loading_older':
      return noteChrome(HISTORY_NOTE_LOADING_OLDER, rows)
    case 'older_error':
      return olderErrorChrome(rows, listing.retrying)
    case 'reconnecting':
      return noteChrome(HISTORY_NOTE_RECONNECTING, rows)
    case 'retained':
      return noteChrome(HISTORY_NOTE_RETAINED, rows)
  }
}

function emptyChrome(): RecentWorkHistoryChrome {
  return {
    note: HISTORY_NOTE_EMPTY,
    showRetry: false,
    retryDisabled: true,
    retryLabel: HISTORY_RETRY_OLDER_LABEL,
    rows: [],
    runningEmptyLabel: HISTORY_RUNNING_EMPTY,
    showRunningCountZero: true,
  }
}

function noteChrome(
  note: string | null,
  rows: readonly SidebarEntry[],
): RecentWorkHistoryChrome {
  return {
    note,
    showRetry: false,
    retryDisabled: true,
    retryLabel: HISTORY_RETRY_OLDER_LABEL,
    rows,
    runningEmptyLabel: null,
    showRunningCountZero: false,
  }
}

function olderErrorChrome(
  rows: readonly SidebarEntry[],
  retrying: boolean,
): RecentWorkHistoryChrome {
  return {
    note: HISTORY_NOTE_OLDER_ERROR,
    showRetry: true,
    retryDisabled: retrying,
    retryLabel: HISTORY_RETRY_OLDER_LABEL,
    rows,
    runningEmptyLabel: null,
    showRunningCountZero: false,
  }
}

/** Whether Retry older work can start from this listing. */
export function canRetryOlderRecentWork(listing: RecentWorkListing): boolean {
  return listing.kind === 'older_error' && !listing.retrying
}

/**
 * Marks an explicit older-page retry as in flight.
 * Null when retry cannot start (wrong kind or already in flight).
 */
export function startedOlderRetryListing(
  listing: RecentWorkListing,
): RecentWorkListing | null {
  if (listing.kind !== 'older_error' || listing.retrying) return null
  return { ...listing, retrying: true }
}

/** Apply an older-page answer onto a retrying older_error listing. */
export function applyOlderRecentWorkLoad(
  listing: RecentWorkListing,
  load: import('../model').RecentWorkOlderLoad,
): RecentWorkListing {
  if (listing.kind !== 'older_error' || !listing.retrying) return listing
  if (load.kind !== 'ready') {
    return { ...listing, retrying: false }
  }
  return {
    kind: 'ready',
    rows: [...listing.rows, ...load.rows],
  }
}
