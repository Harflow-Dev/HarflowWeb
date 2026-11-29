import type { ObservationHandle } from '../model'
import type { EnginePort } from './enginePort'

export type InspectTaskStoreUseCase = {
  inspect(): ObservationHandle
}

export function createInspectTaskStoreUseCase(
  engine: EnginePort,
): InspectTaskStoreUseCase {
  return {
    inspect() {
      return engine.inspectTaskStore()
    },
  }
}
