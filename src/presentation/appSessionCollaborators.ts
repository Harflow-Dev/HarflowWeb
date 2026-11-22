import type {
  ApprovalDecision,
  ParallelGroupId,
  PendingLaunchId,
  RepositoryId,
  TaskChangesEntryRef,
  TaskId,
  WorkflowId,
  WorkflowNodeId,
  WorkflowOverrideId,
} from '../model'
import {
  appSessionTaskChrome,
} from './appSessionTaskChrome'
import {
  appSessionSurfaces,
} from './appSessionSurfaces'
import type { ParallelGroupChrome } from './appSessionParallel'
import type { PendingLaunchStopOutcome } from './pendingLaunchesState'
import type { WorkflowRunViewMode } from './workflowRunParallel'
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

/**
 * Public task / workflow / parallel methods delegated to collaborator objects.
 * Held as a base so AppSession stays under the file size target.
 */
export abstract class AppSessionCollaborators {
  protected constructor(
    protected readonly taskChrome: AppSessionTaskChrome,
    protected readonly surfaces: AppSessionSurfaces,
  ) {}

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
  setWorkflowRunViewMode(mode: WorkflowRunViewMode): void {
    this.surfaces.setWorkflowRunViewMode(mode)
  }
}
