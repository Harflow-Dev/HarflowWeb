import { describe, expect, it } from 'vitest'
import { createMockEngine } from '../adapters/mock/mockEngine'
import { readyContext } from '../adapters/mock/scenarioBase'
import {
  HISTORY_LOADED_RECENT,
  HISTORY_OLDER_CURSOR,
  HISTORY_OLDER_PAGE_ROWS,
  historyErrorSidebar,
} from '../adapters/mock/sidebarHistoryFixtures'
import {
  createLoadContextUseCase,
  createRetryRecentWorkOlderUseCase,
  createStartTaskUseCase,
  type EnginePort,
} from '../application'
import type {
  RecentWorkOlderLoad,
  RecentWorkOlderQuery,
} from '../model'
import { createNewTaskPresenter } from './presenter'

async function flush(): Promise<void> {
  for (let i = 0; i < 6; i += 1) await Promise.resolve()
}

function harness(answers: readonly ('fail' | 'ok')[]) {
  const mock = createMockEngine('sidebar-history-error')
  const queries: RecentWorkOlderQuery[] = []
  let call = 0
  const port: EnginePort = {
    ...mock.engine,
    observeRecentWorkOlder(query, onUpdate) {
      queries.push(query)
      const answer = answers[call++] ?? 'fail'
      Promise.resolve().then(() => {
        const load: RecentWorkOlderLoad =
          answer === 'fail'
            ? { kind: 'unavailable', message: 'down' }
            : {
                kind: 'ready',
                rows: HISTORY_OLDER_PAGE_ROWS,
                nextCursor: null,
                hasMore: false,
              }
        onUpdate(load)
      })
      return {
        id: mock.engine.observeRecentWorkOlder(query, () => undefined).id,
        cancel() {},
      }
    },
  }
  const presenter = createNewTaskPresenter({
    loadContext: createLoadContextUseCase(port),
    startTask: createStartTaskUseCase(port),
    retryRecentWorkOlder: createRetryRecentWorkOlderUseCase(port),
  })
  presenter.start()
  return { presenter, queries, mock }
}

function listingOf(presenter: ReturnType<typeof createNewTaskPresenter>) {
  const context = presenter.getState().context
  if (context.kind !== 'ready') throw new Error('expected ready context')
  return context.sidebar.recentListing
}

describe('Retry older recent work', () => {
  it('moves to loading_older then appends rows on success', async () => {
    const { presenter, queries } = harness(['ok'])
    await flush()
    expect(listingOf(presenter).kind).toBe('older_error')
    presenter.retryOlderRecentWork()
    expect(listingOf(presenter)).toMatchObject({
      kind: 'loading_older',
      olderCursor: HISTORY_OLDER_CURSOR,
    })
    expect(presenter.getState().recentWorkUiCue?.focus).toBe('note')
    await flush()
    const listing = listingOf(presenter)
    expect(listing.kind).toBe('ready')
    if (listing.kind !== 'ready') return
    expect(listing.rows).toEqual([
      ...HISTORY_LOADED_RECENT,
      ...HISTORY_OLDER_PAGE_ROWS,
    ])
    expect(listing.nextCursor).toBeNull()
    expect(listing.hasMore).toBe(false)
    expect(queries).toEqual([{ olderCursor: HISTORY_OLDER_CURSOR }])
    presenter.dispose()
  })

  it('keeps rows and returns to older_error when the retry fails', async () => {
    const { presenter, queries } = harness(['fail'])
    await flush()
    presenter.retryOlderRecentWork()
    expect(listingOf(presenter).kind).toBe('loading_older')
    await flush()
    expect(listingOf(presenter)).toEqual({
      kind: 'older_error',
      rows: HISTORY_LOADED_RECENT,
      olderCursor: HISTORY_OLDER_CURSOR,
    })
    expect(presenter.getState().recentWorkUiCue?.focus).toBe('retry')
    expect(presenter.getState().recentWorkUiCue?.announce).toBe(
      'Older work could not be loaded. Loaded work is retained.',
    )
    expect(queries).toHaveLength(1)
    presenter.dispose()
  })

  it('does not retry automatically and ignores a second click while in flight', async () => {
    const { presenter, queries } = harness(['fail', 'ok'])
    await flush()
    presenter.retryOlderRecentWork()
    presenter.retryOlderRecentWork()
    expect(queries).toHaveLength(1)
    await flush()
    expect(listingOf(presenter).kind).toBe('older_error')
    expect(queries).toHaveLength(1)
    presenter.dispose()
  })

  it('keeps appended rows when the context re-emits after success', async () => {
    const { presenter, queries, mock } = harness(['ok'])
    await flush()
    presenter.retryOlderRecentWork()
    await flush()
    expect(listingOf(presenter).kind).toBe('ready')
    mock.publishContext(readyContext(historyErrorSidebar()))
    await flush()
    const listing = listingOf(presenter)
    expect(listing.kind).toBe('ready')
    if (listing.kind !== 'ready') return
    expect(listing.rows).toEqual([
      ...HISTORY_LOADED_RECENT,
      ...HISTORY_OLDER_PAGE_ROWS,
    ])
    expect(queries).toHaveLength(1)
    presenter.dispose()
  })

  it('still applies the older answer after a context re-emit during loading_older', async () => {
    let deliver: ((load: RecentWorkOlderLoad) => void) | null = null
    const mock = createMockEngine('sidebar-history-error')
    const port: EnginePort = {
      ...mock.engine,
      observeRecentWorkOlder(query, onUpdate) {
        deliver = onUpdate
        return {
          id: mock.engine.observeRecentWorkOlder(query, () => undefined).id,
          cancel() {},
        }
      },
    }
    const presenter = createNewTaskPresenter({
      loadContext: createLoadContextUseCase(port),
      startTask: createStartTaskUseCase(port),
      retryRecentWorkOlder: createRetryRecentWorkOlderUseCase(port),
    })
    presenter.start()
    await flush()
    presenter.retryOlderRecentWork()
    expect(listingOf(presenter).kind).toBe('loading_older')
    mock.publishContext(readyContext(historyErrorSidebar()))
    await flush()
    expect(listingOf(presenter).kind).toBe('loading_older')
    deliver?.({
      kind: 'ready',
      rows: HISTORY_OLDER_PAGE_ROWS,
      nextCursor: null,
      hasMore: false,
    })
    await flush()
    const listing = listingOf(presenter)
    expect(listing.kind).toBe('ready')
    if (listing.kind !== 'ready') return
    expect(listing.rows).toHaveLength(HISTORY_LOADED_RECENT.length + 1)
    presenter.dispose()
  })
})
