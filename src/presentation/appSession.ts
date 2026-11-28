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
  startAppChildSessions,
  subscribeAppChildSessions,
  type AppSessionDeps,
} from './appChildSessions'
import {
  closeParallelGroup,
  closePendingLaunches,
  closeWorkflowExecution,
} from './appNavigation'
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
} from './appSessionGateNav'
import {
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
  /** Deep-link task id held while a runtime gate is showing (not sidebar clicks). */
  private heldTaskId: TaskId | null = null
  /** openTask while gate observation is still loading; applied on ready. */
  private deferredOpenTaskId: TaskId | null = null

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
    startAppChildSessions(this.children)
  }

  dispose(): void {
    disposeAppChildSessions(this.children)
  }

  navigate(route: AppRoute): void {
    gateNavigate(this.navHost(), route)
  }

  openWorkflowExecution(id: WorkflowRunId): void {
    gateOpenWorkflowExecution(this.navHost(), id)
  }

  openTask(taskId: TaskId): void {
    gateOpenTask(this.navHost(), taskId)
  }

  openParallelGroup(id: ParallelGroupId): void {
    gateOpenParallelGroup(this.navHost(), id)
  }

  openPendingLaunches(): void {
    gateOpenPendingLaunches(this.navHost())
  }

  openPendingLaunch(id: PendingLaunchId): void {
    gateOpenPendingLaunch(this.navHost(), id)
  }

  openWorkflowRun(id: WorkflowId): void {
    gateOpenWorkflowRun(this.navHost(), id)
  }

  openWorkflowEditor(id: WorkflowId): void {
    gateOpenWorkflowEditor(this.navHost(), id)
  }

  selectStatisticsRange(range: StatisticsRangeId): void {
    this.children.statistics.selectRange(range)
  }

  /** Explicit Resources Retry (unavailable / stale). */
  retryResources(): void {
    this.children.resources.retry()
  }

  /** Explicit Statistics Retry / Retry refresh (unavailable / stale). */
  retryStatistics(): void {
    this.children.statistics.retry()
  }

  /** Explicit runtime-gate Install / Update / Retry (never automatic). */
  runRuntimeGateAction(action: RuntimeGateAction): void {
    this.children.runtimeGate.runAction(action)
  }

  selectSettingsSection(section: SettingsSection): void {
    if (this.settingsSection === section) return
    this.settingsSection = section
    this.emit()
  }

  setExpandedHarness(id: string | null): void {
    this.children.harnesses.setExpandedId(id)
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
    return runtimeGateBlocksWork(this.children.runtimeGate.getState().load)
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
      getDeferredOpenTaskId: () => this.deferredOpenTaskId,
      setDeferredOpenTaskId: (id) => {
        this.deferredOpenTaskId = id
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

  private emit(): void {
    const load = this.children.runtimeGate.getState().load
    this.heldTaskId = syncHeldTaskFromGate(
      load,
      this.heldTaskId,
      this.children.task.getState().selectedTaskId,
      (id) => this.children.task.holdSelection(id),
    )
    if (!runtimeGateBlocksWork(load)) {
      if (this.heldTaskId !== null) {
        const id = this.heldTaskId
        this.heldTaskId = null
        this.deferredOpenTaskId = null
        closeWorkflowExecution(this.children.workflowExecution)
        closeParallelGroup(this.children.parallelGroup)
        closePendingLaunches(this.children.pendingLaunches)
        this.setRoute('task')
        this.children.task.openTask(id)
      } else if (this.deferredOpenTaskId !== null) {
        const id = this.deferredOpenTaskId
        this.deferredOpenTaskId = null
        parallelNav.openTask(this.nav, id)
      }
    }
    this.snapshot = this.buildSnapshot()
    for (const listener of this.listeners) listener(this.snapshot)
  }
}
