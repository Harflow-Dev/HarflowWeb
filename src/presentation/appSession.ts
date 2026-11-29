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
  buildAppSnapshot,
  createAppChildSessions,
  disposeAppChildSessions,
  subscribeAppChildSessions,
  type AppSessionDeps,
} from './appChildSessions'
import {
  initialChildStartFlags,
  startRuntimeGateSession,
  type ChildStartFlags,
} from './appChildSessionStart'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import { armChildrenForGateStart } from './appSessionRouting'
import {
  appSessionNavHost,
  emitFromSource,
  type AppSessionHostSource,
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
import { runtimeGateBlocksWork } from './appSessionRuntimeGate'
import {
  dispatchRuntimeGateAction,
  runGatedSidebarRetry,
} from './appSessionSidebarRetry'
import { appSessionNewTaskSurface } from './appSessionNewTaskSurface'
import { appSessionTaskChrome } from './appSessionTaskChrome'
import { appSessionSurfaces } from './appSessionSurfaces'

export type AppListener = (state: AppScreenState) => void

/**
 * App shell session: owns child lifetimes + route. Navigating does not dispose
 * children, so drafts, range selection, task identity, Settings section,
 * appearance, and in-flight launches survive.
 */
export class AppSession extends AppSessionCollaborators {
  private route: AppRoute = 'new-task'
  private readonly children: ReturnType<typeof createAppChildSessions>
  private readonly nav: parallelNav.AppNavContext
  private settingsSection: SettingsSection = 'general'
  private readonly listeners = new Set<AppListener>()
  private snapshot: AppScreenState
  private heldTaskId: TaskId | null = null
  private incomingTaskLinkId: TaskId | null = null
  private childStarts: ChildStartFlags = initialChildStartFlags()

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
    this.children = children
    this.nav = nav
    this.snapshot = this.buildSnapshot()
    routeHolder.setRoute = (route) => this.setRoute(route)
    emit = () => this.emit()
    subscribeAppChildSessions(this.children, () => this.emit())
  }

  subscribe(listener: AppListener): () => void {
    this.listeners.add(listener)
    listener(this.snapshot)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): AppScreenState {
    return this.snapshot
  }

  /** @internal Wiring for presenter bindings in this package. */
  presenterNav(): parallelNav.AppNavContext {
    return this.nav
  }

  start(): void {
    this.childStarts = initialChildStartFlags()
    startRuntimeGateSession(this.children)
    // Route surfaces wait on observationConfirmed; identical retained ready
    // still reconciles on false→true via emit.
    this.heldTaskId = armChildrenForGateStart(
      this.children,
      this.childStarts,
      this.heldTaskId,
    )
  }

  dispose(): void {
    this.childStarts = initialChildStartFlags()
    disposeAppChildSessions(this.children)
  }

  navigate(route: AppRoute): void {
    gateNavigate(this.navHost(), route)
  }

  openWorkflowExecution(id: WorkflowRunId): void {
    gateOpenWorkflowExecution(this.navHost(), id)
  }

  openTask(taskId: TaskId, source: TaskOpenSource = 'link'): void {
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
    if (this.gateBlocksWork()) return
    this.children.statistics.selectRange(range)
  }

  retryResources(): void {
    if (this.gateBlocksWork()) return
    this.children.resources.retry()
  }

  retryStatistics(): void {
    if (this.gateBlocksWork()) return
    this.children.statistics.retry()
  }

  runRuntimeGateAction(action: RuntimeGateAction | 'recheck'): void {
    dispatchRuntimeGateAction(this.children.runtimeGate, action)
  }

  retryWorkRefresh(): void {
    runGatedSidebarRetry(this.children.runtimeGate.getState(), () =>
      this.newTaskSurface.retryWorkRefresh(),
    )
  }

  selectSettingsSection(section: SettingsSection): void {
    if (this.gateBlocksWork()) return
    if (this.settingsSection === section) return
    this.settingsSection = section
    this.emit()
  }

  setExpandedHarness(id: string | null): void {
    if (this.gateBlocksWork()) return
    this.children.harnesses.setExpandedId(id)
  }

  override submit(): void {
    if (this.gateBlocksWork()) return
    super.submit()
  }

  override retryOlderRecentWork(): void {
    runGatedSidebarRetry(this.children.runtimeGate.getState(), () =>
      super.retryOlderRecentWork(),
    )
  }

  override setTaskChangesPaneOpen(open: boolean): void {
    if (this.gateBlocksWork()) return
    super.setTaskChangesPaneOpen(open)
  }

  override setTaskPaneTab(tab: 'changes' | 'events'): void {
    if (this.gateBlocksWork()) return
    super.setTaskPaneTab(tab)
  }

  override selectTaskChangedEntry(
    entry: import('../model').TaskChangesEntryRef,
  ): void {
    if (this.gateBlocksWork()) return
    super.selectTaskChangedEntry(entry)
  }

  override selectTaskChangesTurn(taskId: TaskId): void {
    if (this.gateBlocksWork()) return
    super.selectTaskChangesTurn(taskId)
  }

  override respondTaskApproval(
    decision: import('../model').ApprovalDecision,
  ): void {
    if (this.gateBlocksWork()) return
    super.respondTaskApproval(decision)
  }

  override refreshTaskApproval(): void {
    if (this.gateBlocksWork()) return
    super.refreshTaskApproval()
  }

  override cancelTaskQueuedMessage(messageId: string): boolean {
    if (this.gateBlocksWork()) return false
    return super.cancelTaskQueuedMessage(messageId)
  }

  override setPendingLaunchStopConfirm(open: boolean): void {
    if (open && this.gateBlocksWork()) return
    super.setPendingLaunchStopConfirm(open)
  }

  override revealTaskEventsFacts(
    group: import('./taskTopbarChips').EventsFactsRevealId,
    options?: { readonly moveFocus?: boolean },
  ): void {
    if (this.gateBlocksWork()) return
    super.revealTaskEventsFacts(group, options)
  }

  override loadTaskEarlierEvents(): void {
    if (this.gateBlocksWork()) return
    super.loadTaskEarlierEvents()
  }

  private setRoute(next: AppRoute): void {
    if (this.route === 'task' && next !== 'task') {
      this.children.task.clearCommandChrome()
    }
    if (this.route === 'needs-you' && next !== 'needs-you') {
      this.children.needsYou.leave()
    }
    this.route = next
  }

  private buildSnapshot(): AppScreenState {
    return buildAppSnapshot(this.route, this.settingsSection, this.children)
  }

  private gateBlocksWork(): boolean {
    return runtimeGateBlocksWork(this.children.runtimeGate.getState())
  }

  private hostSource(): AppSessionHostSource {
    return {
      children: this.children,
      nav: this.nav,
      listeners: this.listeners,
      getChildStarts: () => this.childStarts,
      getRoute: () => this.route,
      // Property setter must keep setRoute side effects (task chrome / needs-you).
      setRouteField: (route) => this.setRoute(route),
      getHeldTaskId: () => this.heldTaskId,
      setHeldTaskId: (id) => {
        this.heldTaskId = id
      },
      getIncomingTaskLinkId: () => this.incomingTaskLinkId,
      setIncomingTaskLinkId: (id) => {
        this.incomingTaskLinkId = id
      },
      gateBlocksWork: () => this.gateBlocksWork(),
      setRoute: (route) => this.setRoute(route),
      emit: () => this.emit(),
      buildSnapshot: () => this.buildSnapshot(),
      setSnapshot: (snapshot) => {
        this.snapshot = snapshot
      },
      getSnapshot: () => this.snapshot,
      openWorkflowRunSuper: (id) => {
        super.openWorkflowRun(id)
      },
      openWorkflowEditorSuper: (id) => {
        super.openWorkflowEditor(id)
      },
    }
  }

  private navHost() {
    return appSessionNavHost(this.hostSource())
  }

  private emit(): void {
    emitFromSource(this.hostSource())
  }
}
