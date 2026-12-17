import type {
  LoadContextUseCase,
  LoadHarnessesUseCase,
  LoadNeedsYouUseCase,
  LoadParallelGroupUseCase,
  LoadMessagingCapabilityUseCase,
  LoadPendingLaunchCapabilityUseCase,
  LoadPendingLaunchInventoryUseCase,
  LoadPendingLaunchStatusUseCase,
  LoadResourcesUseCase,
  LoadRuntimeGateUseCase,
  LoadSettingsGeneralUseCase,
  LoadTaskStoreUseCase,
  InspectTaskStoreUseCase,
  LoadWorkflowEditorUseCase,
  LoadWorkflowExecutionUseCase,
  LoadWorkflowRunUseCase,
  LoadStatisticsUseCase,
  LoadTaskChangesUseCase,
  LoadTaskArtifactsUseCase,
  LoadTaskEventsUseCase,
  LoadTaskUseCase,
  LoadWorkflowsUseCase,
  AnswerWorkflowAttentionCheckpointUseCase,
  PerformRuntimeGateActionUseCase,
  RefreshTaskApprovalUseCase,
  RefreshWorkflowAttentionCheckpointUseCase,
  RespondTaskApprovalUseCase,
  RetryRecentWorkOlderUseCase,
  RetryWorkRefreshUseCase,
  StartTaskUseCase,
} from '../application'
import type {
  AccessLevel,
  Appearance,
  ApprovalDecision,
  HarnessId,
  ModelId,
  ParallelGroupId,
  PendingLaunchId,
  RepositoryId,
  RuntimeGateAction,
  StatisticsRangeId,
  TaskChangesEntryRef,
  TaskId,
  WorkflowId,
  WorkflowNodeId,
  WorkflowRunId,
  WorkflowOverrideId,
} from '../model'
import { AppSession, type AppListener } from './appSession'
import { bindAppPresenter } from './appPresenterBindings'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import type { HarnessesChromeSeed } from './harnessesState'
import type { ParallelGroupQueuedOutcome } from './parallelGroupState'
import type { NeedsYouApprovalSeed } from './needsYouSession'
import type { TaskApprovalSeed } from './taskSessionApproval'
import type { TaskMessagingSeed } from './taskSessionMessaging'
import type { PendingLaunchStopOutcome } from './pendingLaunchesState'
import type { OpenMenu } from './screenState'
import type { ApprovalsMode, EffortLevel } from './taskOptions'
import type { WorkflowEditorCommand } from './workflowEditorDraft'
import type { WorkflowGenerateCommand } from './workflowGenerate'
import type { WorkflowRunViewMode } from './workflowRunParallel'
import type { WorkflowRunPaneChange } from './workflowExecutionState'
import type { WorkflowRunGoalForm } from './workflowRunGoal'
import type {
  TaskChangesChrome,
  TaskCommandChrome,
  TaskDialogKind,
  TaskDialogOpener,
  TaskOverflowChrome,
} from './taskState'

