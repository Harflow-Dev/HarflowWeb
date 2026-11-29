import type { ObservationHandle, WorkRefreshOutcome } from '../model'
import type { EnginePort } from './enginePort'

/**
 * Explicit Retry for a work refresh failure. Never retries automatically;
 * the caller starts each read.
 */
export type RetryWorkRefreshUseCase = {
  observe(
    onUpdate: (outcome: WorkRefreshOutcome) => void,
  ): ObservationHandle
}

export function createRetryWorkRefreshUseCase(
  engine: EnginePort,
): RetryWorkRefreshUseCase {
  return {
    observe(onUpdate) {
      return engine.observeWorkRefresh(onUpdate)
    },
  }
}
