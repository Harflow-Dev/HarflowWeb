import type {
  AccessLevel,
  Appearance,
  ApprovalDecision,
  HarnessId,
  ModelId,
  ParallelGroupId,
  PendingLaunchId,
  RepositoryId,
  TaskChangesEntryRef,
  TaskId,
  WorkflowId,
  WorkflowNodeId,
  WorkflowOverrideId,
} from '../model'
import { appSessionTaskChrome } from './appSessionTaskChrome'
import { appSessionSurfaces } from './appSessionSurfaces'
import { appSessionNewTaskSurface } from './appSessionNewTaskSurface'
import type { ParallelGroupChrome } from './appSessionParallel'
import type { PendingLaunchStopOutcome } from './pendingLaunchesState'
import type { PresenterSession } from './presenterSession'
import type { OpenMenu } from './screenState'
import type { WorkflowRunViewMode } from './workflowRunParallel'
import type { WorkflowRunPaneChange } from './workflowExecutionState'
import type { TaskApprovalSeed } from './taskSessionApproval'
import type { TaskMessagingSeed } from './taskSessionMessaging'
import type {
  TaskChangesChrome,
  TaskCommandChrome,
  TaskDialogKind,
  TaskDialogOpener,
  TaskOverflowChrome,
} from './taskState'
import type { EventsFactsRevealId } from './taskTopbarChips'

export type AppSessionTaskChrome = ReturnType<typeof appSessionTaskChrome>
export type AppSessionSurfaces = ReturnType<typeof appSessionSurfaces>
export type AppSessionNewTaskSurface = ReturnType<typeof appSessionNewTaskSurface>

/**
 * Public task / workflow / parallel / composer methods delegated to
 * collaborator objects. Held as a base so AppSession stays under the file
 * size target.
 */
export abstract class AppSessionCollaborators {
  protected readonly taskChrome: AppSessionTaskChrome
  protected readonly surfaces: AppSessionSurfaces
  protected readonly newTaskSurface: AppSessionNewTaskSurface

  protected constructor(
    taskChrome: AppSessionTaskChrome,
    surfaces: AppSessionSurfaces,
    newTaskSurface: AppSessionNewTaskSurface,
  ) {
    this.taskChrome = taskChrome
    this.surfaces = surfaces
    this.newTaskSurface = newTaskSurface
  }

  setTaskChangesPaneOpen(open: boolean): void {
    this.taskChrome.setTaskChangesPaneOpen(open)
  }
  selectTaskChangedEntry(entry: TaskChangesEntryRef): void {
    this.taskChrome.selectTaskChangedEntry(entry)
  }
  selectTaskChangesTurn(taskId: TaskId): void {
    this.taskChrome.selectTaskChangesTurn(taskId)
  }
  setTaskRepositoryExpanded(root: string, expanded: boolean): void {
    this.taskChrome.setTaskRepositoryExpanded(root, expanded)
  }
  seedTaskCommandChrome(taskId: TaskId, chrome: TaskCommandChrome): void {
    this.taskChrome.seedTaskCommandChrome(taskId, chrome)
  }
  seedFollowUpDraft(draft: string): void {
    this.taskChrome.seedFollowUpDraft(draft)
  }
  seedComposerEdgeScrollEnd(scrollEnd: boolean): void {
    this.taskChrome.seedComposerEdgeScrollEnd(scrollEnd)
  }
  setTaskOverflowMenuOpen(open: boolean): void {
    this.taskChrome.setTaskOverflowMenuOpen(open)
  }
  openTaskDialog(dialog: TaskDialogKind, opener: TaskDialogOpener | null): void {
    this.taskChrome.openTaskDialog(dialog, opener)
  }
  closeTaskDialog(): void {
    this.taskChrome.closeTaskDialog()
  }
  seedTaskOverflowChrome(taskId: TaskId, chrome: TaskOverflowChrome): void {
    this.taskChrome.seedTaskOverflowChrome(taskId, chrome)
  }
  seedTaskChangesChrome(taskId: TaskId, chrome: TaskChangesChrome): void {
    this.taskChrome.seedTaskChangesChrome(taskId, chrome)
  }
  setTaskPaneTab(tab: 'changes' | 'events'): void {
    this.taskChrome.setTaskPaneTab(tab)
  }
  revealTaskEventsFacts(
    group: EventsFactsRevealId,
    options?: { readonly moveFocus?: boolean },
  ): void {
    this.taskChrome.revealTaskEventsFacts(group, options)
  }
  loadTaskEarlierEvents(): void {
    this.taskChrome.loadTaskEarlierEvents()
  }
  seedTaskMessagingChrome(taskId: TaskId, seed: TaskMessagingSeed): void {
    this.taskChrome.seedTaskMessagingChrome(taskId, seed)
  }
  cancelTaskQueuedMessage(messageId: string): boolean {
    return this.taskChrome.cancelTaskQueuedMessage(messageId)
  }
  seedTaskApprovalChrome(taskId: TaskId, seed: TaskApprovalSeed): void {
    this.taskChrome.seedTaskApprovalChrome(taskId, seed)
  }
  respondTaskApproval(decision: ApprovalDecision): void {
    this.taskChrome.respondTaskApproval(decision)
  }
  refreshTaskApproval(): void {
    this.taskChrome.refreshTaskApproval()
  }