export type AppPresenter = {
  subscribe(listener: AppListener): () => void
  getState(): AppScreenState
  start(): void
  dispose(): void
  navigate(route: AppRoute): void
  openWorkflowRun(id: WorkflowId): void
  closeWorkflowRun(): void
  setWorkflowRunTask(task: string): void
  setWorkflowRunGoal(goal: string): void
  setWorkflowRunGoalOpen(open: boolean): void
  selectWorkflowRunRepository(id: RepositoryId): void
  selectWorkflowRunOverride(id: WorkflowOverrideId): void
  openWorkflowExecution(id: WorkflowRunId): void
  openParallelGroup(id: ParallelGroupId): void
  setParallelGroupShowPrompt(show: boolean): void
  setParallelGroupOpenMenuLaneId(laneId: string | null): void
  setParallelGroupCancelAllConfirm(open: boolean): void
  applyParallelGroupChrome(chrome: {
    readonly showPrompt?: boolean
    readonly openMenuLaneId?: string | null
    readonly cancelAllConfirm?: boolean
    readonly queuedCancelOutcome?: ParallelGroupQueuedOutcome | null
  }): void
  openPendingLaunches(): void
  openPendingLaunch(id: PendingLaunchId): void
  setPendingLaunchStopConfirm(open: boolean): void
  seedPendingLaunchStopOutcome(outcome: PendingLaunchStopOutcome): void
  openWorkflowEditor(id: WorkflowId): void
  closeWorkflowEditor(): void
  selectWorkflowNode(id: WorkflowNodeId): void
  /** New workflow menu, the Generate page and a seeded Generate run. Nothing is created. */
  generateWorkflow(command: WorkflowGenerateCommand): void
  /** Edit the open workflow's unsaved draft, its dialogs and menus. Nothing is saved. */
  editWorkflow(command: WorkflowEditorCommand): void
  selectWorkflowRunNode(id: WorkflowNodeId | null): void
  selectWorkflowRunOrchestrator(selected: boolean): void
  setWorkflowRunViewMode(mode: WorkflowRunViewMode): void
  setWorkflowRunPane(change: WorkflowRunPaneChange): void
  /** Open, edit or close a running workflow's revise goal form (presentation only). */
  setWorkflowExecutionGoalForm(form: WorkflowRunGoalForm | null): void
  openTask(taskId: TaskId, source?: 'link' | 'sidebar'): void
  setTaskChangesPaneOpen(open: boolean): void
  selectTaskChangedEntry(entry: TaskChangesEntryRef): void
  selectTaskChangesTurn(taskId: TaskId): void
  setTaskRepositoryExpanded(repositoryRoot: string, expanded: boolean): void
  seedTaskCommandChrome(taskId: TaskId, chrome: TaskCommandChrome): void
  seedFollowUpDraft(draft: string): void
  seedComposerEdgeScrollEnd(scrollEnd: boolean): void
  setTaskOverflowMenuOpen(open: boolean): void
  openTaskDialog(
    dialog: TaskDialogKind,
    opener: TaskDialogOpener | null,
  ): void
  closeTaskDialog(): void
  seedTaskOverflowChrome(taskId: TaskId, chrome: TaskOverflowChrome): void
  seedTaskChangesChrome(taskId: TaskId, chrome: TaskChangesChrome): void
  setTaskPaneTab(tab: 'changes' | 'events' | 'artifacts'): void
  revealTaskEventsFacts(
    group: import('./taskTopbarChips').EventsFactsRevealId,
    options?: { readonly moveFocus?: boolean },
  ): void
  loadTaskEarlierEvents(): void
  /** Artifacts tab: first page (also Retry / Reload) or the next page. */
  readTaskArtifacts(mode: 'first' | 'more'): void
  /** Cancel a queued task message in the mock; returns false when refused. */
  cancelTaskQueuedMessage(messageId: string): boolean
  seedTaskMessagingChrome(taskId: TaskId, seed: TaskMessagingSeed): void
  seedTaskApprovalChrome(taskId: TaskId, seed: TaskApprovalSeed): void
  respondTaskApproval(decision: ApprovalDecision): void
  refreshTaskApproval(): void
  seedNeedsYouApprovalChrome(seed: NeedsYouApprovalSeed): void
  respondNeedsYouTaskApproval(itemId: string, decision: ApprovalDecision): void
  refreshNeedsYouTaskApproval(itemId: string): void
  answerNeedsYouCheckpoint(itemId: string, decision: ApprovalDecision): void
  refreshNeedsYouCheckpoint(itemId: string): void
  /** Unsent workflow question draft (display only). */
  setNeedsYouQuestionDraft(itemId: string, text: string): void
  /** Try again on an unavailable workflow question: a read, never a send. */
  rereadNeedsYouQuestion(itemId: string): void
  selectStatisticsRange(range: StatisticsRangeId): void
  /** Explicit Resources Retry (unavailable / stale). */
  retryResources(): void
  /** Explicit Statistics Retry / Retry refresh (unavailable / stale). */
  retryStatistics(): void
  /** Explicit runtime-gate Install / Update / Retry / recheck (never automatic). */
  runRuntimeGateAction(action: RuntimeGateAction | 'recheck'): void
  selectSettingsSection(section: SettingsSection): void
  setExpandedHarness(id: string | null): void
  /** Close the confirmation over Settings → Harnesses. */
  closeHarnessDialog(): void
  /** Preview chrome over Settings → Harnesses (dialog, draft, refusals). */
  applyHarnessesChrome(seed: HarnessesChromeSeed): void
  openSettingsOverGate(section?: SettingsSection): void
  closeSettingsOverGate(): void
  inspectTaskStore(): void
  setAppearance(appearance: Appearance): void
  cycleAppearance(): void
  setSidebarCollapsed(collapsed: boolean): void
  setPrompt(prompt: string): void
  setOpenMenu(menu: OpenMenu): void
  setOptionsOpen(open: boolean): void
  setEffort(effort: EffortLevel): void
  setTurns(turns: string): void
  setApprovals(approvals: ApprovalsMode): void
  selectRepository(id: RepositoryId): void
  setRepositoryPath(path: string): void
  commitRepositoryPath(): void
  selectRecentRepository(path: string): void
  selectHarness(id: HarnessId): void
  selectModel(id: ModelId): void
  setModelText(text: string): void
  setModelSuggestionsOpen(open: boolean): void
  selectDefaultModel(): void
  selectAccess(access: AccessLevel): void
  seedRepositoryChipTip(path: string | null): void
  seedRepositoryChipFocus(path: string | null): void
  submit(): void
  /** Explicit Retry older work for the Recent work listing. */
  retryOlderRecentWork(): void
  /** Explicit Retry after a work refresh failure. */
  retryWorkRefresh(): void
  clearRecentWorkUiCue(nonce?: number): void
  /** Focus the sidebar Recent work section (unknown-outcome Review). */
  focusRecentWorkSection(): void
}

