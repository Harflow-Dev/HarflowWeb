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
 * Ready starts route surfaces; any other gate stops them (suspend for
 * children that track in-flight actions; dispose for read-only surfaces).
 * Listing + Needs you run only under updating / update-failed.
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
  children.newTask.resume()
  children.needsYou.resume()
}

function stopListing(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (!flags.listing) return
  flags.listing = false
  children.newTask.suspend()
  children.needsYou.suspend()
}

function stopRouteSurfaces(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (!flags.routeSurfaces) return
  // Clear before stop so a nested emit → sync is idempotent.
  flags.routeSurfaces = false
  // Read-only surfaces: dispose (no in-flight actions).
  children.workflows.dispose()
  children.resources.dispose()
  children.statistics.dispose()
  children.harnesses.dispose()
  children.settingsGeneral.dispose()
  children.workflowEditor.dispose()
  children.parallelGroup.dispose()
  // Action-bearing surfaces: suspend reads only.
  children.task.suspend()
  children.workflowExecution.suspend()
  children.pendingLaunches.suspend()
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
  children.task.resume()
  children.harnesses.start()
  children.settingsGeneral.start()
  children.workflowEditor.start()
  children.workflowExecution.resume()
  children.parallelGroup.start()
  children.pendingLaunches.resume()
}
