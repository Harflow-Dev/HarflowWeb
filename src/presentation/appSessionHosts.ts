import type { TaskId, WorkflowId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import type { ChildStartFlags } from './appChildSessionStart'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import { emitAppSession } from './appSessionEmit'
import type { GateNavHost } from './appSessionGateNav'
import { appNavHost } from './appSessionNavHost'
import type { AppNavContext } from './appSessionParallel'

export type AppSessionHostSource = {
  readonly children: AppChildSessions
  readonly nav: AppNavContext
  readonly listeners: Set<(state: AppScreenState) => void>
  getChildStarts(): ChildStartFlags
  getRoute(): AppRoute
  setRouteField(route: AppRoute): void
  getHeldTaskId(): TaskId | null
  setHeldTaskId(id: TaskId | null): void
  getIncomingTaskLinkId(): TaskId | null
  setIncomingTaskLinkId(id: TaskId | null): void
  gateBlocksWork(): boolean
  bumpReconcileGeneration(): number
  getReconcileGeneration(): number
  getSettingsOverGate(): boolean
  setSettingsOverGate(value: boolean): void
  setRouteDirect(route: AppRoute): void
  getRouteBeforeSettings(): AppRoute
  setSettingsSection(section: SettingsSection): void
  navigateToSettings(): void
  getPreviousStoreGateShows(): boolean
  setPreviousStoreGateShows(value: boolean): void
  setRoute(route: AppRoute): void
  emit(): void
  buildSnapshot(): AppScreenState
  setSnapshot(snapshot: AppScreenState): void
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
    bumpReconcileGeneration: () => source.bumpReconcileGeneration(),
    getReconcileGeneration: () => source.getReconcileGeneration(),
    getSettingsOverGate: () => source.getSettingsOverGate(),
    setSettingsOverGate: (value) => source.setSettingsOverGate(value),
    getRoute: () => source.getRoute(),
    setRouteDirect: (route) => source.setRouteDirect(route),
    getRouteBeforeSettings: () => source.getRouteBeforeSettings(),
    setSettingsSection: (section) => source.setSettingsSection(section),
    navigateToSettings: () => source.navigateToSettings(),
    getPreviousStoreGateShows: () => source.getPreviousStoreGateShows(),
    setPreviousStoreGateShows: (value) =>
      source.setPreviousStoreGateShows(value),
    setSnapshot: (snapshot) => source.setSnapshot(snapshot),
    buildSnapshot: () => source.buildSnapshot(),
    notify: () => {
      for (const listener of source.listeners) listener(source.getSnapshot())
    },
  })
}
