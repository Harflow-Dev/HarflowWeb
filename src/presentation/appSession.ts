import type {
  ParallelGroupId,
  PendingLaunchId,
  RuntimeGateAction,
  StatisticsRangeId,
  TaskId,
  WorkflowId,
  WorkflowRunId,
} from '../model'
import {
  createAppChildSessions,
  disposeAppChildSessions,
  subscribeAppChildSessions,
  type AppSessionDeps,
} from './appChildSessions'
import {
  initialChildStartFlags,
  startRuntimeGateSession,
} from './appChildSessionStart'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import type { HarnessesChromeSeed } from './harnessesState'
import {
  markAppSessionStarted,
  markAppSessionStopped,
} from './appSessionEmit'
import { armChildrenForGateStart } from './appSessionRouting'
import {
  appSessionNavHost,
  emitFromSource,
} from './appSessionHosts'
import * as parallelNav from './appSessionParallel'
import { AppSessionCollaborators } from './appSessionCollaborators'
import {
  gateNavigate,
  gateOpenParallelGroup,
  gateOpenPendingLaunch,
  gateOpenPendingLaunches,
  gateOpenTask,
  gateOpenWorkflowEditor,
  gateOpenWorkflowExecution,
  gateOpenWorkflowRun,
} from './appSessionGateNav'
import type { TaskOpenSource } from './appSessionOpens'
import { runPolicySidebarRetry } from './appSessionGatePolicy'
import {
  closeSettingsOverGate,
  openSettingsOverGate,
} from './appSessionSettingsOverGate'
import { dispatchRuntimeGateAction } from './appSessionSidebarRetry'
import {
  gatedCancelTaskQueuedMessage,
  gatedLoadTaskEarlierEvents,
  gatedReadTaskArtifacts,
  gatedRefreshTaskApproval,
  gatedRespondTaskApproval,
  gatedRevealTaskEventsFacts,
  gatedSelectTaskChangedEntry,
  gatedSelectTaskChangesTurn,
  gatedSetPendingLaunchStopConfirm,
  gatedSetTaskChangesPaneOpen,
  gatedSetTaskPaneTab,
  gatedSubmit,
  unlessRouteWorkBlocked,
  type RouteWorkGateDelegates,
} from './appSessionGatedActions'
import { appSessionNewTaskSurface } from './appSessionNewTaskSurface'
import { appSessionTaskChrome } from './appSessionTaskChrome'
import { appSessionSurfaces } from './appSessionSurfaces'
import {
  createAppSessionShell,
  shellHostSource,
  shellPolicyInput,
  shellRouteWorkBlocked,
  shellRuntimeGateShowing,
  shellSetRoute,
  shellSettingsBlocked,
  shellSettingsOpenBlocked,
  shellSettingsOverHost,
  shellStoreGateShowing,
  type AppSessionShell,
} from './appSessionShell'

export type AppListener = (state: AppScreenState) => void

/**
 * App shell session: owns child lifetimes + route. Navigating does not dispose
 * children, so drafts, range selection, task identity, Settings section,
 * appearance, and in-flight launches survive.
 */
export class AppSession extends AppSessionCollaborators {
  private readonly shell: AppSessionShell

  constructor(deps: AppSessionDeps) {
    const children = createAppChildSessions(deps)
    let emit: () => void = () => undefined
    const routeHolder: { setRoute: (route: AppRoute) => void } = {
      setRoute: () => undefined,
    }
    const nav: parallelNav.AppNavContext = {
      children,
      setRoute: (route) => {
        routeHolder.setRoute(route)
      },
      emit: () => emit(),
    }
    super(
      appSessionTaskChrome(children, () => emit()),
      appSessionSurfaces(
        children,
        nav,
        (route) => routeHolder.setRoute(route),
        () => emit(),
      ),
      appSessionNewTaskSurface(children),
    )
    const listeners = new Set<AppListener>()
    this.shell = createAppSessionShell(children, nav, listeners)
    routeHolder.setRoute = (route) => shellSetRoute(this.shell, route)
    emit = () => this.emit()
    subscribeAppChildSessions(children, () => this.emit())
  }

  subscribe(listener: AppListener): () => void {
    this.shell.listeners.add(listener)
    listener(this.shell.snapshot)
    return () => {
      this.shell.listeners.delete(listener)
    }
  }

  getState(): AppScreenState {
    return this.shell.snapshot
  }