type Deps = {
  readonly loadContext: LoadContextUseCase
  readonly startTask: StartTaskUseCase
  readonly loadWorkflows: LoadWorkflowsUseCase
  readonly loadResources: LoadResourcesUseCase
  readonly loadStatistics: LoadStatisticsUseCase
  readonly loadTask: LoadTaskUseCase
  readonly loadTaskChanges: LoadTaskChangesUseCase
  readonly loadTaskEvents: LoadTaskEventsUseCase
  /** Artifacts tab reads; absent answers unsupported. */
  readonly loadTaskArtifacts?: LoadTaskArtifactsUseCase
  readonly respondTaskApproval: RespondTaskApprovalUseCase
  readonly refreshTaskApproval: RefreshTaskApprovalUseCase
  readonly answerWorkflowAttentionCheckpoint: AnswerWorkflowAttentionCheckpointUseCase
  readonly refreshWorkflowAttentionCheckpoint: RefreshWorkflowAttentionCheckpointUseCase
  readonly loadHarnesses: LoadHarnessesUseCase
  readonly loadSettingsGeneral: LoadSettingsGeneralUseCase
  readonly loadTaskStore: LoadTaskStoreUseCase
  readonly inspectTaskStore: InspectTaskStoreUseCase
  readonly loadNeedsYou: LoadNeedsYouUseCase
  readonly loadWorkflowRun: LoadWorkflowRunUseCase
  readonly loadWorkflowEditor: LoadWorkflowEditorUseCase
  readonly loadWorkflowExecution: LoadWorkflowExecutionUseCase
  readonly loadParallelGroup: LoadParallelGroupUseCase
  readonly loadMessagingCapability: LoadMessagingCapabilityUseCase
  readonly loadPendingLaunchCapability: LoadPendingLaunchCapabilityUseCase
  readonly loadPendingLaunchInventory: LoadPendingLaunchInventoryUseCase
  readonly loadPendingLaunchStatus: LoadPendingLaunchStatusUseCase
  readonly loadRuntimeGate: LoadRuntimeGateUseCase
  readonly performRuntimeGateAction: PerformRuntimeGateActionUseCase
  readonly retryRecentWorkOlder: RetryRecentWorkOlderUseCase
  readonly retryWorkRefresh: RetryWorkRefreshUseCase
}

export function createAppPresenter(deps: Deps): AppPresenter {
  return bindAppPresenter(new AppSession(deps))
}
