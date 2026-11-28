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
 * Start route-surface children once the gate is first ready. Under updating /
 * update-failed only, start sidebar listing + Needs you. Other gates wait.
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
  if (runtimeGateAllowsSidebarListing(gate.load) && !flags.listing) {
    flags.listing = true
    children.newTask.start()
    children.needsYou.start()
  }
}

/**
 * Restart route surfaces when a dispose→start keeps a ready visual so open
 * runs/tasks reload immediately (same as pre-deferral start()).
 */
export function restartRouteSurfacesIfReady(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (children.runtimeGate.getState().load.kind !== 'ready') return
  startRouteSurfaces(children, flags)
}

function startRouteSurfaces(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (flags.routeSurfaces) return
  flags.routeSurfaces = true
  if (!flags.listing) {
    flags.listing = true
    children.newTask.start()
    children.needsYou.start()
  }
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
