import type {
  ObservationHandle,
  RecentWorkOlderLoad,
  RecentWorkOlderQuery,
} from '../model'
import type { EnginePort } from './enginePort'

/**
 * Explicit Retry older work: re-requests one older Recent work page.
 * Never retries automatically; the caller starts each read.
 */
export type RetryRecentWorkOlderUseCase = {
  observe(
    query: RecentWorkOlderQuery,
    onUpdate: (load: RecentWorkOlderLoad) => void,
  ): ObservationHandle
}

export function createRetryRecentWorkOlderUseCase(
  engine: EnginePort,
): RetryRecentWorkOlderUseCase {
  return {
    observe(query, onUpdate) {
      return engine.observeRecentWorkOlder(query, onUpdate)
    },
  }
}
