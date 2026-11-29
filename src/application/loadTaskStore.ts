import type { ObservationHandle, TaskStoreLoad } from '../model'
import type { EnginePort } from './enginePort'

export type LoadTaskStoreUseCase = {
  observe(onUpdate: (load: TaskStoreLoad) => void): ObservationHandle
}

export function createLoadTaskStoreUseCase(
  engine: EnginePort,
): LoadTaskStoreUseCase {
  return {
    observe(onUpdate) {
      return engine.observeTaskStore(onUpdate)
    },
  }
}
