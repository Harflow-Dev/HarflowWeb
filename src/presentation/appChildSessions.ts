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
  RefreshTaskApprovalUseCase,
  PerformRuntimeGateActionUseCase,
  RefreshWorkflowAttentionCheckpointUseCase,
  RespondTaskApprovalUseCase,
  RetryRecentWorkOlderUseCase,
  RetryWorkRefreshUseCase,
  StartTaskUseCase,
} from '../application'
import type { AppRoute, AppScreenState, SettingsSection } from './appState'
import { HarnessesSession } from './harnessesSession'
import { NeedsYouSession } from './needsYouSession'
import { ParallelGroupSession } from './parallelGroupSession'
import { PendingLaunchesSession } from './pendingLaunchesSession'
import { PresenterSession } from './presenterSession'
import { ResourcesSession } from './resourcesSession'
import { RuntimeGateSession } from './runtimeGateSession'
import { SettingsGeneralSession } from './settingsGeneralSession'
import { StatisticsSession } from './statisticsSession'
import { TaskApprovalRegistry } from './taskApprovalRegistry'
import { TaskSession } from './taskSession'
import { TaskStoreSession } from './taskStoreSession'
import { WorkflowEditorSession } from './workflowEditorSession'
import { WorkflowExecutionSession } from './workflowExecutionSession'
import { WorkflowsSession } from './workflowsSession'

export type AppSessionDeps = {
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
  readonly respondTaskApproval: RespondTaskApprovalUseCase
  readonly refreshTaskApproval: RefreshTaskApprovalUseCase
  readonly answerWorkflowAttentionCheckpoint: AnswerWorkflowAttentionCheckpointUseCase
  readonly refreshWorkflowAttentionCheckpoint: RefreshWorkflowAttentionCheckpointUseCase
  readonly retryRecentWorkOlder: RetryRecentWorkOlderUseCase
  readonly retryWorkRefresh: RetryWorkRefreshUseCase
}

export type AppChildSessions = {
  readonly newTask: PresenterSession
  readonly workflows: WorkflowsSession
  readonly resources: ResourcesSession
  readonly statistics: StatisticsSession
  readonly task: TaskSession
  readonly harnesses: HarnessesSession
  readonly settingsGeneral: SettingsGeneralSession
  readonly taskStore: TaskStoreSession
  readonly needsYou: NeedsYouSession
  readonly workflowEditor: WorkflowEditorSession
  readonly workflowExecution: WorkflowExecutionSession
  readonly parallelGroup: ParallelGroupSession
  readonly pendingLaunches: PendingLaunchesSession
  readonly runtimeGate: RuntimeGateSession
}

export function createAppChildSessions(deps: AppSessionDeps): AppChildSessions {
  const taskApprovals = new TaskApprovalRegistry()
  return {
    newTask: new PresenterSession({
      loadContext: deps.loadContext,
      startTask: deps.startTask,
      retryRecentWorkOlder: deps.retryRecentWorkOlder,
      retryWorkRefresh: deps.retryWorkRefresh,
    }),
    workflows: new WorkflowsSession(deps.loadWorkflows, deps.loadWorkflowRun),
    resources: new ResourcesSession(deps.loadResources),
    statistics: new StatisticsSession(deps.loadStatistics),
    task: new TaskSession(
      deps.loadTask,
      deps.loadTaskChanges,
      deps.loadTaskEvents,
      deps.loadMessagingCapability,
      taskApprovals,
      deps.respondTaskApproval,
      deps.refreshTaskApproval,
      deps.loadTaskArtifacts,
    ),
    harnesses: new HarnessesSession(deps.loadHarnesses),
    settingsGeneral: new SettingsGeneralSession(deps.loadSettingsGeneral),
    taskStore: new TaskStoreSession(deps.loadTaskStore, deps.inspectTaskStore),
    needsYou: new NeedsYouSession(
      deps.loadNeedsYou,
      taskApprovals,
      deps.respondTaskApproval,
      deps.refreshTaskApproval,
      deps.answerWorkflowAttentionCheckpoint,
      deps.refreshWorkflowAttentionCheckpoint,
    ),
    workflowEditor: new WorkflowEditorSession(deps.loadWorkflowEditor),
    workflowExecution: new WorkflowExecutionSession(
      deps.loadWorkflowExecution,
      deps.loadMessagingCapability,
    ),
    parallelGroup: new ParallelGroupSession(deps.loadParallelGroup),
    pendingLaunches: new PendingLaunchesSession(
      deps.loadPendingLaunchCapability,
      deps.loadPendingLaunchInventory,
      deps.loadPendingLaunchStatus,
    ),
    runtimeGate: new RuntimeGateSession(
      deps.loadRuntimeGate,
      deps.performRuntimeGateAction,
    ),
  }
}

export function subscribeAppChildSessions(
  children: AppChildSessions,
  onChange: () => void,
): void {
  children.newTask.subscribe(onChange)
  children.workflows.subscribe(onChange)
  children.resources.subscribe(onChange)
  children.statistics.subscribe(onChange)
  children.task.subscribe(onChange)
  children.harnesses.subscribe(onChange)
  children.settingsGeneral.subscribe(onChange)
  children.taskStore.subscribe(onChange)
  children.needsYou.subscribe(onChange)
  children.workflowEditor.subscribe(onChange)
  children.workflowExecution.subscribe(onChange)
  children.parallelGroup.subscribe(onChange)
  children.pendingLaunches.subscribe(onChange)
  children.runtimeGate.subscribe(onChange)
}

export function disposeAppChildSessions(children: AppChildSessions): void {
  children.newTask.dispose()
  children.workflows.dispose()
  children.resources.dispose()
  children.statistics.dispose()
  children.task.dispose()
  children.harnesses.dispose()
  children.settingsGeneral.dispose()
  children.taskStore.dispose()
  children.needsYou.dispose()
  children.workflowEditor.dispose()
  children.workflowExecution.dispose()
  children.parallelGroup.dispose()
  children.pendingLaunches.dispose()
  children.runtimeGate.dispose()
}

export function buildAppSnapshot(
  route: AppRoute,
  settingsSection: SettingsSection,
  children: AppChildSessions,
  settingsOverGate: boolean,
): AppScreenState {
  return {
    route,
    newTask: children.newTask.getState(),
    workflows: children.workflows.getState(),
    resources: children.resources.getState(),
    statistics: children.statistics.getState(),
    task: children.task.getState(),
    settingsSection,
    settingsGeneral: children.settingsGeneral.getState(),
    taskStore: children.taskStore.getState(),
    settingsOverGate,
    harnesses: children.harnesses.getState(),
    needsYou: children.needsYou.getState(),
    workflowEditor: children.workflowEditor.getState(),
    workflowExecution: children.workflowExecution.getState(),
    parallelGroup: children.parallelGroup.getState(),
    pendingLaunches: children.pendingLaunches.getState(),
    runtimeGate: children.runtimeGate.getState(),
  }
}