  /** @internal Wiring for presenter bindings in this package. */
  presenterNav(): parallelNav.AppNavContext {
    return this.shell.nav
  }

  start(): void {
    markAppSessionStarted(this.shell.children)
    this.shell.childStarts = initialChildStartFlags()
    startRuntimeGateSession(this.shell.children)
    this.shell.heldTaskId = armChildrenForGateStart(
      this.shell.children,
      this.shell.heldTaskId,
    )
    this.emit()
  }

  dispose(): void {
    markAppSessionStopped(this.shell.children)
    this.shell.childStarts = initialChildStartFlags()
    this.shell.settingsOverGate = false
    this.shell.previousStoreGateShows = false
    this.shell.routeBeforeSettings = 'new-task'
    disposeAppChildSessions(this.shell.children)
  }

  navigate(route: AppRoute): void {
    if (this.shell.settingsOverGate && route !== 'settings') {
      this.closeSettingsOverGate()
      return
    }
    if (
      shellRouteWorkBlocked(this.shell) &&
      route === 'settings' &&
      (shellRuntimeGateShowing(this.shell) ||
        shellStoreGateShowing(this.shell))
    ) {
      this.openSettingsOverGate()
      return
    }
    gateNavigate(this.navHost(), route)
  }

  /**
   * Settings over a gate: the store gate, or a runtime gate with an approved
   * Settings row (Design `461e10c`). Otherwise ordinary navigation.
   */
  openSettingsOverGate(section?: SettingsSection): void {
    if (shellSettingsOpenBlocked(this.shell)) return
    if (
      !shellRuntimeGateShowing(this.shell) &&
      !shellStoreGateShowing(this.shell)
    ) {
      const changed =
        section !== undefined && section !== this.shell.settingsSection
      if (section !== undefined) this.shell.settingsSection = section
      gateNavigate(this.navHost(), 'settings')
      // Already on Settings: navigation emits nothing, the section did change.
      if (changed) this.emit()
      return
    }
    openSettingsOverGate(this.settingsOverHost(), section)
  }

  closeSettingsOverGate(): void {
    closeSettingsOverGate(this.settingsOverHost())
  }

  inspectTaskStore(): void {
    if (shellSettingsBlocked(this.shell)) return
    this.shell.children.taskStore.inspect()
  }

  openWorkflowExecution(id: WorkflowRunId): void {
    gateOpenWorkflowExecution(this.navHost(), id)
  }

  openTask(taskId: TaskId, source: TaskOpenSource = 'link'): void {
    if (this.shell.settingsOverGate && source === 'sidebar') {
      this.closeSettingsOverGate()
      return
    }
    gateOpenTask(this.navHost(), taskId, source)
  }

  override openParallelGroup(id: ParallelGroupId): void {
    gateOpenParallelGroup(this.navHost(), id)
  }

  override openPendingLaunches(): void {
    gateOpenPendingLaunches(this.navHost())
  }

  override openPendingLaunch(id: PendingLaunchId): void {
    gateOpenPendingLaunch(this.navHost(), id)
  }

  override openWorkflowRun(id: WorkflowId): void {
    gateOpenWorkflowRun(this.navHost(), id)
  }

  override openWorkflowEditor(id: WorkflowId): void {
    gateOpenWorkflowEditor(this.navHost(), id)
  }

  selectStatisticsRange(range: StatisticsRangeId): void {
    unlessRouteWorkBlocked(shellPolicyInput(this.shell), () =>
      this.shell.children.statistics.selectRange(range),
    )
  }

  retryResources(): void {
    unlessRouteWorkBlocked(shellPolicyInput(this.shell), () =>
      this.shell.children.resources.retry(),
    )
  }

  retryStatistics(): void {
    unlessRouteWorkBlocked(shellPolicyInput(this.shell), () =>
      this.shell.children.statistics.retry(),
    )
  }

  runRuntimeGateAction(action: RuntimeGateAction | 'recheck'): void {
    dispatchRuntimeGateAction(this.shell.children.runtimeGate, action)
  }

  retryWorkRefresh(): void {
    runPolicySidebarRetry(shellPolicyInput(this.shell), () =>
      this.newTaskSurface.retryWorkRefresh(),
    )
  }

  selectSettingsSection(section: SettingsSection): void {
    if (shellSettingsOpenBlocked(this.shell)) return
    if (this.shell.settingsSection === section) return
    this.shell.settingsSection = section
    this.emit()
  }

