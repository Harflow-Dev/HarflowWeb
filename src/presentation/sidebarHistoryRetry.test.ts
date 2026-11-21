import { describe, expect, it } from 'vitest'
import { createMockEngine } from '../adapters/mock/mockEngine'
import {
  HISTORY_LOADED_RECENT,
  HISTORY_OLDER_CURSOR,
  HISTORY_OLDER_PAGE_ROWS,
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
  const base = createMockEngine('sidebar-history-error').engine
  const queries: RecentWorkOlderQuery[] = []
  let call = 0
  const port: EnginePort = {
    ...base,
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
                olderCursor: null,
                hasOlder: false,
              }
        onUpdate(load)
      })
      return {
        id: base.observeRecentWorkOlder(query, () => undefined).id,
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
  return { presenter, queries }
}

function listingOf(presenter: ReturnType<typeof createNewTaskPresenter>) {
  const context = presenter.getState().context
  if (context.kind !== 'ready') throw new Error('expected ready context')
  return context.sidebar.recentListing
}

describe('Retry older recent work', () => {
  it('appends rows on success and leaves a ready listing', async () => {
    const { presenter, queries } = harness(['ok'])
    await flush()
    expect(listingOf(presenter).kind).toBe('older_error')
    presenter.retryOlderRecentWork()
    expect(listingOf(presenter)).toMatchObject({
      kind: 'older_error',
      retrying: true,
    })
    await flush()
    const listing = listingOf(presenter)
    expect(listing.kind).toBe('ready')
    if (listing.kind !== 'ready') return
    expect(listing.rows).toEqual([
      ...HISTORY_LOADED_RECENT,
      ...HISTORY_OLDER_PAGE_ROWS,
    ])
    expect(queries).toEqual([{ olderCursor: HISTORY_OLDER_CURSOR }])
    presenter.dispose()
  })

  it('keeps rows and the error note when the retry fails', async () => {
    const { presenter, queries } = harness(['fail'])
    await flush()
    presenter.retryOlderRecentWork()
    await flush()
    expect(listingOf(presenter)).toEqual({
      kind: 'older_error',
      rows: HISTORY_LOADED_RECENT,
      olderCursor: HISTORY_OLDER_CURSOR,
      retrying: false,
    })
    expect(queries).toHaveLength(1)
    presenter.dispose()
  })

  it('does not retry automatically and ignores a second click while in flight', async () => {
    const { presenter, queries } = harness(['fail', 'ok'])
    await flush()
    expect(listingOf(presenter)).toMatchObject({ retrying: false })
    presenter.retryOlderRecentWork()
    presenter.retryOlderRecentWork()
    expect(queries).toHaveLength(1)
    await flush()
    expect(listingOf(presenter)).toMatchObject({
      kind: 'older_error',
      retrying: false,
    })
    presenter.dispose()
  })
})
