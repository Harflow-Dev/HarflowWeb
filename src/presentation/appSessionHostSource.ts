import type { TaskId, WorkflowId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import type { ChildStartFlags } from './appChildSessionStart'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import type { AppSessionHostSource } from './appSessionHosts'
import type { AppNavContext } from './appSessionParallel'

export type AppSessionFields = {
  children: AppChildSessions
  nav: AppNavContext
  listeners: Set<(state: AppScreenState) => void>
  getChildStarts(): ChildStartFlags
  getRoute(): AppRoute
  setRoute(route: AppRoute): void
  setRouteDirect(route: AppRoute): void
  getRouteBeforeSettings(): AppRoute
  getHeldTaskId(): TaskId | null
  setHeldTaskId(id: TaskId | null): void
  getIncomingTaskLinkId(): TaskId | null
  setIncomingTaskLinkId(id: TaskId | null): void
  routeWorkBlocked(): boolean
  bumpReconcileGeneration(): number
  getReconcileGeneration(): number
  getSettingsOverGate(): boolean
  setSettingsOverGate(value: boolean): void
  setSettingsSection(section: SettingsSection): void
  navigateToSettings(): void
  getPreviousStoreGateShows(): boolean
  setPreviousStoreGateShows(value: boolean): void
  buildSnapshot(): AppScreenState
  getSnapshot(): AppScreenState
  setSnapshot(snapshot: AppScreenState): void
  emit(): void
  openWorkflowRunSuper(id: WorkflowId): void
  openWorkflowEditorSuper(id: WorkflowId): void
}

export function buildAppSessionHostSource(
  fields: AppSessionFields,
): AppSessionHostSource {
  return {
    children: fields.children,
    nav: fields.nav,
    listeners: fields.listeners,
    getChildStarts: () => fields.getChildStarts(),
    getRoute: () => fields.getRoute(),
    setRouteField: (route) => fields.setRoute(route),
    getHeldTaskId: () => fields.getHeldTaskId(),
    setHeldTaskId: (id) => fields.setHeldTaskId(id),
    getIncomingTaskLinkId: () => fields.getIncomingTaskLinkId(),
    setIncomingTaskLinkId: (id) => fields.setIncomingTaskLinkId(id),
    gateBlocksWork: () => fields.routeWorkBlocked(),
    bumpReconcileGeneration: () => fields.bumpReconcileGeneration(),
    getReconcileGeneration: () => fields.getReconcileGeneration(),
    getSettingsOverGate: () => fields.getSettingsOverGate(),
    setSettingsOverGate: (value) => fields.setSettingsOverGate(value),
    setRouteDirect: (route) => fields.setRouteDirect(route),
    getRouteBeforeSettings: () => fields.getRouteBeforeSettings(),
    setSettingsSection: (section) => fields.setSettingsSection(section),
    navigateToSettings: () => fields.navigateToSettings(),
    getPreviousStoreGateShows: () => fields.getPreviousStoreGateShows(),
    setPreviousStoreGateShows: (value) =>
      fields.setPreviousStoreGateShows(value),
    setRoute: (route) => fields.setRoute(route),
    emit: () => fields.emit(),
    buildSnapshot: () => fields.buildSnapshot(),
    setSnapshot: (snapshot) => fields.setSnapshot(snapshot),
    getSnapshot: () => fields.getSnapshot(),
    openWorkflowRunSuper: (id) => fields.openWorkflowRunSuper(id),
    openWorkflowEditorSuper: (id) => fields.openWorkflowEditorSuper(id),
  }
}
