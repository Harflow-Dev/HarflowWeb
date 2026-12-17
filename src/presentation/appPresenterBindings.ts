import * as needsYouNav from './appSessionNeedsYou'
import type { AppPresenter } from './appPresenter'
import type { AppSession } from './appSession'
import {
  bindComposerDraft,
  bindComposerRepository,
} from './appPresenterComposerBindings'

function bindNavigation(session: AppSession): Pick<
  AppPresenter,
  | 'navigate'
  | 'openWorkflowRun'
  | 'closeWorkflowRun'
  | 'openWorkflowExecution'
  | 'openParallelGroup'
  | 'openPendingLaunches'
  | 'openPendingLaunch'
  | 'openWorkflowEditor'
  | 'closeWorkflowEditor'
  | 'openTask'
> {
  return {
    navigate: (route) => session.navigate(route),
    openWorkflowRun: (id) => session.openWorkflowRun(id),
    closeWorkflowRun: () => session.closeWorkflowRun(),
    openWorkflowExecution: (id) => session.openWorkflowExecution(id),
    openParallelGroup: (id) => session.openParallelGroup(id),
    openPendingLaunches: () => session.openPendingLaunches(),
    openPendingLaunch: (id) => session.openPendingLaunch(id),
    openWorkflowEditor: (id) => session.openWorkflowEditor(id),
    closeWorkflowEditor: () => session.closeWorkflowEditor(),
    openTask: (taskId, source) => session.openTask(taskId, source),
  }
}

function bindTaskPane(session: AppSession): Pick<
  AppPresenter,
  | 'setTaskChangesPaneOpen'
  | 'selectTaskChangedEntry'
  | 'selectTaskChangesTurn'
  | 'setTaskRepositoryExpanded'
  | 'setTaskPaneTab'
  | 'revealTaskEventsFacts'
  | 'loadTaskEarlierEvents'
  | 'readTaskArtifacts'
  | 'seedTaskChangesChrome'
> {
  return {
    setTaskChangesPaneOpen: (open) => session.setTaskChangesPaneOpen(open),
    selectTaskChangedEntry: (entry) => session.selectTaskChangedEntry(entry),
    selectTaskChangesTurn: (taskId) => session.selectTaskChangesTurn(taskId),
    setTaskRepositoryExpanded: (root, expanded) =>
      session.setTaskRepositoryExpanded(root, expanded),
    setTaskPaneTab: (tab) => session.setTaskPaneTab(tab),
    revealTaskEventsFacts: (group, options) =>
      session.revealTaskEventsFacts(group, options),
    loadTaskEarlierEvents: () => session.loadTaskEarlierEvents(),
    readTaskArtifacts: (mode) => session.readTaskArtifacts(mode),
    seedTaskChangesChrome: (id, chrome) =>
      session.seedTaskChangesChrome(id, chrome),
  }
}

function bindTaskCommands(session: AppSession): Pick<
  AppPresenter,
  | 'seedTaskCommandChrome'
  | 'seedFollowUpDraft'
  | 'seedComposerEdgeScrollEnd'
  | 'setTaskOverflowMenuOpen'
  | 'openTaskDialog'
  | 'closeTaskDialog'
  | 'seedTaskOverflowChrome'
  | 'seedTaskMessagingChrome'
  | 'cancelTaskQueuedMessage'
  | 'seedTaskApprovalChrome'
  | 'respondTaskApproval'
  | 'refreshTaskApproval'
> {
  return {
    seedTaskCommandChrome: (id, c) => session.seedTaskCommandChrome(id, c),
    seedFollowUpDraft: (draft) => session.seedFollowUpDraft(draft),
    seedComposerEdgeScrollEnd: (scrollEnd) =>
      session.seedComposerEdgeScrollEnd(scrollEnd),
    setTaskOverflowMenuOpen: (open) => session.setTaskOverflowMenuOpen(open),
    openTaskDialog: (dialog, opener) =>
      session.openTaskDialog(dialog, opener),
    closeTaskDialog: () => session.closeTaskDialog(),
    seedTaskOverflowChrome: (id, chrome) =>
      session.seedTaskOverflowChrome(id, chrome),
    seedTaskMessagingChrome: (id, seed) =>
      session.seedTaskMessagingChrome(id, seed),
    cancelTaskQueuedMessage: (messageId) =>
      session.cancelTaskQueuedMessage(messageId),
    seedTaskApprovalChrome: (id, seed) =>
      session.seedTaskApprovalChrome(id, seed),
    respondTaskApproval: (decision) => session.respondTaskApproval(decision),
    refreshTaskApproval: () => session.refreshTaskApproval(),
  }
}

