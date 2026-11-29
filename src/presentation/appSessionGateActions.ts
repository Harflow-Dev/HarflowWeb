import type { TaskId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import { syncHeldTaskFromGate } from './appSessionRuntimeGate'

/**
 * After the gate session starts (or restarts), sync a held deep-link id from
 * the current gate. Child reconciliation is the caller's emit, so it runs in
 * the same non-reentrant loop as every other reconciliation.
 */
export function armChildrenForGateStart(
  children: AppChildSessions,
  heldTaskId: TaskId | null,
): TaskId | null {
  return syncHeldTaskFromGate(
    children.runtimeGate.getState().load,
    heldTaskId,
    children.task.getState().selectedTaskId,
    (id) => children.task.holdSelection(id),
  )
}
