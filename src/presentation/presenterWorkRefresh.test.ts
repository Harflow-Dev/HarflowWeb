import { describe, expect, it } from 'vitest'
import { createAppUseCases } from '../composition/createAppUseCases'
import { populatedComposer, populatedSidebar } from '../adapters/mock/fixtures'
import { runtimeGateUpdateFailedLoad } from '../adapters/mock/runtimeGateFixtures'
import {
  HISTORY_LOADED_RECENT,
  HISTORY_OLDER_CURSOR,
  HISTORY_OLDER_PAGE_ROWS,
  historyErrorSidebar,
} from '../adapters/mock/sidebarHistoryFixtures'
import {
  WORK_REFRESH_FAILED_MESSAGE,
  contextWithRefreshFailure,
  sidebarWithRefreshFailure,
  workRefreshFailure,
} from '../adapters/mock/workRefreshFixtures'
import {
  createLoadContextUseCase,
  createRetryRecentWorkOlderUseCase,
  createRetryWorkRefreshUseCase,
  createStartTaskUseCase,
} from '../application'
import {
  asHarnessId,
  asModelId,
  asObservationId,
  asRepositoryId,
  type ContextLoad,
  type RuntimeGateLoad,
  type WorkRefreshOutcome,
} from '../model'
import {
  flushMicrotasks,
  noopObservation,
  stubEnginePort,
} from '../test/stubEnginePort'
import { createAppPresenter } from './appPresenter'
import {
  runtimeGateAllowsSidebarListing,
  runtimeGateBlocksWork,
} from './appSessionRuntimeGate'
import { allowsSidebarRetry } from './appSessionGatePolicy'
import { initialTaskStoreState } from './taskStoreState'
import { createNewTaskPresenter } from './presenter'
import { PresenterSession } from './presenterSession'
import type { RuntimeGateScreenState } from './runtimeGateState'

function readyContext(sidebar = populatedSidebar()): ContextLoad {
  return { kind: 'ready', composer: populatedComposer(), sidebar }
}

function presenterFor(port: ReturnType<typeof stubEnginePort>) {
  return createNewTaskPresenter({
    loadContext: createLoadContextUseCase(port),
    startTask: createStartTaskUseCase(port),
    retryRecentWorkOlder: createRetryRecentWorkOlderUseCase(port),
    retryWorkRefresh: createRetryWorkRefreshUseCase(port),
  })
}

