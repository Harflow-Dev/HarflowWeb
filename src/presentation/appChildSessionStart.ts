import type { TaskId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import {
  runtimeGateAllowsSidebarListing,
  runtimeGateBlocksWork,
} from './appSessionRuntimeGate'
import { routeWorkBlocked } from './appSessionGatePolicy'
import { storeGateShows } from './storeGate'

export type ChildStartFlags = {
  listing: boolean
  /** Route-surface start steps already begun (0 = none, all = complete). */
  routeSteps: number
  /** Settings start steps already begun (0 none, 2 complete). */
  settingsSteps: number
  taskStore: boolean
}

export function initialChildStartFlags(): ChildStartFlags {
  return {
    listing: false,
    routeSteps: 0,
    settingsSteps: 0,
    taskStore: false,
  }
}

/** Always start the gate observer; other children wait for policy. */
export function startRuntimeGateSession(children: AppChildSessions): void {
  children.runtimeGate.start()
}

export type SyncChildSessionsHost = {
  readonly children: AppChildSessions
  readonly flags: ChildStartFlags
  getReconcileGeneration(): number
  getHeldTaskId(): TaskId | null
  getIncomingTaskLinkId(): TaskId | null
}

/**
 * Phased reconciliation (Rule 5 final). Returns whether this pass should
 * continue after sync (false when a nested emit bumped the generation).
 */
export function syncChildSessionsToGate(host: SyncChildSessionsHost): boolean {
  const { children, flags } = host
  const gate = children.runtimeGate.getState()
  if (!gate.observationConfirmed) return true
  const startGen = host.getReconcileGeneration()

  // 1. Runtime confirmed ready: start TaskStoreSession first.
  if (!runtimeGateBlocksWork(gate)) {
    startTaskStore(children, flags)
  } else {
    stopTaskStore(children, flags)
  }

  // 2. Re-read store gate; abandon if nested emit already ran.
  if (host.getReconcileGeneration() !== startGen) return false

  const store = children.taskStore.getState()
  const storeGate = storeGateShows(gate, store)
  const runtimeBlocks = runtimeGateBlocksWork(gate)

  // 3. Before starting work children: hold pending link selection.
  const pending =
    host.getIncomingTaskLinkId() ?? host.getHeldTaskId()
  if (pending !== null && !runtimeBlocks) {
    children.task.holdSelection(pending)
  }

  if (host.getReconcileGeneration() !== startGen) return false

  // 4. Start/stop surfaces by policy.
  const fresh = () => host.getReconcileGeneration() === startGen
  if (!runtimeBlocks && !storeGate) {
    if (!startSettings(children, flags, fresh)) return false
    return startRouteSurfaces(children, flags, fresh)
  }

  stopRouteSurfaces(children, flags)
  if (!runtimeBlocks && storeGate) {
    startListing(children, flags)
    if (!fresh()) return false
    return startSettings(children, flags, fresh)
  }

  stopSettings(children, flags)
  if (runtimeGateAllowsSidebarListing(gate.load)) {
    startListing(children, flags)
  } else {
    stopListing(children, flags)
  }
  return host.getReconcileGeneration() === startGen
}

function startTaskStore(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (flags.taskStore) return
  flags.taskStore = true
  children.taskStore.start()
}

function stopTaskStore(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (!flags.taskStore) return
  flags.taskStore = false
  children.taskStore.dispose()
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

/**
 * Starts harnesses then settingsGeneral, one step at a time (the counter
 * advances before each start). Returns false when a step marked the state
 * dirty; the next pass resumes at the remaining step.
 */
function startSettings(
  children: AppChildSessions,
  flags: ChildStartFlags,
  fresh: () => boolean,
): boolean {
  const steps: readonly (() => void)[] = [
    () => children.harnesses.start(),
    () => children.settingsGeneral.start(),
  ]
  while (flags.settingsSteps < steps.length) {
    const step = steps[flags.settingsSteps]
    flags.settingsSteps += 1
    step?.()
    if (!fresh()) return false
  }
  return true
}

function stopSettings(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (flags.settingsSteps === 0) return
  flags.settingsSteps = 0
  children.harnesses.dispose()
  children.settingsGeneral.dispose()
}

function stopRouteSurfaces(
  children: AppChildSessions,
  flags: ChildStartFlags,
): void {
  if (flags.routeSteps === 0) return
  // Clear before stop so a nested emit -> sync is idempotent.
  flags.routeSteps = 0
  children.workflows.dispose()
  children.resources.dispose()
  children.statistics.dispose()
  children.workflowEditor.dispose()
  children.parallelGroup.dispose()
  children.task.suspend()
  children.workflowExecution.suspend()
  children.pendingLaunches.suspend()
}

/**
 * Starts route surfaces one step at a time. The step counter is advanced
 * before each start, so a nested emit finishes the remainder exactly once;
 * after each step a changed generation abandons this pass.
 * Task first: a nested emit from a later child may release a held link into
 * an already-open TaskSession.
 */
function startRouteSurfaces(
  children: AppChildSessions,
  flags: ChildStartFlags,
  fresh: () => boolean,
): boolean {
  const steps: readonly (() => void)[] = [
    () => children.task.resume(),
    () => startListing(children, flags),
    () => children.workflows.start(),
    () => children.resources.start(),
    () => children.statistics.start(),
    () => children.workflowEditor.start(),
    () => children.workflowExecution.resume(),
    () => children.parallelGroup.start(),
    () => children.pendingLaunches.resume(),
  ]
  while (flags.routeSteps < steps.length) {
    const step = steps[flags.routeSteps]
    flags.routeSteps += 1
    step?.()
    if (!fresh()) return false
  }
  return true
}

/** Policy snapshot for emit link release (after sync). */
export function syncWorkUnblocked(children: AppChildSessions): boolean {
  return !routeWorkBlocked({
    runtime: children.runtimeGate.getState(),
    store: children.taskStore.getState(),
  })
}
