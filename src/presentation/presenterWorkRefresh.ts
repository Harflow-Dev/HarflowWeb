import type { RetryWorkRefreshUseCase } from '../application'
import type { ContextLoad, WorkRefreshOutcome } from '../model'
import type { NewTaskScreenState } from './screenState'
import type { SuspendableObservation } from './suspendableObservation'

export type WorkRefreshHost = {
  isDisposed(): boolean
  getState(): NewTaskScreenState
  setState(partial: Partial<NewTaskScreenState>): void
  publish(partial: Partial<NewTaskScreenState>): void
  readonly watch: SuspendableObservation
  readonly retryWorkRefresh: RetryWorkRefreshUseCase
}

/** Cancel any in-flight refresh and return to idle (suspend / dispose / reset). */
export function resetWorkRefresh(host: WorkRefreshHost): void {
  host.watch.begin()
  if (host.getState().workRefresh.kind === 'idle') return
  host.setState({ workRefresh: { kind: 'idle' } })
}

/**
 * Explicit Retry after a work refresh failure. Single-flight: a second call
 * while pending is ignored. Does not cancel or restart observeContext.
 */
export function runWorkRefreshRetry(host: WorkRefreshHost): void {
  if (host.isDisposed()) return
  if (host.getState().workRefresh.kind === 'pending') return
  const context = host.getState().context
  if (context.kind !== 'ready' || context.sidebar.refreshFailure === null) {
    return
  }
  const gen = host.watch.begin()
  host.publish({ workRefresh: { kind: 'pending' } })
  host.watch.attach(
    host.retryWorkRefresh.observe((outcome) =>
      applyWorkRefreshOutcome(host, outcome, gen),
    ),
    gen,
  )
}

function applyWorkRefreshOutcome(
  host: WorkRefreshHost,
  outcome: WorkRefreshOutcome,
  gen: number,
): void {
  if (host.isDisposed() || !host.watch.accepts(gen)) return
  if (outcome.kind === 'refreshed') {
    host.publish({ workRefresh: { kind: 'idle' } })
    return
  }
  host.publish({
    workRefresh: { kind: 'idle' },
    context: patchRefreshFailure(host.getState().context, outcome.message),
  })
}

function patchRefreshFailure(
  context: ContextLoad,
  message: string,
): ContextLoad {
  if (context.kind !== 'ready') return context
  return {
    ...context,
    sidebar: {
      ...context.sidebar,
      refreshFailure: { message },
    },
  }
}
