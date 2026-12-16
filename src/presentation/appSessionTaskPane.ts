import type { TaskChangesEntryRef, TaskId } from '../model'
import type { AppChildSessions } from './appChildSessions'
import type { TaskChangesChrome } from './taskState'
import type { EventsFactsRevealId } from './taskTopbarChips'

type Emit = () => void

/** Changes / Events pane chrome on the app session. */
export function appSessionTaskPane(children: AppChildSessions, emit: Emit) {
  return {
    setTaskChangesPaneOpen(open: boolean): void {
      children.task.setChangesPaneOpen(open)
    },
    selectTaskChangedEntry(entry: TaskChangesEntryRef): void {
      children.task.selectChangedEntry(entry)
    },
    selectTaskChangesTurn(taskId: TaskId): void {
      children.task.selectChangesTurn(taskId)
    },
    setTaskRepositoryExpanded(root: string, expanded: boolean): void {
      children.task.setRepositoryExpanded(root, expanded)
    },
    seedTaskChangesChrome(taskId: TaskId, chrome: TaskChangesChrome): void {
      children.task.seedTaskChangesChrome(taskId, chrome)
      emit()
    },
    setTaskPaneTab(tab: 'changes' | 'events' | 'artifacts'): void {
      children.task.setPaneTab(tab)
    },
    revealTaskEventsFacts(
      group: EventsFactsRevealId,
      options?: { readonly moveFocus?: boolean },
    ): void {
      children.task.revealEventsFacts(group, options)
    },
    loadTaskEarlierEvents(): void {
      children.task.loadEarlierEvents()
    },
    readTaskArtifacts(mode: 'first' | 'more'): void {
      children.task.readArtifacts(mode)
    },
  }
}