  setExpandedHarness(id: string | null): void {
    if (shellSettingsBlocked(this.shell)) return
    this.shell.children.harnesses.setExpandedId(id)
  }

  closeHarnessDialog(): void {
    this.shell.children.harnesses.closeDialog()
  }

  applyHarnessesChrome(seed: HarnessesChromeSeed): void {
    if (shellSettingsBlocked(this.shell)) return
    this.shell.children.harnesses.applyChrome(seed)
  }

  override submit(): void {
    gatedSubmit(this.routeWorkDelegates())
  }

  override retryOlderRecentWork(): void {
    runPolicySidebarRetry(shellPolicyInput(this.shell), () =>
      super.retryOlderRecentWork(),
    )
  }

  override setTaskChangesPaneOpen(open: boolean): void {
    gatedSetTaskChangesPaneOpen(this.routeWorkDelegates(), open)
  }

  override setTaskPaneTab(tab: 'changes' | 'events' | 'artifacts'): void {
    gatedSetTaskPaneTab(this.routeWorkDelegates(), tab)
  }

  override selectTaskChangedEntry(
    entry: import('../model').TaskChangesEntryRef,
  ): void {
    gatedSelectTaskChangedEntry(this.routeWorkDelegates(), entry)
  }

  override selectTaskChangesTurn(taskId: TaskId): void {
    gatedSelectTaskChangesTurn(this.routeWorkDelegates(), taskId)
  }

  override respondTaskApproval(
    decision: import('../model').ApprovalDecision,
  ): void {
    gatedRespondTaskApproval(this.routeWorkDelegates(), decision)
  }

  override refreshTaskApproval(): void {
    gatedRefreshTaskApproval(this.routeWorkDelegates())
  }

  override cancelTaskQueuedMessage(messageId: string): boolean {
    return gatedCancelTaskQueuedMessage(this.routeWorkDelegates(), messageId)
  }

  override setPendingLaunchStopConfirm(open: boolean): void {
    gatedSetPendingLaunchStopConfirm(this.routeWorkDelegates(), open)
  }

  override revealTaskEventsFacts(
    group: import('./taskTopbarChips').EventsFactsRevealId,
    options?: { readonly moveFocus?: boolean },
  ): void {
    gatedRevealTaskEventsFacts(this.routeWorkDelegates(), group, options)
  }

  override loadTaskEarlierEvents(): void {
    gatedLoadTaskEarlierEvents(this.routeWorkDelegates())
  }

  override readTaskArtifacts(mode: 'first' | 'more'): void {
    gatedReadTaskArtifacts(this.routeWorkDelegates(), mode)
  }

  private routeWorkDelegates(): RouteWorkGateDelegates {
    return {
      policyInput: () => shellPolicyInput(this.shell),
      submitSuper: () => super.submit(),
      setTaskChangesPaneOpenSuper: (open) =>
        super.setTaskChangesPaneOpen(open),
      setTaskPaneTabSuper: (tab) => super.setTaskPaneTab(tab),
      selectTaskChangedEntrySuper: (entry) =>
        super.selectTaskChangedEntry(entry),
      selectTaskChangesTurnSuper: (taskId) =>
        super.selectTaskChangesTurn(taskId),
      respondTaskApprovalSuper: (decision) =>
        super.respondTaskApproval(decision),
      refreshTaskApprovalSuper: () => super.refreshTaskApproval(),
      cancelTaskQueuedMessageSuper: (messageId) =>
        super.cancelTaskQueuedMessage(messageId),
      setPendingLaunchStopConfirmSuper: (open) =>
        super.setPendingLaunchStopConfirm(open),
      revealTaskEventsFactsSuper: (group, options) =>
        super.revealTaskEventsFacts(group, options),
      loadTaskEarlierEventsSuper: () => super.loadTaskEarlierEvents(),
      readTaskArtifactsSuper: (mode) => super.readTaskArtifacts(mode),
    }
  }

  private settingsOverHost() {
    return shellSettingsOverHost(
      this.shell,
      () => gateNavigate(this.navHost(), 'settings'),
      () => this.emit(),
    )
  }

  private hostSource() {
    return shellHostSource(
      this.shell,
      () => gateNavigate(this.navHost(), 'settings'),
      () => this.emit(),
      (id) => super.openWorkflowRun(id),
      (id) => super.openWorkflowEditor(id),
    )
  }

  private navHost() {
    return appSessionNavHost(this.hostSource())
  }

  private emit(): void {
    emitFromSource(this.hostSource())
  }
}
