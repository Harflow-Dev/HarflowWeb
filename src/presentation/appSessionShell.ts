import type { TaskId, WorkflowId } from '../model'
import {
  buildAppSnapshot,
  type AppChildSessions,
} from './appChildSessions'
import {
  initialChildStartFlags,
  type ChildStartFlags,
} from './appChildSessionStart'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import type { GatePolicyInput } from './appSessionGatePolicy'
import {
  routeWorkBlocked,
  settingsBlocked,
  settingsOpenBlocked,
} from './appSessionGatePolicy'
import { runtimeGateBlocksWork } from './appSessionRuntimeGate'
import { buildAppSessionHostSource } from './appSessionHostSource'
import type { AppSessionHostSource } from './appSessionHosts'
import type { AppNavContext } from './appSessionParallel'
import {
  settingsOverGateHostFrom,
  nextRouteBeforeSettings,
  type SettingsOverGateHost,
} from './appSessionSettingsOverGate'
import { storeGateShows } from './storeGate'

export type AppSessionShell = {
  route: AppRoute
  routeBeforeSettings: AppRoute
  settingsSection: SettingsSection
  settingsOverGate: boolean
  previousStoreGateShows: boolean
  reconcileGeneration: number
  heldTaskId: TaskId | null
  incomingTaskLinkId: TaskId | null
  childStarts: ChildStartFlags
  snapshot: AppScreenState
  readonly children: AppChildSessions
  readonly nav: AppNavContext
  readonly listeners: Set<(state: AppScreenState) => void>
}

export function createAppSessionShell(
  children: AppChildSessions,
  nav: AppNavContext,
  listeners: Set<(state: AppScreenState) => void>,
): AppSessionShell {
  return {
    route: 'new-task',
    routeBeforeSettings: 'new-task',
    settingsSection: 'general',
    settingsOverGate: false,
    previousStoreGateShows: false,
    reconcileGeneration: 0,
    heldTaskId: null,
    incomingTaskLinkId: null,
    childStarts: initialChildStartFlags(),
    snapshot: buildAppSnapshot('new-task', 'general', children, false),
    children,
    nav,
    listeners,
  }
}

export function shellPolicyInput(shell: AppSessionShell): GatePolicyInput {
  return {
    runtime: shell.children.runtimeGate.getState(),
    store: shell.children.taskStore.getState(),
  }
}

export function shellRouteWorkBlocked(shell: AppSessionShell): boolean {
  return routeWorkBlocked(shellPolicyInput(shell))
}

export function shellSettingsBlocked(shell: AppSessionShell): boolean {
  return settingsBlocked(shellPolicyInput(shell))
}

export function shellSettingsOpenBlocked(shell: AppSessionShell): boolean {
  return settingsOpenBlocked(shellPolicyInput(shell))
}

export function shellRuntimeGateShowing(shell: AppSessionShell): boolean {
  return runtimeGateBlocksWork(shell.children.runtimeGate.getState())
}

export function shellStoreGateShowing(shell: AppSessionShell): boolean {
  return storeGateShows(
    shell.children.runtimeGate.getState(),
    shell.children.taskStore.getState(),
  )
}

export function shellSetRoute(shell: AppSessionShell, next: AppRoute): void {
  shell.routeBeforeSettings = nextRouteBeforeSettings(
    shell.route,
    next,
    shell.routeBeforeSettings,
  )
  if (shell.route === 'task' && next !== 'task') {
    shell.children.task.clearCommandChrome()
  }
  if (shell.route === 'needs-you' && next !== 'needs-you') {
    shell.children.needsYou.leave()
  }
  shell.route = next
}

export function shellBuildSnapshot(shell: AppSessionShell): AppScreenState {
  return buildAppSnapshot(
    shell.route,
    shell.settingsSection,
    shell.children,
    shell.settingsOverGate,
  )
}

export function shellSettingsOverHost(
  shell: AppSessionShell,
  navigateToSettings: () => void,
  emit: () => void,
): SettingsOverGateHost {
  return settingsOverGateHostFrom({
    getRoute: () => shell.route,
    setRouteDirect: (route) => {
      shell.route = route
    },
    getRouteBeforeSettings: () => shell.routeBeforeSettings,
    getSettingsOverGate: () => shell.settingsOverGate,
    setSettingsOverGate: (value) => {
      shell.settingsOverGate = value
    },
    setSettingsSection: (section) => {
      shell.settingsSection = section
    },
    getHeldTaskId: () => shell.heldTaskId,
    getIncomingTaskLinkId: () => shell.incomingTaskLinkId,
    navigateToSettings,
    emit,
  })
}

export function shellHostSource(
  shell: AppSessionShell,
  navigateToSettings: () => void,
  emit: () => void,
  openWorkflowRunSuper: (id: WorkflowId) => void,
  openWorkflowEditorSuper: (id: WorkflowId) => void,
): AppSessionHostSource {
  return buildAppSessionHostSource({
    ...shellIdentityFields(shell),
    ...shellLinkFields(shell),
    ...shellOverlayFields(shell, navigateToSettings),
    ...shellSnapshotFields(shell, emit),
    openWorkflowRunSuper,
    openWorkflowEditorSuper,
  })
}

function shellIdentityFields(shell: AppSessionShell) {
  return {
    children: shell.children,
    nav: shell.nav,
    listeners: shell.listeners,
    getChildStarts: () => shell.childStarts,
    getRoute: () => shell.route,
    setRoute: (route: AppRoute) => shellSetRoute(shell, route),
    setRouteDirect: (route: AppRoute) => {
      shell.route = route
    },
    getRouteBeforeSettings: () => shell.routeBeforeSettings,
    routeWorkBlocked: () => shellRouteWorkBlocked(shell),
  }
}

function shellLinkFields(shell: AppSessionShell) {
  return {
    getHeldTaskId: () => shell.heldTaskId,
    setHeldTaskId: (id: TaskId | null) => {
      shell.heldTaskId = id
    },
    getIncomingTaskLinkId: () => shell.incomingTaskLinkId,
    setIncomingTaskLinkId: (id: TaskId | null) => {
      shell.incomingTaskLinkId = id
    },
    bumpReconcileGeneration: () => {
      shell.reconcileGeneration += 1
      return shell.reconcileGeneration
    },
    getReconcileGeneration: () => shell.reconcileGeneration,
  }
}

function shellOverlayFields(
  shell: AppSessionShell,
  navigateToSettings: () => void,
) {
  return {
    getSettingsOverGate: () => shell.settingsOverGate,
    setSettingsOverGate: (value: boolean) => {
      shell.settingsOverGate = value
    },
    setSettingsSection: (section: SettingsSection) => {
      shell.settingsSection = section
    },
    navigateToSettings,
    getPreviousStoreGateShows: () => shell.previousStoreGateShows,
    setPreviousStoreGateShows: (value: boolean) => {
      shell.previousStoreGateShows = value
    },
  }
}

function shellSnapshotFields(shell: AppSessionShell, emit: () => void) {
  return {
    buildSnapshot: () => shellBuildSnapshot(shell),
    getSnapshot: () => shell.snapshot,
    setSnapshot: (snapshot: AppScreenState) => {
      shell.snapshot = snapshot
    },
    emit,
  }
}
