import type {
  ParallelGroupId,
  PendingLaunchId,
  TaskId,
  WorkflowId,
  WorkflowRunId,
} from '../model'
import {
  closeParallelGroup,
  closePendingLaunches,
  navigationUpdatesRoute,
} from './appNavigation'
import type { AppChildSessions } from './appChildSessions'
import type { AppRoute } from './appState'
import * as parallelNav from './appSessionParallel'
import { isDeepLinkHeldGate } from './appSessionRuntimeGate'

export type GateNavHost = {
  readonly children: AppChildSessions
  readonly nav: parallelNav.AppNavContext
  route: AppRoute
  heldTaskId: TaskId | null
  /** openTask deferred while the gate observation is still loading. */
  deferredOpenTaskId: TaskId | null
  gateBlocksWork(): boolean
  setRoute(route: AppRoute): void
  emit(): void
  openWorkflowRunSuper(id: WorkflowId): void
  openWorkflowEditorSuper(id: WorkflowId): void
}

/** Bindings AppSession passes without aliasing `this`. */
export type GateNavBindings = {
  readonly children: AppChildSessions
  readonly nav: parallelNav.AppNavContext
  getRoute(): AppRoute
  setRouteField(route: AppRoute): void
  getHeldTaskId(): TaskId | null
  setHeldTaskId(id: TaskId | null): void
  getDeferredOpenTaskId(): TaskId | null
  setDeferredOpenTaskId(id: TaskId | null): void
  gateBlocksWork(): boolean
  setRoute(route: AppRoute): void
  emit(): void
  openWorkflowRunSuper(id: WorkflowId): void
  openWorkflowEditorSuper(id: WorkflowId): void
}

export function gateNavHostFromBindings(b: GateNavBindings): GateNavHost {
  return {
    children: b.children,
    nav: b.nav,
    get route() {
      return b.getRoute()
    },
    set route(value: AppRoute) {
      b.setRouteField(value)
    },
    get heldTaskId() {
      return b.getHeldTaskId()
    },
    set heldTaskId(value: TaskId | null) {
      b.setHeldTaskId(value)
    },
    get deferredOpenTaskId() {
      return b.getDeferredOpenTaskId()
    },
    set deferredOpenTaskId(value: TaskId | null) {
      b.setDeferredOpenTaskId(value)
    },
    gateBlocksWork: () => b.gateBlocksWork(),
    setRoute: (route) => b.setRoute(route),
    emit: () => b.emit(),
    openWorkflowRunSuper: (id) => b.openWorkflowRunSuper(id),
    openWorkflowEditorSuper: (id) => b.openWorkflowEditorSuper(id),
  }
}

export function gateNavigate(host: GateNavHost, route: AppRoute): void {
  if (host.gateBlocksWork()) return
  if (route === 'pending-launches' && host.route === 'pending-launches') {
    host.children.pendingLaunches.openInventory()
    host.emit()
    return
  }
  const update = navigationUpdatesRoute(
    host.route,
    route,
    host.children.workflowExecution,
    host.children.parallelGroup,
    host.children.pendingLaunches,
  )
  if (!update) return
  host.setRoute(route)
  if (route === 'pending-launches') {
    host.children.pendingLaunches.openInventory()
  }
  host.emit()
}

export function gateOpenWorkflowExecution(
  host: GateNavHost,
  id: WorkflowRunId,
): void {
  if (host.gateBlocksWork()) return
  closeParallelGroup(host.children.parallelGroup)
  closePendingLaunches(host.children.pendingLaunches)
  host.setRoute('workflows')
  host.children.workflowExecution.open(id)
  host.emit()
}

export function gateOpenTask(host: GateNavHost, taskId: TaskId): void {
  const load = host.children.runtimeGate.getState().load
  // Bootstrap loading: remember the open and apply when ready (not a real gate).
  if (load.kind === 'loading') {
    host.deferredOpenTaskId = taskId
    return
  }
  if (host.gateBlocksWork()) {
    if (!isDeepLinkHeldGate(load)) return
    host.heldTaskId = taskId
    host.deferredOpenTaskId = null
    host.children.task.holdSelection(taskId)
    host.emit()
    return
  }
  host.heldTaskId = null
  host.deferredOpenTaskId = null
  parallelNav.openTask(host.nav, taskId)
}

export function gateOpenParallelGroup(
  host: GateNavHost,
  id: ParallelGroupId,
): void {
  if (host.gateBlocksWork()) return
  parallelNav.openParallelGroup(host.nav, id)
}

export function gateOpenPendingLaunches(host: GateNavHost): void {
  if (host.gateBlocksWork()) return
  parallelNav.openPendingLaunches(host.nav)
}

export function gateOpenPendingLaunch(
  host: GateNavHost,
  id: PendingLaunchId,
): void {
  if (host.gateBlocksWork()) return
  parallelNav.openPendingLaunch(host.nav, id)
}

export function gateOpenWorkflowRun(host: GateNavHost, id: WorkflowId): void {
  if (host.gateBlocksWork()) return
  host.openWorkflowRunSuper(id)
}

export function gateOpenWorkflowEditor(
  host: GateNavHost,
  id: WorkflowId,
): void {
  if (host.gateBlocksWork()) return
  host.openWorkflowEditorSuper(id)
}
