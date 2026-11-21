import { describe, expect, it } from 'vitest'
import type { SidebarEntry } from '../model'
import {
  emptyRecentWorkSession,
  mergeRecentListing,
  sessionApplyOlderLoad,
  sessionStartOlderRetry,
} from './sidebarHistorySession'
import { HISTORY_NOTE_OLDER_ERROR } from './sidebarHistoryCopy'

const A: SidebarEntry = {
  id: 'a',
  title: 'A',
  meta: '1m',
  glyph: 'done',
  mappedTaskId: null,
  mappedParallelGroupId: null,
}
const B: SidebarEntry = {
  id: 'b',
  title: 'B',
  meta: '2m',
  glyph: 'failed',
  mappedTaskId: null,
  mappedParallelGroupId: null,
}
const C: SidebarEntry = {
  id: 'c',
  title: 'C',
  meta: '3m',
  glyph: 'done',
  mappedTaskId: null,
  mappedParallelGroupId: null,
}
const TOP: SidebarEntry = {
  id: 'top',
  title: 'New finished',
  meta: 'now',
  glyph: 'done',
  mappedTaskId: null,
  mappedParallelGroupId: null,
}

describe('mergeRecentListing', () => {
  it('keeps first-page chrome when the session is idle without older rows', () => {
    const first = {
      kind: 'older_error' as const,
      rows: [A, B],
      olderCursor: 'c1',
    }
    expect(mergeRecentListing(first, emptyRecentWorkSession())).toEqual(first)
  })

  it('deduplicates older rows behind the first page', () => {
    const first = {
      kind: 'ready' as const,
      rows: [A, B],
      nextCursor: null,
      hasMore: false,
    }
    const session = {
      ...emptyRecentWorkSession(),
      olderRows: [B, C],
      nextCursor: 'c2',
      hasMore: true,
    }
    expect(mergeRecentListing(first, session)).toEqual({
      kind: 'ready',
      rows: [A, B, C],
      nextCursor: 'c2',
      hasMore: true,
    })
  })

  it('keeps appended older rows when a new top row arrives on the first page', () => {
    const session = {
      ...emptyRecentWorkSession(),
      olderRows: [C],
      nextCursor: null,
      hasMore: false,
    }
    expect(
      mergeRecentListing(
        {
          kind: 'ready',
          rows: [TOP, A, B],
          nextCursor: null,
          hasMore: false,
        },
        session,
      ),
    ).toEqual({
      kind: 'ready',
      rows: [TOP, A, B, C],
      nextCursor: null,
      hasMore: false,
    })
  })

  it('applies loading_older and older_error phases over merged rows', () => {
    const first = {
      kind: 'older_error' as const,
      rows: [A],
      olderCursor: 'c1',
    }
    const loading = {
      ...emptyRecentWorkSession(),
      olderRows: [C],
      phase: { kind: 'loading_older' as const, olderCursor: 'c1' },
    }
    expect(mergeRecentListing(first, loading)).toEqual({
      kind: 'loading_older',
      rows: [A, C],
      olderCursor: 'c1',
    })
  })

  it('keeps reconnecting with older rows and ignores Retry / loading phase', () => {
    const session = {
      ...emptyRecentWorkSession(),
      olderRows: [C],
      phase: { kind: 'older_error' as const, olderCursor: 'c1' },
    }
    expect(
      mergeRecentListing({ kind: 'reconnecting', rows: [A, B] }, session),
    ).toEqual({
      kind: 'reconnecting',
      rows: [A, B, C],
    })
  })

  it('does not append older rows onto retained or empty pages', () => {
    const session = {
      ...emptyRecentWorkSession(),
      olderRows: [C],
    }
    expect(
      mergeRecentListing({ kind: 'retained', rows: [A] }, session),
    ).toEqual({ kind: 'retained', rows: [A] })
    expect(mergeRecentListing({ kind: 'empty' }, session)).toEqual({
      kind: 'empty',
    })
  })
})

describe('session older retry', () => {
  it('starts Retry only from older_error and ignores a second start', () => {
    const listing = {
      kind: 'older_error' as const,
      rows: [A],
      olderCursor: 'c1',
    }
    const session = emptyRecentWorkSession()
    const started = sessionStartOlderRetry(session, listing)
    expect(started?.phase).toEqual({
      kind: 'loading_older',
      olderCursor: 'c1',
    })
    expect(sessionStartOlderRetry(started!, listing)).toBeNull()
  })

  it('applies success and failure only while loading_older for that cursor', () => {
    const session = {
      ...emptyRecentWorkSession(),
      phase: { kind: 'loading_older' as const, olderCursor: 'c1' },
    }
    expect(
      sessionApplyOlderLoad(session, 'other', {
        kind: 'ready',
        rows: [C],
        nextCursor: null,
        hasMore: false,
      }),
    ).toBeNull()
    const failed = sessionApplyOlderLoad(session, 'c1', {
      kind: 'unavailable',
      message: 'down',
    })
    expect(failed?.session.phase).toEqual({
      kind: 'older_error',
      olderCursor: 'c1',
    })
    expect(failed?.focus).toBe('retry')
    expect(failed?.announce).toBe(HISTORY_NOTE_OLDER_ERROR)
    const ok = sessionApplyOlderLoad(session, 'c1', {
      kind: 'ready',
      rows: [C],
      nextCursor: 'c2',
      hasMore: true,
    })
    expect(ok?.session).toMatchObject({
      olderRows: [C],
      nextCursor: 'c2',
      hasMore: true,
      phase: { kind: 'idle' },
    })
    expect(ok?.focus).toEqual({ rowId: 'c' })
  })

  it('focuses the Recent section when a successful older page has no rows', () => {
    const session = {
      ...emptyRecentWorkSession(),
      phase: { kind: 'loading_older' as const, olderCursor: 'c1' },
    }
    const ok = sessionApplyOlderLoad(session, 'c1', {
      kind: 'ready',
      rows: [],
      nextCursor: null,
      hasMore: false,
    })
    expect(ok?.focus).toBe('section')
  })
})