  openParallelGroup(id: ParallelGroupId): void {
    this.surfaces.openParallelGroup(id)
  }
  openPendingLaunches(): void {
    this.surfaces.openPendingLaunches()
  }
  openPendingLaunch(id: PendingLaunchId): void {
    this.surfaces.openPendingLaunch(id)
  }
  setPendingLaunchStopConfirm(open: boolean): void {
    this.surfaces.setPendingLaunchStopConfirm(open)
  }
  seedPendingLaunchStopOutcome(outcome: PendingLaunchStopOutcome): void {
    this.surfaces.seedPendingLaunchStopOutcome(outcome)
  }
  setParallelGroupShowPrompt(show: boolean): void {
    this.surfaces.setParallelGroupShowPrompt(show)
  }
  setParallelGroupOpenMenuLaneId(laneId: string | null): void {
    this.surfaces.setParallelGroupOpenMenuLaneId(laneId)
  }
  setParallelGroupCancelAllConfirm(open: boolean): void {
    this.surfaces.setParallelGroupCancelAllConfirm(open)
  }
  applyParallelGroupChrome(chrome: ParallelGroupChrome): void {
    this.surfaces.applyParallelGroupChrome(chrome)
  }
  openWorkflowRun(id: WorkflowId): void {
    this.surfaces.openWorkflowRun(id)
  }
  closeWorkflowRun(): void {
    this.surfaces.closeWorkflowRun()
  }
  setWorkflowRunTask(task: string): void {
    this.surfaces.setWorkflowRunTask(task)
  }
  setWorkflowRunGoal(goal: string): void {
    this.surfaces.setWorkflowRunGoal(goal)
  }
  setWorkflowRunGoalOpen(open: boolean): void {
    this.surfaces.setWorkflowRunGoalOpen(open)
  }
  selectWorkflowRunRepository(id: RepositoryId): void {
    this.surfaces.selectWorkflowRunRepository(id)
  }
  selectWorkflowRunOverride(id: WorkflowOverrideId): void {
    this.surfaces.selectWorkflowRunOverride(id)
  }
  openWorkflowEditor(id: WorkflowId): void {
    this.surfaces.openWorkflowEditor(id)
  }
  closeWorkflowEditor(): void {
    this.surfaces.closeWorkflowEditor()
  }
  selectWorkflowNode(id: WorkflowNodeId): void {
    this.surfaces.selectWorkflowNode(id)
  }
  selectWorkflowRunNode(id: WorkflowNodeId | null): void {
    this.surfaces.selectWorkflowRunNode(id)
  }
  selectWorkflowRunOrchestrator(selected: boolean): void {
    this.surfaces.selectWorkflowRunOrchestrator(selected)
  }
  setWorkflowRunViewMode(mode: WorkflowRunViewMode): void {
    this.surfaces.setWorkflowRunViewMode(mode)
  }
  setWorkflowRunPane(change: WorkflowRunPaneChange): void {
    this.surfaces.setWorkflowRunPane(change)
  }

  setAppearance(appearance: Appearance): void {
    this.newTaskSurface.setAppearance(appearance)
  }
  cycleAppearance(): void {
    this.newTaskSurface.cycleAppearance()
  }
  setSidebarCollapsed(collapsed: boolean): void {
    this.newTaskSurface.setSidebarCollapsed(collapsed)
  }
  setPrompt(prompt: string): void {
    this.newTaskSurface.setPrompt(prompt)
  }
  setOpenMenu(menu: OpenMenu): void {
    this.newTaskSurface.setOpenMenu(menu)
  }
  composer(): PresenterSession {
    return this.newTaskSurface.composer()
  }
  selectRepository(id: RepositoryId): void {
    this.newTaskSurface.selectRepository(id)
  }
  setRepositoryPath(path: string): void {
    this.newTaskSurface.setRepositoryPath(path)
  }
  commitRepositoryPath(): void {
    this.newTaskSurface.commitRepositoryPath()
  }
  selectRecentRepository(path: string): void {
    this.newTaskSurface.selectRecentRepository(path)
  }
  selectHarness(id: HarnessId): void {
    this.newTaskSurface.selectHarness(id)
  }
  selectModel(id: ModelId): void {
    this.newTaskSurface.selectModel(id)
  }
  setModelText(text: string): void {
    this.newTaskSurface.setModelText(text)
  }
  setModelSuggestionsOpen(open: boolean): void {
    this.newTaskSurface.setModelSuggestionsOpen(open)
  }
  selectDefaultModel(): void {
    this.newTaskSurface.selectDefaultModel()
  }
  seedRepositoryChipTip(path: string | null): void {
    this.newTaskSurface.seedRepositoryChipTip(path)
  }
  seedRepositoryChipFocus(path: string | null): void {
    this.newTaskSurface.seedRepositoryChipFocus(path)
  }
  selectAccess(access: AccessLevel): void {
    this.newTaskSurface.selectAccess(access)
  }
  submit(): void {
    this.newTaskSurface.submit()
  }
  retryOlderRecentWork(): void {
    this.newTaskSurface.retryOlderRecentWork()
  }
  clearRecentWorkUiCue(nonce?: number): void {
    this.newTaskSurface.clearRecentWorkUiCue(nonce)
  }
  focusRecentWorkSection(): void {
    this.newTaskSurface.focusRecentWorkSection()
  }
}
