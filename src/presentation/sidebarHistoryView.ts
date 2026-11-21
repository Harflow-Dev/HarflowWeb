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
