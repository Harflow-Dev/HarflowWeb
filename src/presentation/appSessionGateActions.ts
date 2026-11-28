import type { TaskId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import {
  syncChildSessionsToGate,
  type ChildStartFlags,
} from './appChildSessionStart'
import { syncHeldTaskFromGate } from './appSessionRuntimeGate'

/**
 * After the gate session starts (or restarts), sync a held deep-link id and
 * reconcile children against the current confirmation.
 */
export function armChildrenForGateStart(
  children: AppChildSessions,
  flags: ChildStartFlags,
  heldTaskId: TaskId | null,
): TaskId | null {
  const load = children.runtimeGate.getState().load
  const nextHeld = syncHeldTaskFromGate(
    load,
    heldTaskId,
    children.task.getState().selectedTaskId,
    (id) => children.task.holdSelection(id),
  )
  syncChildSessionsToGate(children, flags)
  return nextHeld
}
