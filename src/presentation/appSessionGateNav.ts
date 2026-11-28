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

export type TaskOpenSource = 'link' | 'sidebar'

export type GateNavHost = {
  readonly children: AppChildSessions
  readonly nav: parallelNav.AppNavContext
  route: AppRoute
  heldTaskId: TaskId | null
  /** Incoming task link retained across every non-ready gate. */
  incomingTaskLinkId: TaskId | null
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
  getIncomingTaskLinkId(): TaskId | null
  setIncomingTaskLinkId(id: TaskId | null): void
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
    get incomingTaskLinkId() {
      return b.getIncomingTaskLinkId()
    },
    set incomingTaskLinkId(value: TaskId | null) {
      b.setIncomingTaskLinkId(value)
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

/**
 * Open a task. Sidebar clicks are ignored under a gate. Incoming links
 * (harflow://task/… and seed openTaskId) are retained across every non-ready
 * state and open once ready.
 */
export function gateOpenTask(
  host: GateNavHost,
  taskId: TaskId,
  source: TaskOpenSource = 'link',
): void {
  if (host.gateBlocksWork()) {
    if (source === 'sidebar') return
    host.incomingTaskLinkId = taskId
    const load = host.children.runtimeGate.getState().load
    if (isDeepLinkHeldGate(load)) {
      host.heldTaskId = taskId
      host.children.task.holdSelection(taskId)
      host.emit()
    }
    return
  }
  host.heldTaskId = null
  host.incomingTaskLinkId = null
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
