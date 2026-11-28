import type { TaskId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import {
  syncChildSessionsToGate,
  type ChildStartFlags,
} from './appChildSessionStart'
import type { AppScreenState } from './appState'
import * as parallelNav from './appSessionParallel'
import {
  runtimeGateBlocksWork,
  syncHeldTaskFromGate,
} from './appSessionRuntimeGate'

export type AppEmitHost = {
  readonly children: AppChildSessions
  /** Live flags — must not capture a replaced `childStarts` object. */
  getChildStarts(): ChildStartFlags
  readonly nav: parallelNav.AppNavContext
  getHeldTaskId(): TaskId | null
  setHeldTaskId(id: TaskId | null): void
  getIncomingTaskLinkId(): TaskId | null
  setIncomingTaskLinkId(id: TaskId | null): void
  setSnapshot(snapshot: AppScreenState): void
  buildSnapshot(): AppScreenState
  /** Deliver the live snapshot field (not a captured local) to each listener. */
  notify(): void
}

/**
 * Reconcile children on the current gate, release a held link when ready, and
 * publish a fresh snapshot.
 */
export function emitAppSession(host: AppEmitHost): void {
  const gate = host.children.runtimeGate.getState()
  const blocks = runtimeGateBlocksWork(gate)
  // Newest pending link wins: an incoming link outranks an older hold.
  const releasing = !blocks
    ? (host.getIncomingTaskLinkId() ?? host.getHeldTaskId())
    : null
  // Clear before sync so a nested emit from child start cannot open twice.
  // Hold so TaskSession.start skips auto-observe; openTask is the one opener.
  if (releasing !== null) {
    host.setHeldTaskId(null)
    host.setIncomingTaskLinkId(null)
    host.children.task.holdSelection(releasing)
  }
  syncChildSessionsToGate(host.children, host.getChildStarts())
  if (blocks) {
    host.setHeldTaskId(
      syncHeldTaskFromGate(
        gate.load,
        host.getHeldTaskId(),
        host.children.task.getState().selectedTaskId,
        (id) => host.children.task.holdSelection(id),
      ),
    )
  } else if (releasing !== null) {
    parallelNav.openTask(host.nav, releasing)
  }
  host.setSnapshot(host.buildSnapshot())
  host.notify()
}
