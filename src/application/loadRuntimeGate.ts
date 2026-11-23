import type { ObservationHandle, RuntimeGateLoad } from '../model'
import type { EnginePort } from './enginePort'

export type LoadRuntimeGateUseCase = {
  observe(onUpdate: (load: RuntimeGateLoad) => void): ObservationHandle
}

export function createLoadRuntimeGateUseCase(
  engine: EnginePort,
): LoadRuntimeGateUseCase {
  return {
    observe(onUpdate) {
      return engine.observeRuntimeGate(onUpdate)
    },
  }
}
