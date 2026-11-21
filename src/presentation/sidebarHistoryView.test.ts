import { describe, expect, it } from 'vitest'
import type { RecentWorkListing, SidebarEntry } from '../model'
import {
  HISTORY_NOTE_EMPTY,
  HISTORY_NOTE_LOADING_OLDER,
  HISTORY_NOTE_OLDER_ERROR,
  HISTORY_NOTE_RECONNECTING,
  HISTORY_NOTE_RETAINED,
  HISTORY_RETRY_OLDER_LABEL,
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

const SPECIMEN = { historySpecimen: true, runningEmpty: true }
const ORDINARY = { historySpecimen: false, runningEmpty: true }

describe('recentWorkHistoryChrome', () => {
  it('maps empty note and Running empty only for history specimens', () => {
    const chrome = recentWorkHistoryChrome({ kind: 'empty' }, SPECIMEN)
    expect(chrome.note).toBe(HISTORY_NOTE_EMPTY)
    expect(chrome.showRetry).toBe(false)
    expect(chrome.showRunningEmpty).toBe(true)
    expect(
      recentWorkHistoryChrome({ kind: 'empty' }, ORDINARY).showRunningEmpty,
    ).toBe(false)
  })

  it('maps ready with no note and no rows on chrome', () => {
    const chrome = recentWorkHistoryChrome(
      { kind: 'ready', rows: [ROW], nextCursor: null, hasMore: false },
      ORDINARY,
    )
    expect(chrome.note).toBeNull()
    expect(chrome.showRetry).toBe(false)
    expect('rows' in chrome).toBe(false)
  })

  it('maps loading_older to the loading note without Retry', () => {
    const listing: RecentWorkListing = {
      kind: 'loading_older',
      rows: [ROW],
      olderCursor: 'c1',
    }
    const chrome = recentWorkHistoryChrome(listing, ORDINARY)
    expect(chrome.note).toBe(HISTORY_NOTE_LOADING_OLDER)
    expect(chrome.showRetry).toBe(false)
  })

  it('maps older_error with Retry and no disabled flag', () => {
    const chrome = recentWorkHistoryChrome(
      { kind: 'older_error', rows: [ROW], olderCursor: 'c1' },
      ORDINARY,
    )
    expect(chrome.note).toBe(HISTORY_NOTE_OLDER_ERROR)
    expect(chrome.showRetry).toBe(true)
    expect(chrome.retryLabel).toBe(HISTORY_RETRY_OLDER_LABEL)
  })

  it('maps reconnecting and retained notes without Retry', () => {
    expect(
      recentWorkHistoryChrome({ kind: 'reconnecting', rows: [ROW] }, ORDINARY)
        .note,
    ).toBe(HISTORY_NOTE_RECONNECTING)
    expect(
      recentWorkHistoryChrome({ kind: 'retained', rows: [ROW] }, ORDINARY).note,
    ).toBe(HISTORY_NOTE_RETAINED)
  })
})

describe('older recent-work retry transitions', () => {
  it('starts only from older_error into loading_older', () => {
    expect(canRetryOlderRecentWork({ kind: 'empty' })).toBe(false)
    expect(
      canRetryOlderRecentWork({
        kind: 'loading_older',
        rows: [ROW],
        olderCursor: 'c1',
      }),
    ).toBe(false)
    expect(
      startedOlderRetryListing({
        kind: 'older_error',
        rows: [ROW],
        olderCursor: 'c1',
      }),
    ).toEqual({
      kind: 'loading_older',
      rows: [ROW],
      olderCursor: 'c1',
    })
  })

  it('appends with nextCursor/hasMore on success and returns older_error on failure', () => {
    const loading: RecentWorkListing = {
      kind: 'loading_older',
      rows: [ROW],
      olderCursor: 'c1',
    }
    expect(
      applyOlderRecentWorkLoad(loading, {
        kind: 'ready',
        rows: [EXTRA],
        nextCursor: 'c2',
        hasMore: true,
      }),
    ).toEqual({
      kind: 'ready',
      rows: [ROW, EXTRA],
      nextCursor: 'c2',
      hasMore: true,
    })
    expect(
      applyOlderRecentWorkLoad(loading, {
        kind: 'unavailable',
        message: 'down',
      }),
    ).toEqual({
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
    })
  })

  it('ignores answers unless the listing is loading_older', () => {
    const errored: RecentWorkListing = {
      kind: 'older_error',
      rows: [ROW],
      olderCursor: 'c1',
    }
    expect(
      applyOlderRecentWorkLoad(errored, {
        kind: 'ready',
        rows: [EXTRA],
        nextCursor: null,
        hasMore: false,
      }),
    ).toBe(errored)
  })
})
