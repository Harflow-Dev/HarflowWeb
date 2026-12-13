import type { TaskId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import {
  syncChildSessionsToGate,
  syncWorkUnblocked,
  type ChildStartFlags,
} from './appChildSessionStart'
import type { AppRoute, AppScreenState } from './appState'
import * as parallelNav from './appSessionParallel'
import {
  runtimeGateBlocksWork,
  syncHeldTaskFromGate,
} from './appSessionRuntimeGate'
import { settingsOpensOverRuntimeGate } from './settingsOverRuntimeGate'
import { storeGateShows } from './storeGate'
import {
  adoptSettingsOverStoreGate,
  clearSettingsOverGateForRuntime,
  resolveSettingsOverGateOnStoreClear,
  type SettingsOverGateEdgeHost,
} from './appSessionSettingsOverGate'

export type AppEmitHost = {
  readonly children: AppChildSessions
  getChildStarts(): ChildStartFlags
  readonly nav: parallelNav.AppNavContext
  getHeldTaskId(): TaskId | null
  setHeldTaskId(id: TaskId | null): void
  getIncomingTaskLinkId(): TaskId | null
  setIncomingTaskLinkId(id: TaskId | null): void
  bumpReconcileGeneration(): number
  getReconcileGeneration(): number
  getSettingsOverGate(): boolean
  setSettingsOverGate(value: boolean): void
  getRoute(): AppRoute
  setRouteDirect(route: AppRoute): void
  getRouteBeforeSettings(): AppRoute
  setSettingsSection(section: import('./appState').SettingsSection): void
  navigateToSettings(): void
  /** Previous store-gate visibility for edge detection. */
  getPreviousStoreGateShows(): boolean
  setPreviousStoreGateShows(value: boolean): void
  setSnapshot(snapshot: AppScreenState): void
  buildSnapshot(): AppScreenState
  notify(): void
}

/** Sessions currently inside an emit loop (emit is non-reentrant). */
const reconciling = new WeakSet<AppChildSessions>()

/** Sessions between dispose() and the next start(); emit is a no-op. */
const stopped = new WeakSet<AppChildSessions>()

export function markAppSessionStopped(children: AppChildSessions): void {
  stopped.add(children)
}

export function markAppSessionStarted(children: AppChildSessions): void {
  stopped.delete(children)
}

/** A clean pass is expected within a couple of rounds; more means a loop bug. */
const MAX_RECONCILE_PASSES = 12

/**
 * Reconcile children (Rule 5), settings-over-gate edges, release held links
 * only when the final policy is unblocked, and publish a fresh snapshot.
 *
 * Non-reentrant: an emit that arrives while this loop runs (a child's loading
 * publish, a link open, a store fact) only bumps the generation. The
 * outermost call repeats the pass with fresh policy until one completes
 * without a bump, so no nested pass can dispose children under a start frame.
 */
export function emitAppSession(host: AppEmitHost): void {
  if (stopped.has(host.children)) return
  if (reconciling.has(host.children)) {
    host.bumpReconcileGeneration()
    return
  }
  reconciling.add(host.children)
  let settled = false
  try {
    for (let pass = 0; pass < MAX_RECONCILE_PASSES && !settled; pass += 1) {
      // dispose() during a pass ends the loop; nothing restarts afterwards.
      if (stopped.has(host.children)) return
      settled = reconcilePass(host)
    }
    if (stopped.has(host.children)) return
    if (settled) host.setSnapshot(host.buildSnapshot())
  } finally {
    reconciling.delete(host.children)
  }
  if (!settled) throw new Error('AppSession reconciliation did not settle')
  // Listeners run outside the loop: an emit they trigger is a fresh one.
  host.notify()
}

/** One pass. Returns true when it completed without a generation bump. */
function reconcilePass(host: AppEmitHost): boolean {
  const startGen = host.bumpReconcileGeneration()
  const clean = () => host.getReconcileGeneration() === startGen
  const continued = syncChildSessionsToGate({
    children: host.children,
    flags: host.getChildStarts(),
    getReconcileGeneration: () => host.getReconcileGeneration(),
    getHeldTaskId: () => host.getHeldTaskId(),
    getIncomingTaskLinkId: () => host.getIncomingTaskLinkId(),
  })
  if (!continued || !clean()) return false

  reconcileSettingsOverGate(host)
  if (!clean()) return false

  if (stopped.has(host.children)) return true
  const gate = host.children.runtimeGate.getState()
  if (syncWorkUnblocked(host.children)) {
    const releasing = host.getIncomingTaskLinkId() ?? host.getHeldTaskId()
    if (releasing === null) return true
    // Clear first, then open; the open's emit marks this pass dirty and the
    // next pass publishes the settled state.
    host.setHeldTaskId(null)
    host.setIncomingTaskLinkId(null)
    parallelNav.openTask(host.nav, releasing)
    return false
  }
  host.setHeldTaskId(
    syncHeldTaskFromGate(
      gate.load,
      host.getHeldTaskId(),
      host.children.task.getState().selectedTaskId,
      (id) => host.children.task.holdSelection(id),
    ),
  )
  return clean()
}

function reconcileSettingsOverGate(host: AppEmitHost): void {
  const runtime = host.children.runtimeGate.getState()
  const store = host.children.taskStore.getState()
  const shows = storeGateShows(runtime, store)
  const wasShowing = host.getPreviousStoreGateShows()
  host.setPreviousStoreGateShows(shows)

  if (runtimeGateBlocksWork(runtime)) {
    // Settings stays over the runtime gates with an approved row (Design
    // `461e10c`); any other runtime gate clears the overlay.
    if (!settingsOpensOverRuntimeGate(runtime)) {
      clearSettingsOverGateForRuntime(settingsHost(host))
    }
    return
  }

  if (shows && !wasShowing) {
    // An overlay kept from a runtime gate stays over the store gate.
    adoptSettingsOverStoreGate(settingsHost(host))
    return
  }

  if (!shows && host.getSettingsOverGate()) {
    // No gate left (store gate cleared, or the runtime gate went ready with
    // no store gate). Link wins: ids stay for the release step; otherwise
    // converts to ordinary Settings.
    resolveSettingsOverGateOnStoreClear(settingsHost(host))
  }
}

function settingsHost(host: AppEmitHost): SettingsOverGateEdgeHost {
  return {
    getRoute: () => host.getRoute(),
    setRouteDirect: (route) => host.setRouteDirect(route),
    getRouteBeforeSettings: () => host.getRouteBeforeSettings(),
    getSettingsOverGate: () => host.getSettingsOverGate(),
    setSettingsOverGate: (value) => host.setSettingsOverGate(value),
    setSettingsSection: (section) => host.setSettingsSection(section),
    getHeldTaskId: () => host.getHeldTaskId(),
    getIncomingTaskLinkId: () => host.getIncomingTaskLinkId(),
    navigateToSettings: () => host.navigateToSettings(),
  }
}