function bindNeedsYou(session: AppSession): Pick<
  AppPresenter,
  | 'seedNeedsYouApprovalChrome'
  | 'respondNeedsYouTaskApproval'
  | 'refreshNeedsYouTaskApproval'
  | 'answerNeedsYouCheckpoint'
  | 'refreshNeedsYouCheckpoint'
  | 'setNeedsYouQuestionDraft'
  | 'rereadNeedsYouQuestion'
> {
  const ctx = () => session.presenterNav()
  return {
    seedNeedsYouApprovalChrome: (seed) =>
      needsYouNav.seedNeedsYouApprovalChrome(ctx(), seed),
    respondNeedsYouTaskApproval: (itemId, decision) =>
      needsYouNav.respondNeedsYouTaskApproval(ctx(), itemId, decision),
    refreshNeedsYouTaskApproval: (itemId) =>
      needsYouNav.refreshNeedsYouTaskApproval(ctx(), itemId),
    answerNeedsYouCheckpoint: (itemId, decision) =>
      needsYouNav.answerNeedsYouCheckpoint(ctx(), itemId, decision),
    refreshNeedsYouCheckpoint: (itemId) =>
      needsYouNav.refreshNeedsYouCheckpoint(ctx(), itemId),
    setNeedsYouQuestionDraft: (itemId, text) =>
      needsYouNav.setNeedsYouQuestionDraft(ctx(), itemId, text),
    rereadNeedsYouQuestion: (itemId) =>
      needsYouNav.rereadNeedsYouQuestion(ctx(), itemId),
  }
}

function bindWorkflowSurfaces(session: AppSession): Pick<
  AppPresenter,
  | 'setWorkflowRunTask'
  | 'setWorkflowRunGoal'
  | 'setWorkflowRunGoalOpen'
  | 'selectWorkflowRunRepository'
  | 'selectWorkflowRunOverride'
  | 'setParallelGroupShowPrompt'
  | 'setParallelGroupOpenMenuLaneId'
  | 'setParallelGroupCancelAllConfirm'
  | 'applyParallelGroupChrome'
  | 'setPendingLaunchStopConfirm'
  | 'seedPendingLaunchStopOutcome'
  | 'selectWorkflowNode'
  | 'editWorkflow'
  | 'generateWorkflow'
  | 'selectWorkflowRunNode'
  | 'selectWorkflowRunOrchestrator'
  | 'setWorkflowRunViewMode'
  | 'setWorkflowRunPane'
  | 'setWorkflowExecutionGoalForm'
> {
  return {
    setWorkflowRunTask: (task) => session.setWorkflowRunTask(task),
    setWorkflowRunGoal: (goal) => session.setWorkflowRunGoal(goal),
    setWorkflowRunGoalOpen: (open) => session.setWorkflowRunGoalOpen(open),
    selectWorkflowRunRepository: (id) => session.selectWorkflowRunRepository(id),
    selectWorkflowRunOverride: (id) => session.selectWorkflowRunOverride(id),
    setParallelGroupShowPrompt: (show) =>
      session.setParallelGroupShowPrompt(show),
    setParallelGroupOpenMenuLaneId: (laneId) =>
      session.setParallelGroupOpenMenuLaneId(laneId),
    setParallelGroupCancelAllConfirm: (open) =>
      session.setParallelGroupCancelAllConfirm(open),
    applyParallelGroupChrome: (chrome) =>
      session.applyParallelGroupChrome(chrome),
    setPendingLaunchStopConfirm: (open) =>
      session.setPendingLaunchStopConfirm(open),
    seedPendingLaunchStopOutcome: (outcome) =>
      session.seedPendingLaunchStopOutcome(outcome),
    selectWorkflowNode: (id) => session.selectWorkflowNode(id),
    editWorkflow: (command) => session.editWorkflow(command),
    generateWorkflow: (command) => session.generateWorkflow(command),
    selectWorkflowRunNode: (id) => session.selectWorkflowRunNode(id),
    selectWorkflowRunOrchestrator: (selected) =>
      session.selectWorkflowRunOrchestrator(selected),
    setWorkflowRunViewMode: (mode) => session.setWorkflowRunViewMode(mode),
    setWorkflowRunPane: (change) => session.setWorkflowRunPane(change),
    setWorkflowExecutionGoalForm: (form) => session.setWorkflowExecutionGoalForm(form),
  }
}

/** Bind AppSession methods onto the AppPresenter surface. */
export function bindAppPresenter(session: AppSession): AppPresenter {
  return {
    subscribe: (listener) => session.subscribe(listener),
    getState: () => session.getState(),
    start: () => session.start(),
    dispose: () => session.dispose(),
    ...bindNavigation(session),
    ...bindWorkflowSurfaces(session),
    ...bindTaskPane(session),
    ...bindTaskCommands(session),
    ...bindNeedsYou(session),
    ...bindComposerDraft(session),
    ...bindComposerRepository(session),
  }
}
