import type { ContextLoad, WorkRefreshOutcome } from '../../model'
import { createOneShotObservation } from './mockObservation'
import type { MockEngineObserveOptions } from './mockEngineObserve'

function clearRefreshFailure(load: ContextLoad): ContextLoad {
  if (load.kind !== 'ready') return load
  if (load.sidebar.refreshFailure === null) return load
  return {
    ...load,
    sidebar: { ...load.sidebar, refreshFailure: null },
  }
}

/** Mock-only one-shot work refresh: cleared failure + refreshed outcome. */
export function mockObserveWorkRefresh(options: MockEngineObserveOptions) {
  const { getScenario, listeners } = options
  return {
    observeWorkRefresh(onUpdate: (outcome: WorkRefreshOutcome) => void) {
      return createOneShotObservation(onUpdate, () => {
        const scenario = getScenario()
        const current =
          scenario.context === 'defer'
            ? ({ kind: 'loading' } as const)
            : scenario.context
        const cleared = clearRefreshFailure(current)
        for (const listener of listeners.context) listener(cleared)
        return { kind: 'refreshed' as const }
      })
    },
  }
}
