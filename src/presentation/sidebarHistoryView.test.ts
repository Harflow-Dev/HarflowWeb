import { describe, expect, it } from 'vitest'
import type { RecentWorkListing, SidebarEntry } from '../model'
import {
  HISTORY_NOTE_EMPTY,
  HISTORY_NOTE_LOADING_OLDER,
  HISTORY_NOTE_OLDER_ERROR,
  HISTORY_NOTE_RECONNECTING,
  HISTORY_NOTE_RETAINED,
  HISTORY_RETRY_OLDER_LABEL,
  HISTORY_RUNNING_EMPTY,
} from './sidebarHistoryCopy'
import {
  applyOlderRecentWorkLoad,
  canRetryOlderRecentWork,
  recentWorkHistoryChrome,
  startedOlderRetryListing,
} from './sidebarHistoryView'

const ROW: SidebarEntry = {
  id: 'rec-1',
  title: 'Add retry budget to delivery queue',
  meta: '12m',
  glyph: 'done',
  mappedTaskId: null,
  mappedParallelGroupId: null,
}

const EXTRA: SidebarEntry = {
  id: 'rec-extra',
  title: 'Older retained row',
  meta: '4d',
  glyph: 'done',
  mappedTaskId: null,
  mappedParallelGroupId: null,
}

describe('recentWorkHistoryChrome', () => {
  it('maps empty to the empty note and running empty label', () => {
    const chrome = recentWorkHistoryChrome({ kind: 'empty' })
    expect(chrome.note).toBe(HISTORY_NOTE_EMPTY)
    expect(chrome.rows).toEqual([])
    expect(chrome.showRetry).toBe(false)
    expect(chrome.runningEmptyLabel).toBe(HISTORY_RUNNING_EMPTY)
    expect(chrome.showRunningCountZero).toBe(true)
  })

  it('maps ready with no note', () => {
    const chrome = recentWorkHistoryChrome({ kind: 'ready', rows: [ROW] })
    expect(chrome.note).toBeNull()
    expect(chrome.rows).toEqual([ROW])
    expect(chrome.showRetry).toBe(false)
  })

  it('maps loading_older to the loading note and keeps rows', () => {
    const listing: RecentWorkListing = {
      kind: 'loading_older',
      rows: [ROW],
      olderCursor: 'c1',
    }
    const chrome = recentWorkHistoryChrome(listing)
    expect(chrome.note).toBe(HISTORY_NOTE_LOADING_OLDER)
    expect(chrome.rows).toEqual([ROW])
    expect(chrome.showRetry).toBe(false)
  })

  it('maps older_error with Retry enabled unless retrying', () => {
    const idle = recentWorkHistoryChrome({
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
      retrying: false,
    })
    expect(idle.note).toBe(HISTORY_NOTE_OLDER_ERROR)
    expect(idle.showRetry).toBe(true)
    expect(idle.retryDisabled).toBe(false)
    expect(idle.retryLabel).toBe(HISTORY_RETRY_OLDER_LABEL)

    const busy = recentWorkHistoryChrome({
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
      retrying: true,
    })
    expect(busy.showRetry).toBe(true)
    expect(busy.retryDisabled).toBe(true)
  })

  it('maps reconnecting and retained notes without Retry', () => {
    expect(
      recentWorkHistoryChrome({ kind: 'reconnecting', rows: [ROW] }).note,
    ).toBe(HISTORY_NOTE_RECONNECTING)
    expect(
      recentWorkHistoryChrome({ kind: 'retained', rows: [ROW] }).note,
    ).toBe(HISTORY_NOTE_RETAINED)
    expect(
      recentWorkHistoryChrome({ kind: 'reconnecting', rows: [ROW] }).showRetry,
    ).toBe(false)
  })
})

describe('older recent-work retry transitions', () => {
  it('starts only from a non-retrying older_error', () => {
    expect(canRetryOlderRecentWork({ kind: 'empty' })).toBe(false)
    expect(
      canRetryOlderRecentWork({
        kind: 'older_error',
        rows: [ROW],
        olderCursor: 'c1',
        retrying: true,
      }),
    ).toBe(false)
    const started = startedOlderRetryListing({
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
      retrying: false,
    })
    expect(started).toEqual({
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
      retrying: true,
    })
  })

  it('appends rows on success and keeps the error note on failure', () => {
    const retrying: RecentWorkListing = {
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
      retrying: true,
    }
    expect(
      applyOlderRecentWorkLoad(retrying, {
        kind: 'ready',
        rows: [EXTRA],
        olderCursor: null,
        hasOlder: false,
      }),
    ).toEqual({ kind: 'ready', rows: [ROW, EXTRA] })
    expect(
      applyOlderRecentWorkLoad(retrying, {
        kind: 'unavailable',
        message: 'down',
      }),
    ).toEqual({
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
      retrying: false,
    })
  })

  it('does not auto-start a retry from apply or canRetry alone', () => {
    const errored: RecentWorkListing = {
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
      retrying: false,
    }
    expect(applyOlderRecentWorkLoad(errored, {
      kind: 'ready',
      rows: [EXTRA],
      olderCursor: null,
      hasOlder: false,
    })).toBe(errored)
    expect(canRetryOlderRecentWork(errored)).toBe(true)
  })
})