describe('work refresh Retry', () => {
  it('is single-flight; failed keeps the note with the new message', async () => {
    let calls = 0
    const deliver: { push?: (outcome: WorkRefreshOutcome) => void } = {}
    const port = stubEnginePort({
      observeContext(onUpdate) {
        queueMicrotask(() => onUpdate(contextWithRefreshFailure()))
        return noopObservation('ctx')
      },
      observeWorkRefresh(onUpdate) {
        calls += 1
        deliver.push = onUpdate
        return noopObservation(`wr-${calls}`)
      },
    })
    const presenter = presenterFor(port)
    presenter.start()
    await flushMicrotasks()
    presenter.retryWorkRefresh()
    presenter.retryWorkRefresh()
    expect(calls).toBe(1)
    expect(presenter.getState().workRefresh.kind).toBe('pending')
    deliver.push?.({ kind: 'failed', message: 'new failure' })
    await flushMicrotasks()
    expect(presenter.getState().workRefresh.kind).toBe('idle')
    const ctx = presenter.getState().context
    expect(ctx.kind).toBe('ready')
    if (ctx.kind !== 'ready') return
    expect(ctx.sidebar.refreshFailure?.message).toBe('new failure')
    presenter.dispose()
  })

  it('clears pending on refreshed; failure clears when context republishes without it', async () => {
    const listeners = new Set<(load: ContextLoad) => void>()
    const port = stubEnginePort({
      observeContext(onUpdate) {
        listeners.add(onUpdate)
        queueMicrotask(() => onUpdate(contextWithRefreshFailure()))
        return {
          id: asObservationId('ctx'),
          cancel() {
            listeners.delete(onUpdate)
          },
        }
      },
      observeWorkRefresh(onUpdate) {
        queueMicrotask(() => {
          for (const listener of listeners) listener(readyContext())
          onUpdate({ kind: 'refreshed' })
        })
        return noopObservation('wr')
      },
    })
    const presenter = presenterFor(port)
    presenter.start()
    await flushMicrotasks()
    const before = presenter.getState().context
    expect(before.kind).toBe('ready')
    if (before.kind !== 'ready') return
    expect(before.sidebar.refreshFailure?.message).toBe(
      WORK_REFRESH_FAILED_MESSAGE,
    )
    presenter.retryWorkRefresh()
    await flushMicrotasks()
    expect(presenter.getState().workRefresh.kind).toBe('idle')
    const ctx = presenter.getState().context
    expect(ctx.kind).toBe('ready')
    if (ctx.kind !== 'ready') return
    expect(ctx.sidebar.refreshFailure).toBeNull()
    presenter.dispose()
  })

  it('drops a late answer after suspend or dispose', async () => {
    const deliver: { push?: (outcome: WorkRefreshOutcome) => void } = {}
    const port = stubEnginePort({
      observeContext(onUpdate) {
        queueMicrotask(() => onUpdate(contextWithRefreshFailure()))
        return noopObservation('ctx')
      },
      observeWorkRefresh(onUpdate) {
        deliver.push = onUpdate
        return noopObservation('wr-late')
      },
    })
    const session = new PresenterSession({
      loadContext: createLoadContextUseCase(port),
      startTask: createStartTaskUseCase(port),
      retryRecentWorkOlder: createRetryRecentWorkOlderUseCase(port),
      retryWorkRefresh: createRetryWorkRefreshUseCase(port),
    })
    session.start()
    await flushMicrotasks()
    session.retryWorkRefresh()
    expect(session.getState().workRefresh.kind).toBe('pending')
    session.suspend()
    deliver.push?.({ kind: 'failed', message: 'after suspend' })
    await flushMicrotasks()
    expect(session.getState().workRefresh.kind).toBe('idle')
    const suspendedCtx = session.getState().context
    expect(suspendedCtx.kind).toBe('loading')

    session.resume()
    await flushMicrotasks()
    session.retryWorkRefresh()
    session.dispose()
    deliver.push?.({ kind: 'failed', message: 'after dispose' })
    await flushMicrotasks()
    expect(session.getState().workRefresh.kind).toBe('idle')
  })

  it('republish with the same rows keeps older pages, focus cue, and selections (fold 2)', async () => {
    const listeners = new Set<(load: ContextLoad) => void>()
    const port = stubEnginePort({
      observeContext(onUpdate) {
        listeners.add(onUpdate)
        queueMicrotask(() => onUpdate(readyContext(historyErrorSidebar())))
        return {
          id: asObservationId('ctx-fold2'),
          cancel() {
            listeners.delete(onUpdate)
          },
        }
      },
      observeRecentWorkOlder(query, onUpdate) {
        expect(query.olderCursor).toBe(HISTORY_OLDER_CURSOR)
        queueMicrotask(() =>
          onUpdate({
            kind: 'ready',
            rows: HISTORY_OLDER_PAGE_ROWS,
            nextCursor: null,
            hasMore: false,
          }),
        )
        return noopObservation('older')
      },
      observeWorkRefresh(onUpdate) {
        queueMicrotask(() => {
          for (const listener of listeners) {
            listener(readyContext(historyErrorSidebar()))
          }
          onUpdate({ kind: 'refreshed' })
        })
        return noopObservation('wr-fold2')
      },
    })
    const presenter = presenterFor(port)
    presenter.start()
    await flushMicrotasks()
    presenter.selectRepository(asRepositoryId('repo-mcp'))
    presenter.selectHarness(asHarnessId('codex'))
    presenter.selectModel(asModelId('gpt-6-astra'))
    presenter.selectAccess('edit_repo')
    presenter.retryOlderRecentWork()
    await flushMicrotasks()
    presenter.focusRecentWorkSection()

    for (const listener of listeners) {
      listener(readyContext(sidebarWithRefreshFailure(historyErrorSidebar())))
    }
    await flushMicrotasks()
    const mid = presenter.getState()
    expect(mid.selectedRepositoryId).toBe(asRepositoryId('repo-mcp'))
    expect(mid.selectedHarnessId).toBe(asHarnessId('codex'))
    expect(mid.selectedModelId).toBe(asModelId('gpt-6-astra'))
    expect(mid.recentWorkUiCue?.focus).toBe('section')
    const midListing = mid.context
    expect(midListing.kind).toBe('ready')
    if (midListing.kind !== 'ready') return
    expect(midListing.sidebar.recentListing.kind).toBe('ready')
    if (midListing.sidebar.recentListing.kind !== 'ready') return
    expect(midListing.sidebar.recentListing.rows).toHaveLength(
      HISTORY_LOADED_RECENT.length + HISTORY_OLDER_PAGE_ROWS.length,
    )

    presenter.retryWorkRefresh()
    await flushMicrotasks()
    const after = presenter.getState()
    expect(after.selectedRepositoryId).toBe(asRepositoryId('repo-mcp'))
    expect(after.selectedHarnessId).toBe(asHarnessId('codex'))
    expect(after.selectedModelId).toBe(asModelId('gpt-6-astra'))
    expect(after.recentWorkUiCue?.focus).toBe('section')
    const afterListing = after.context
    expect(afterListing.kind).toBe('ready')
    if (afterListing.kind !== 'ready') return
    expect(afterListing.sidebar.recentListing.kind).toBe('ready')
    if (afterListing.sidebar.recentListing.kind !== 'ready') return
    expect(afterListing.sidebar.recentListing.rows).toHaveLength(
      HISTORY_LOADED_RECENT.length + HISTORY_OLDER_PAGE_ROWS.length,
    )
    presenter.dispose()
  })
})

