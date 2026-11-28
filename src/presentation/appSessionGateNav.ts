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
  gateBlocksWork(): boolean
  setRoute(route: AppRoute): void
  emit(): void
  openWorkflowRunSuper(id: WorkflowId): void
  openWorkflowEditorSuper(id: WorkflowId): void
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
  if (host.gateBlocksWork()) {
    if (!isDeepLinkHeldGate(host.children.runtimeGate.getState().load)) return
    host.heldTaskId = taskId
    host.children.task.holdSelection(taskId)
    host.emit()
    return
  }
  host.heldTaskId = null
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
