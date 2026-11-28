import type { TaskId, WorkflowId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import type { ChildStartFlags } from './appChildSessionStart'
import type { AppRoute, AppScreenState } from './appState'
import { emitAppSession } from './appSessionEmit'
import type { GateNavHost } from './appSessionGateNav'
import { appNavHost } from './appSessionNavHost'
import type { AppNavContext } from './appSessionParallel'

export type AppSessionHostSource = {
  readonly children: AppChildSessions
  readonly nav: AppNavContext
  readonly listeners: Set<(state: AppScreenState) => void>
  /** Always read live flags — `start()` / `dispose()` replace the object. */
  getChildStarts(): ChildStartFlags
  getRoute(): AppRoute
  setRouteField(route: AppRoute): void
  getHeldTaskId(): TaskId | null
  setHeldTaskId(id: TaskId | null): void
  getIncomingTaskLinkId(): TaskId | null
  setIncomingTaskLinkId(id: TaskId | null): void
  gateBlocksWork(): boolean
  setRoute(route: AppRoute): void
  /** Live session emit — never close over a frozen hostSource. */
  emit(): void
  buildSnapshot(): AppScreenState
  setSnapshot(snapshot: AppScreenState): void
  /** Live field — nested emit must not leave outer listeners on a stale copy. */
  getSnapshot(): AppScreenState
  openWorkflowRunSuper(id: WorkflowId): void
  openWorkflowEditorSuper(id: WorkflowId): void
}

export function appSessionNavHost(source: AppSessionHostSource): GateNavHost {
  return appNavHost({
    children: source.children,
    nav: source.nav,
    getRoute: () => source.getRoute(),
    setRouteField: (route) => source.setRouteField(route),
    getHeldTaskId: () => source.getHeldTaskId(),
    setHeldTaskId: (id) => source.setHeldTaskId(id),
    getIncomingTaskLinkId: () => source.getIncomingTaskLinkId(),
    setIncomingTaskLinkId: (id) => source.setIncomingTaskLinkId(id),
    gateBlocksWork: () => source.gateBlocksWork(),
    setRoute: (route) => source.setRoute(route),
    // Must call the session emit so childStarts is read live after start().
    emit: () => source.emit(),
    openWorkflowRunSuper: (id) => source.openWorkflowRunSuper(id),
    openWorkflowEditorSuper: (id) => source.openWorkflowEditorSuper(id),
  })
}

export function emitFromSource(source: AppSessionHostSource): void {
  emitAppSession({
    children: source.children,
    getChildStarts: () => source.getChildStarts(),
    nav: source.nav,
    getHeldTaskId: () => source.getHeldTaskId(),
    setHeldTaskId: (id) => source.setHeldTaskId(id),
    getIncomingTaskLinkId: () => source.getIncomingTaskLinkId(),
    setIncomingTaskLinkId: (id) => source.setIncomingTaskLinkId(id),
    setSnapshot: (snapshot) => source.setSnapshot(snapshot),
    buildSnapshot: () => source.buildSnapshot(),
    notify: () => {
      for (const listener of source.listeners) listener(source.getSnapshot())
    },
  })
}
