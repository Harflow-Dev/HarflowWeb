import type { AppChildSessions } from './appChildSessions'
import {
  runtimeGateAllowsSidebarListing,
  runtimeGateBlocksWork,
} from './appSessionRuntimeGate'

export type ChildStartFlags = {
  listing: boolean
  routeSurfaces: boolean
}

export function initialChildStartFlags(): ChildStartFlags {
  return { listing: false, routeSurfaces: false }
}

/** Always start the gate observer; other children wait for policy. */
export function startRuntimeGateSession(children: AppChildSessions): void {
  children.runtimeGate.start()
}

/**
 * Reconcile child sessions whenever the gate is confirmed.
 * Ready starts route surfaces; any other gate disposes them. Listing + Needs
 * you run only under updating / update-failed.
 *
 * Callers must invoke this on confirmation changes (false→true), including an
 * identical retained ready — not only on gate-state identity changes.
 */
export function syncChildSessionsToGate(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  const gate = children.runtimeGate.getState()
  if (!gate.observationConfirmed) return
  if (!runtimeGateBlocksWork(gate)) {
    startRouteSurfaces(children, flags)
    return
  }
  stopRouteSurfaces(children, flags)
  if (runtimeGateAllowsSidebarListing(gate.load)) {
    startListing(children, flags)
  } else {
    stopListing(children, flags)
  }
}


function startListing(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (flags.listing) return
  flags.listing = true
  children.newTask.start()
  children.needsYou.start()
}

function stopListing(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (!flags.listing) return
  flags.listing = false
  children.newTask.dispose()
  children.needsYou.dispose()
}

function stopRouteSurfaces(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (!flags.routeSurfaces) return
  // Clear before dispose so a nested emit → sync is idempotent.
  flags.routeSurfaces = false
  children.workflows.dispose()
  children.resources.dispose()
  children.statistics.dispose()
  children.task.dispose()
  children.harnesses.dispose()
  children.settingsGeneral.dispose()
  children.workflowEditor.dispose()
  children.workflowExecution.dispose()
  children.parallelGroup.dispose()
  children.pendingLaunches.dispose()
}

function startRouteSurfaces(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (flags.routeSurfaces) return
  flags.routeSurfaces = true
  startListing(children, flags)
  children.workflows.start()
  children.resources.start()
  children.statistics.start()
  children.task.start()
  children.harnesses.start()
  children.settingsGeneral.start()
  children.workflowEditor.start()
  children.workflowExecution.start()
  children.parallelGroup.start()
  children.pendingLaunches.start()
}

/**
 * Re-arm route surfaces when a dispose→start keeps a ready load. Navigation
 * still waits on observationConfirmed; this only reloads open runs/tasks so
 * an async identical ready confirmation is not the sole restart trigger.
 */
export function rearmRouteSurfacesForKeptReady(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (children.runtimeGate.getState().load.kind !== 'ready') return
  startRouteSurfaces(children, flags)
}
