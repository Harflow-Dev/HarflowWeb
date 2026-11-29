/**
 * Sidebar Recent work history fixtures (Design 70d94ef sidebar/history-*).
 */
import type { RecentWorkOlderLoad, SidebarData, SidebarEntry } from '../../model'
import { POPULATED_RUNNING } from './sidebarFixtures'
import {
  HISTORY_LOADED_RECENT,
  HISTORY_OLDER_CURSOR,
  HISTORY_RETAINED_RECENT,
} from './sidebarFixtures'

export {
  HISTORY_LOADED_RECENT,
  HISTORY_OLDER_CURSOR,
  HISTORY_RETAINED_RECENT,
}

/** Older page appended on a successful Retry older work. */
export const HISTORY_OLDER_PAGE_ROWS: readonly SidebarEntry[] = [
  {
    id: 'rec-older-1',
    title: 'Review: Electron preload bridge',
    meta: '2h',
    glyph: 'done',
    mappedTaskId: null,
    mappedParallelGroupId: null,
  },
]

function historySidebar(
  recentListing: SidebarData['recentListing'],
  running: SidebarData['running'] = POPULATED_RUNNING,
): SidebarData {
  return {
    needsYouCount: 2,
    coverageIncomplete: false,
    coverageNote: null,
    refreshFailure: null,
    historySpecimen: true,
    running,
    recentListing,
  }
}

/** Approved sidebar/history-empty: no running, no recent, empty notes. */
export function historyEmptySidebar(): SidebarData {
  return historySidebar({ kind: 'empty' }, [])
}

/** Approved sidebar/history-older: loaded rows + Loading older work… */
export function historyOlderSidebar(): SidebarData {
  return historySidebar({
    kind: 'loading_older',
    rows: HISTORY_LOADED_RECENT,
    olderCursor: HISTORY_OLDER_CURSOR,
  })
}

/** Loaded rows + older-page failure; Retry re-reads HISTORY_OLDER_CURSOR. */
export function historyErrorSidebar(): SidebarData {
  return historySidebar({
    kind: 'older_error',
    rows: HISTORY_LOADED_RECENT,
    olderCursor: HISTORY_OLDER_CURSOR,
  })
}

/** Watch/invalidation channel lost; loaded rows kept, may be incomplete. */
export function historyReconnectingSidebar(): SidebarData {
  return historySidebar({
    kind: 'reconnecting',
    rows: HISTORY_LOADED_RECENT,
  })
}

/** Retained page is events-reader only; selection may be off-page. */
export function historyRetainedSidebar(): SidebarData {
  return historySidebar({
    kind: 'retained',
    rows: HISTORY_RETAINED_RECENT,
  })
}

/** Mock older-page answer for an explicit Retry older work. */
export function recentWorkOlderLoadFor(cursor: string): RecentWorkOlderLoad {
  if (cursor !== HISTORY_OLDER_CURSOR) {
    return { kind: 'unavailable', message: 'Unknown recent-work cursor.' }
  }
  return {
    kind: 'ready',
    rows: HISTORY_OLDER_PAGE_ROWS,
    nextCursor: null,
    hasMore: false,
  }
}
