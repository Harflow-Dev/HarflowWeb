import type { ObservationHandle, TaskId } from '../model'
import { initialTaskState, type TaskScreenState } from './taskState'

export type TaskHoldSession = {
  readonly closed: boolean
  observationEpoch: number
  observation: ObservationHandle | null
  readonly panes: {
    stopChanges(): void
    stopEvents(): void
    stopArtifacts(): void
  }
  readonly state: TaskScreenState
  publish(next: TaskScreenState): void
}

/**
 * Deep-link hold: cancel any observeTask and keep selection only.
 * Accepts the session surface so TaskSession stays a thin wrapper.
 */
export function applyHeldTaskSelection(
  session: TaskHoldSession,
  taskId: TaskId,
): void {
  if (session.closed) return
  session.observationEpoch += 1
  session.observation?.cancel()
  session.observation = null
  session.panes.stopChanges()
  session.panes.stopEvents()
  session.panes.stopArtifacts()
  session.publish({
    ...initialTaskState(),
    selectedTaskId: taskId,
    messagingCapability: session.state.messagingCapability,
  })
}
