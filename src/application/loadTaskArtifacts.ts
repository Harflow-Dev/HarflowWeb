import type {
  ObservationHandle,
  TaskArtifactsQuery,
  TaskArtifactsRead,
} from '../model'
import type { EnginePort } from './enginePort'

export type LoadTaskArtifactsUseCase = {
  /** One page read (first page when cursor is null); answers once. */
  read(
    query: TaskArtifactsQuery,
    onUpdate: (read: TaskArtifactsRead) => void,
  ): ObservationHandle
}

export function createLoadTaskArtifactsUseCase(
  engine: EnginePort,
): LoadTaskArtifactsUseCase {
  return {
    read(query, onUpdate) {
      return engine.readTaskArtifacts(query, onUpdate)
    },
  }
}
