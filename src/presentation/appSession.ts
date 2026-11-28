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
  rearmRouteSurfacesForKeptReady,
  startRuntimeGateSession,
  syncChildSessionsToGate,
  type ChildStartFlags,
} from './appChildSessionStart'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import * as parallelNav from './appSessionParallel'
import { AppSessionCollaborators } from './appSessionCollaborators'
import {
  gateNavigate,
  gateNavHostFromBindings,
  gateOpenParallelGroup,
  gateOpenPendingLaunch,
  gateOpenPendingLaunches,
  gateOpenTask,
  gateOpenWorkflowEditor,
  gateOpenWorkflowExecution,
  gateOpenWorkflowRun,
  type GateNavHost,
  type TaskOpenSource,
} from './appSessionGateNav'
import {
  runtimeGateAllowsSidebarListing,
  runtimeGateBlocksWork,
  syncHeldTaskFromGate,
} from './appSessionRuntimeGate'
import { appSessionNewTaskSurface } from './appSessionNewTaskSurface'
import { appSessionTaskChrome } from './appSessionTaskChrome'
import { appSessionSurfaces } from './appSessionSurfaces'

export type AppListener = (state: AppScreenState) => void

/**
 * App shell session: owns new-task, workflows, resources, statistics, and
 * task, settings, and Needs you lifetimes + route. Navigating does not
 * dispose child sessions, so drafts, range selection, task identity,
 * the Settings section, appearance, and in-flight launches survive.
 *
 * Task / workflow / parallel APIs live on {@link AppSessionCollaborators}
 * and delegate to collaborator objects constructed here.
 */
export class AppSession extends AppSessionCollaborators {
  private route: AppRoute = 'new-task'
  private readonly children: ReturnType<typeof createAppChildSessions>
  private readonly nav: parallelNav.AppNavContext
  private settingsSection: SettingsSection = 'general'
  private readonly listeners = new Set<AppListener>()
  private snapshot: AppScreenState
  /** Deep-link task id held while a runtime gate is showing (not sidebar). */
  private heldTaskId: TaskId | null = null
  /** Incoming task link retained across every non-ready gate. */
  private incomingTaskLinkId: TaskId | null = null
  private childStarts: ChildStartFlags = initialChildStartFlags()
  /** Last seen gate confirmation; false→true restarts children even on identical ready. */
  private gateWasConfirmed = false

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
    const taskChrome = appSessionTaskChrome(children, () => emit())
    const surfaces = appSessionSurfaces(
      children,
      nav,
      (route) => routeHolder.setRoute(route),
      () => emit(),
    )
    super(taskChrome, surfaces, appSessionNewTaskSurface(children))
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
    this.gateWasConfirmed = false
    startRuntimeGateSession(this.children)
    // Kept ready visual: re-arm open runs/tasks immediately so dispose→start
    // reloads before the engine's async confirmation. Navigation and
    // gate-blocked work still wait on observationConfirmed. An identical
    // confirmed ready also reconciles via emit (false→true).
    rearmRouteSurfacesForKeptReady(this.children, this.childStarts)
    const load = this.children.runtimeGate.getState().load
    this.heldTaskId = syncHeldTaskFromGate(
      load,
      this.heldTaskId,
      this.children.task.getState().selectedTaskId,
      (id) => this.children.task.holdSelection(id),
    )
    this.reconcileChildrenToGate()
  }

  dispose(): void {
    this.childStarts = initialChildStartFlags()
    this.gateWasConfirmed = false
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

  /** Explicit Resources Retry (unavailable / stale). */
  retryResources(): void {
    if (this.gateBlocksWork()) return
    this.children.resources.retry()
  }

  /** Explicit Statistics Retry / Retry refresh (unavailable / stale). */
  retryStatistics(): void {
    if (this.gateBlocksWork()) return
    this.children.statistics.retry()
  }

  /** Explicit runtime-gate Install / Update / Retry (never automatic). */
  runRuntimeGateAction(action: RuntimeGateAction): void {
    this.children.runtimeGate.runAction(action)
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
    const gate = this.children.runtimeGate.getState()
    if (
      runtimeGateBlocksWork(gate) &&
      !runtimeGateAllowsSidebarListing(gate.load)
    ) {
      return
    }
    super.retryOlderRecentWork()
  }

  override setTaskChangesPaneOpen(open: boolean): void {
    if (this.gateBlocksWork()) return
    super.setTaskChangesPaneOpen(open)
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

  /** Leaving the task route drops command lifecycle chrome seeded on it. */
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

  private navHost(): GateNavHost {
    return gateNavHostFromBindings({
      children: this.children,
      nav: this.nav,
      getRoute: () => this.route,
      setRouteField: (route) => {
        this.route = route
      },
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
      openWorkflowRunSuper: (id) => {
        super.openWorkflowRun(id)
      },
      openWorkflowEditorSuper: (id) => {
        super.openWorkflowEditor(id)
      },
    })
  }

  /**
   * Reconcile children on confirmation and every later gate transition.
   * Identical ready after dispose→start still starts once when surfaces were
   * not re-armed; retained-outcome clearing stays in RuntimeGateSession.
   */
  private reconcileChildrenToGate(): void {
    const gate = this.children.runtimeGate.getState()
    const confirmed = gate.observationConfirmed
    const newlyConfirmed = confirmed && !this.gateWasConfirmed
    this.gateWasConfirmed = confirmed
    if (
      newlyConfirmed &&
      !runtimeGateBlocksWork(gate) &&
      !this.childStarts.routeSurfaces
    ) {
      // Confirmation without a kept-ready re-arm: ensure start can run once.
      this.childStarts.listing = false
    }
    syncChildSessionsToGate(this.children, this.childStarts)
  }

  private emit(): void {
    const gate = this.children.runtimeGate.getState()
    const blocks = runtimeGateBlocksWork(gate)
    // Newest pending link wins: an incoming link outranks an older hold.
    const releasing = !blocks
      ? (this.incomingTaskLinkId ?? this.heldTaskId)
      : null
    // Clear before sync so a nested emit from child start cannot open twice.
    // Hold so TaskSession.start skips auto-observe; openTask is the one opener.
    if (releasing !== null) {
      this.heldTaskId = null
      this.incomingTaskLinkId = null
      this.children.task.holdSelection(releasing)
    }
    this.reconcileChildrenToGate()
    if (blocks) {
      this.heldTaskId = syncHeldTaskFromGate(
        gate.load,
        this.heldTaskId,
        this.children.task.getState().selectedTaskId,
        (id) => this.children.task.holdSelection(id),
      )
    } else if (releasing !== null) {
      parallelNav.openTask(this.nav, releasing)
    }
    this.snapshot = this.buildSnapshot()
    for (const listener of this.listeners) listener(this.snapshot)
  }
}
