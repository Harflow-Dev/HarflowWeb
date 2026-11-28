import type {
  AccessLevel,
  Appearance,
  HarnessId,
  ModelId,
  ParallelGroupId,
  PendingLaunchId,
  RepositoryId,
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
  navigationUpdatesRoute,
} from './appNavigation'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import type { PresenterSession } from './presenterSession'
import * as parallelNav from './appSessionParallel'
import { AppSessionCollaborators } from './appSessionCollaborators'
import { appSessionTaskChrome } from './appSessionTaskChrome'
import { appSessionSurfaces } from './appSessionSurfaces'
import type { OpenMenu } from './screenState'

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
    super(taskChrome, surfaces)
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
    if (this.gateBlocksWork()) return
    if (route === 'pending-launches' && this.route === 'pending-launches') {
      this.children.pendingLaunches.openInventory()
      this.emit()
      return
    }
    const update = navigationUpdatesRoute(
      this.route,
      route,
      this.children.workflowExecution,
      this.children.parallelGroup,
      this.children.pendingLaunches,
    )
    if (!update) return
    this.setRoute(route)
    if (route === 'pending-launches') {
      this.children.pendingLaunches.openInventory()
    }
    this.emit()
  }

  openWorkflowExecution(id: WorkflowRunId): void {
    if (this.gateBlocksWork()) return
    closeParallelGroup(this.children.parallelGroup)
    closePendingLaunches(this.children.pendingLaunches)
    this.setRoute('workflows')
    this.children.workflowExecution.open(id)
    this.emit()
  }

  openTask(taskId: TaskId): void {
    if (this.gateBlocksWork()) {
      // Deep-link / task-link only: sidebar task rows stay ignored under a gate.
      const load = this.children.runtimeGate.getState().load
      if (load.kind !== 'gate' || load.state.kind !== 'deep_link_held') return
      this.heldTaskId = taskId
      this.children.task.holdSelection(taskId)
      this.emit()
      return
    }
    this.heldTaskId = null
    parallelNav.openTask(this.nav, taskId)
  }

  openParallelGroup(id: ParallelGroupId): void {
    if (this.gateBlocksWork()) return
    parallelNav.openParallelGroup(this.nav, id)
  }

  openPendingLaunches(): void {
    if (this.gateBlocksWork()) return
    parallelNav.openPendingLaunches(this.nav)
  }

  openPendingLaunch(id: PendingLaunchId): void {
    if (this.gateBlocksWork()) return
    parallelNav.openPendingLaunch(this.nav, id)
  }

  openWorkflowRun(id: WorkflowId): void {
    if (this.gateBlocksWork()) return
    super.openWorkflowRun(id)
  }

  openWorkflowEditor(id: WorkflowId): void {
    if (this.gateBlocksWork()) return
    super.openWorkflowEditor(id)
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

  setAppearance(appearance: Appearance): void {
    this.children.newTask.setAppearance(appearance)
  }
  cycleAppearance(): void {
    this.children.newTask.cycleAppearance()
  }
  setSidebarCollapsed(collapsed: boolean): void {
    this.children.newTask.setSidebarCollapsed(collapsed)
  }
  setPrompt(prompt: string): void {
    this.children.newTask.setPrompt(prompt)
  }
  setOpenMenu(menu: OpenMenu): void {
    this.children.newTask.setOpenMenu(menu)
  }
  /** Direct New task session for composer options and draft controls. */
  composer(): PresenterSession {
    return this.children.newTask
  }
  selectRepository(id: RepositoryId): void {
    this.children.newTask.selectRepository(id)
  }
  setRepositoryPath(path: string): void {
    this.children.newTask.setRepositoryPath(path)
  }
  commitRepositoryPath(): void {
    this.children.newTask.commitRepositoryPath()
  }
  selectRecentRepository(path: string): void {
    this.children.newTask.selectRecentRepository(path)
  }
  selectHarness(id: HarnessId): void {
    this.children.newTask.selectHarness(id)
  }
  selectModel(id: ModelId): void {
    this.children.newTask.selectModel(id)
  }
  setModelText(text: string): void {
    this.children.newTask.setModelText(text)
  }
  setModelSuggestionsOpen(open: boolean): void {
    this.children.newTask.setModelSuggestionsOpen(open)
  }
  selectDefaultModel(): void {
    this.children.newTask.selectDefaultModel()
  }
  seedRepositoryChipTip(path: string | null): void {
    this.children.newTask.seedRepositoryChipTip(path)
  }
  seedRepositoryChipFocus(path: string | null): void {
    this.children.newTask.seedRepositoryChipFocus(path)
  }
  selectAccess(access: AccessLevel): void {
    this.children.newTask.selectAccess(access)
  }
  submit(): void {
    this.children.newTask.submit()
  }
  retryOlderRecentWork(): void {
    this.children.newTask.retryOlderRecentWork()
  }
  clearRecentWorkUiCue(nonce?: number): void {
    this.children.newTask.clearRecentWorkUiCue(nonce)
  }

  focusRecentWorkSection(): void {
    this.children.newTask.focusRecentWorkSection()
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

  /** While any gate other than ready is showing, navigation and sessions stay idle. */
  private gateBlocksWork(): boolean {
    return this.children.runtimeGate.getState().load.kind !== 'ready'
  }

  private syncHeldFromDeepLinkGate(): void {
    const load = this.children.runtimeGate.getState().load
    if (load.kind !== 'gate' || load.state.kind !== 'deep_link_held') return
    if (this.heldTaskId !== null) return
    const held = load.state.heldTaskId
    this.heldTaskId = held
    if (this.children.task.getState().selectedTaskId !== held) {
      this.children.task.holdSelection(held)
    }
  }

  private releaseHeldTaskIfReady(): void {
    if (this.gateBlocksWork() || this.heldTaskId === null) return
    const id = this.heldTaskId
    this.heldTaskId = null
    closeWorkflowExecution(this.children.workflowExecution)
    closeParallelGroup(this.children.parallelGroup)
    closePendingLaunches(this.children.pendingLaunches)
    this.setRoute('task')
    this.children.task.openTask(id)
  }

  private emit(): void {
    this.syncHeldFromDeepLinkGate()
    this.releaseHeldTaskIfReady()
    this.snapshot = this.buildSnapshot()
    for (const listener of this.listeners) listener(this.snapshot)
  }
}
