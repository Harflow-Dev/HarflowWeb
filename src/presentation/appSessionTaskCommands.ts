import type { ApprovalDecision, TaskId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import type { TaskApprovalSeed } from './taskSessionApproval'
import type { TaskMessagingSeed } from './taskSessionMessaging'
import type {
  TaskCommandChrome,
  TaskDialogKind,
  TaskDialogOpener,
  TaskOverflowChrome,
} from './taskState'

type Emit = () => void

/** Command, overflow, messaging, and approval chrome on the app session. */
export function appSessionTaskCommands(children: AppChildSessions, emit: Emit) {
  return {
    seedTaskCommandChrome(taskId: TaskId, chrome: TaskCommandChrome): void {
      children.task.seedTaskCommandChrome(taskId, chrome)
      emit()
    },
    seedFollowUpDraft(draft: string): void {
      children.task.seedFollowUpDraft(draft)
      emit()
    },
    seedComposerEdgeScrollEnd(scrollEnd: boolean): void {
      children.task.seedComposerEdgeScrollEnd(scrollEnd)
      emit()
    },
    setTaskOverflowMenuOpen(open: boolean): void {
      children.task.setOverflowMenuOpen(open)
    },
    openTaskDialog(
      dialog: TaskDialogKind,
      opener: TaskDialogOpener | null,
    ): void {
      children.task.openTaskDialog(dialog, opener)
    },
    closeTaskDialog(): void {
      children.task.closeTaskDialog()
    },
    seedTaskOverflowChrome(taskId: TaskId, chrome: TaskOverflowChrome): void {
      children.task.seedTaskOverflowChrome(taskId, chrome)
      emit()
    },
    seedTaskMessagingChrome(taskId: TaskId, seed: TaskMessagingSeed): void {
      children.task.seedTaskMessagingChrome(taskId, seed)
      emit()
    },
    cancelTaskQueuedMessage(messageId: string): boolean {
      return children.task.cancelQueuedMessage(messageId)
    },
    seedTaskApprovalChrome(taskId: TaskId, seed: TaskApprovalSeed): void {
      children.task.seedTaskApprovalChrome(taskId, seed)
      emit()
    },
    respondTaskApproval(decision: ApprovalDecision): void {
      children.task.respondTaskApproval(decision)
    },
    refreshTaskApproval(): void {
      children.task.refreshTaskApproval()
    },
  }
}
