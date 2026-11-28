import type { TaskId, WorkflowId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import type { AppRoute } from './appState'
import * as parallelNav from './appSessionParallel'
import {
  gateNavHostFromBindings,
  type GateNavHost,
} from './appSessionGateNav'

export type AppNavHostSource = {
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

export function appNavHost(source: AppNavHostSource): GateNavHost {
  return gateNavHostFromBindings(source)
}