describe('work refresh gate policy', () => {
  it('blocks under a blocking gate and allows under update_failed (fold 4)', async () => {
    let workRefreshCalls = 0
    let olderCalls = 0
    const gateListeners = new Set<(load: RuntimeGateLoad) => void>()
    // Both Retries need a live surface: refreshFailure for work refresh, and an
    // older_error listing so Retry older actually starts an observation.
    const gatedContext = contextWithRefreshFailure(
      workRefreshFailure(),
      historyErrorSidebar(),
    )
    const port = stubEnginePort({
      observeContext(onUpdate) {
        queueMicrotask(() => onUpdate(gatedContext))
        return noopObservation('ctx-gate')
      },
      observeRuntimeGate(onUpdate) {
        gateListeners.add(onUpdate)
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return {
          id: asObservationId('gate'),
          cancel() {
            gateListeners.delete(onUpdate)
          },
        }
      },
      observeWorkRefresh() {
        workRefreshCalls += 1
        return noopObservation('wr-gate')
      },
      observeRecentWorkOlder() {
        olderCalls += 1
        return noopObservation('older-gate')
      },
    })
    const presenter = createAppPresenter(createAppUseCases(port))
    presenter.start()
    await flushMicrotasks()
    presenter.retryWorkRefresh()
    presenter.retryOlderRecentWork()
    expect(workRefreshCalls).toBe(0)
    expect(olderCalls).toBe(0)

    for (const listener of gateListeners) {
      listener(runtimeGateUpdateFailedLoad())
    }
    await flushMicrotasks()
    presenter.retryWorkRefresh()
    presenter.retryOlderRecentWork()
    expect(workRefreshCalls).toBe(1)
    expect(olderCalls).toBe(1)
    presenter.dispose()

    // Fold 4: both Retry rules share the same allow predicate, including
    // update_failed while observationConfirmed is false.
    const unconfirmed: RuntimeGateScreenState = {
      load: runtimeGateUpdateFailedLoad(),
      observationConfirmed: false,
      actionInFlight: false,
      retainedStatus: null,
      unknownBlocksRetry: false,
      recheckGeneration: 0,
    }
    expect(runtimeGateBlocksWork(unconfirmed)).toBe(true)
    expect(runtimeGateAllowsSidebarListing(unconfirmed.load)).toBe(true)
    expect(
      allowsSidebarRetry({
        runtime: unconfirmed,
        store: initialTaskStoreState(),
      }),
    ).toBe(true)
  })
})
