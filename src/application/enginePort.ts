import type {
  AnswerWorkflowAttentionCheckpointRequest,
  ApprovalRespondOutcome,
  ContextLoad,
  HarnessesLoad,
  NeedsYouLoad,
  ObservationHandle,
  ParallelGroupId,
  ParallelGroupLoad,
  MessagingCapabilityLoad,
  PendingLaunchCapabilityLoad,
  PendingLaunchId,
  PendingLaunchInventoryLoad,
  PendingLaunchStatusLoad,
  RecentWorkOlderLoad,
  RecentWorkOlderQuery,
  ResourcesLoad,
  RespondTaskApprovalRequest,
  RuntimeGateAction,
  RuntimeGateActionOutcome,
  RuntimeGateLoad,
  SettingsGeneralLoad,
  StartTaskOutcome,
  StartTaskRequest,
  StatisticsLoad,
  StatisticsRangeId,
  TaskApprovalRequest,
  TaskChangesLoad,
  TaskChangesQuery,
  TaskEventsLoad,
  TaskEventsOlderLoad,
  TaskEventsOlderQuery,
  TaskEventsQuery,
  TaskArtifactsQuery,
  TaskArtifactsRead,
  TaskId,
  TaskLoad,
  TaskStoreLoad,
  WorkRefreshOutcome,
  WorkflowCheckpointAnswerOutcome,
  WorkflowCheckpointRefreshResult,
  WorkflowEditorLoad,
  ValidateWorkflowDraftRequest,
  WorkflowValidation,
  WorkflowId,
  WorkflowRunContextLoad,
  WorkflowRunId,
  WorkflowRunLoad,
  WorkflowsLoad,
} from '../model'

/**
 * Slice-sized EnginePort: new-task, workflows, resources, statistics,
 * task transcript, and completed-task changes observation.
 * Future production path: browser → authenticated Web server → harflow-ctl.
 * The browser never invokes ctl, MCP, or engine SQLite directly.
 */
export type EnginePort = {
  /**
   * Read composer context and sidebar presentation data.
   * Sidebar task rows outside this slice remain unavailable destinations.
   */
  observeContext(
    onUpdate: (load: ContextLoad) => void,
  ): ObservationHandle

  /**
   * Read workflow definition summaries for the Workflows list.
   * Mock-only presentation — not a public ctl catalog claim.
   */
  observeWorkflows(
    onUpdate: (load: WorkflowsLoad) => void,
  ): ObservationHandle

  /**
   * Read run-form context for one workflow definition.
   * Unmapped ids are unavailable — never a fallback definition.
   * Mock-only — not workflow execution.
   */
  observeWorkflowRun(
    workflowId: WorkflowId,
    onUpdate: (load: WorkflowRunContextLoad) => void,
  ): ObservationHandle

  /**
   * Read one workflow definition for the read-only editor preview.
   * Unmapped ids are unavailable — never a similarly titled definition.
   * Mock-only — not definition editing or execution.
   */
  observeWorkflowEditor(
    workflowId: WorkflowId,
    onUpdate: (load: WorkflowEditorLoad) => void,
  ): ObservationHandle

  /**
   * Read one running workflow graph.
   * The key is a run id, not a workflow definition id.
   * Unmapped and mismatched runs stay unavailable.
   * Mock-only — not execution, pause, cancel, or approval authority.
   */
  observeWorkflowExecution(
    runId: WorkflowRunId,
    onUpdate: (load: WorkflowRunLoad) => void,
  ): ObservationHandle

  /**
   * Read one Parallel group for an explicit group id.
   * Unmapped ids must yield unavailable — never another group's lanes.
   * Mock-only — not a public ctl Parallel group protocol.
   */
  observeParallelGroup(
    groupId: ParallelGroupId,
    onUpdate: (load: ParallelGroupLoad) => void,
  ): ObservationHandle

  /**
   * Read harness slot usage, holders, and waiters.
   * Mock-only presentation — not a public ctl resources claim.
   */
  observeResources(
    onUpdate: (load: ResourcesLoad) => void,
  ): ObservationHandle

  /**
   * Read statistics for an explicit range. Range changes must start a new
   * observation; late responses for other ranges must be ignored by the session.
   * Mock-only presentation — not a public ctl statistics claim.
   */
  observeStatistics(
    range: StatisticsRangeId,
    onUpdate: (load: StatisticsLoad) => void,
  ): ObservationHandle

  /**
   * Read a running-task transcript for an explicit task id.
   * Unmapped ids must yield unavailable — never a fallback transcript.
   * Mock-only presentation — not a public ctl transcript protocol.
   */
  observeTask(
    taskId: TaskId,
    onUpdate: (load: TaskLoad) => void,
  ): ObservationHandle

  /**
   * Read recorded repository changes for an explicit task + selected path.
   * Unmapped ids must yield unavailable — never another task’s diff.
   * Mock-only presentation — not a public ctl changes/diff protocol.
   */
  observeTaskChanges(
    query: TaskChangesQuery,
    onUpdate: (load: TaskChangesLoad) => void,
  ): ObservationHandle

  /**
   * Read stored public events for an explicit task id.
   * Unmapped ids must yield unavailable — never another task’s history.
   * Mock-only presentation — not a public ctl events protocol.
   */
  observeTaskEvents(
    query: TaskEventsQuery,
    onUpdate: (load: TaskEventsLoad) => void,
  ): ObservationHandle

  /**
   * Read one page of artifact references for an explicit task id
   * (task-artifacts.v1). Answers once. Unmapped ids never yield another
   * task's references.
   */
  readTaskArtifacts(
    query: TaskArtifactsQuery,
    onUpdate: (read: TaskArtifactsRead) => void,
  ): ObservationHandle

  /**
   * Read the page of public events before an `older_cursor`. Answers once:
   * a page, or a cursor refusal meaning reload from the newest page.
   * Mock-only presentation — not a public ctl events protocol.
   */
  observeTaskEventsOlder(
    query: TaskEventsOlderQuery,
    onUpdate: (load: TaskEventsOlderLoad) => void,
  ): ObservationHandle

  /**
   * Re-read one older Recent work page from an opaque cursor.
   * Answers once. Explicit user Retry only — never automatic.
   * Mock-only — keyed like task-list-page; not a live ctl claim.
   */
  observeRecentWorkOlder(
    query: RecentWorkOlderQuery,
    onUpdate: (load: RecentWorkOlderLoad) => void,
  ): ObservationHandle

  /**
   * Explicit Retry after a work refresh failure. Answers once with refreshed
   * or failed. Mock-only — not a public ctl claim; does not restart
   * observeContext (composer state rides on the live context observation).
   */
  observeWorkRefresh(
    onUpdate: (outcome: WorkRefreshOutcome) => void,
  ): ObservationHandle

  /**
   * Read harness installation, MCP registration, and qualification.
   * The three facts stay independent. Mock-only — not a host probe,
   * not MCP approval management, and not a public ctl claim.
   */
  observeHarnesses(
    onUpdate: (load: HarnessesLoad) => void,
  ): ObservationHandle

  /**
   * Read Settings General facts: runtime readiness. Unknown is not ready.
   * Mock-only — not a host probe, not an update check, and not a public
   * ctl claim. Task store compatibility uses observeTaskStore.
   */
  observeSettingsGeneral(
    onUpdate: (load: SettingsGeneralLoad) => void,
  ): ObservationHandle

  /**
   * Read task store compatibility. Observed only while the runtime gate
   * is ready. Mock-only — not a host probe or public ctl claim.
   */
  observeTaskStore(
    onUpdate: (load: TaskStoreLoad) => void,
  ): ObservationHandle

  /**
   * Explicit Inspect task store. Outcome publishes through observeTaskStore
   * (`inspecting`, then the next fact or `inspect_failed`). Mock-only.
   */
  inspectTaskStore(): ObservationHandle

  /**
   * Read the managed-runtime gate observation (checking, install, update,
   * listing, failure). Mock-only — not a public ctl or harflow-setup claim;
   * Web has no runtime-management engine API today.
   */
  observeRuntimeGate(
    onUpdate: (load: RuntimeGateLoad) => void,
  ): ObservationHandle

  /**
   * Explicit Install / Update / Retry setup / Retry loading. Never automatic.
   * Mock-only — not a ctl operation for the Web.
   */
  performRuntimeGateAction(
    action: RuntimeGateAction,
  ): Promise<RuntimeGateActionOutcome>

  /**
   * Read approvals and questions that need the owner.
   * Unknown coverage is not an empty inbox.
   * Mock-only — not approval authority or a public ctl claim.
   */
  observeNeedsYou(
    onUpdate: (load: NeedsYouLoad) => void,
  ): ObservationHandle

  /**
   * Whether this engine reports `task-pending-launch.v1`.
   * Mock-only — not a public ctl capability probe claim.
   */
  observePendingLaunchCapability(
    onUpdate: (load: PendingLaunchCapabilityLoad) => void,
  ): ObservationHandle

  /**
   * Whether this engine reports the `messaging.v1` handshake capability.
   * Mock-only — not a public ctl capability probe claim.
   */
  observeMessagingCapability(
    onUpdate: (load: MessagingCapabilityLoad) => void,
  ): ObservationHandle

  /**
   * Bounded pending-launch inventory page.
   * Mock-only — not a public ctl inventory claim.
   */
  observePendingLaunchInventory(
    onUpdate: (load: PendingLaunchInventoryLoad) => void,
  ): ObservationHandle

  /**
   * Status for one exact pending-launch ID.
   * Unmapped ids yield not_found. Mock-only.
   */
  observePendingLaunchStatus(
    launchId: PendingLaunchId,
    onUpdate: (load: PendingLaunchStatusLoad) => void,
  ): ObservationHandle

  /**
   * Request a task start. Outcomes distinguish accepted / refused / unknown.
   * Unknown forbids automatic retry.
   */
  startTask(request: StartTaskRequest): Promise<StartTaskOutcome>

  /**
   * Respond to one approval request (approve or reject).
   * Typed refusals are acknowledgement outcomes, never ledger fields.
   * Mock-only — not a public ctl claim.
   */
  respondTaskApproval(
    request: RespondTaskApprovalRequest,
  ): Promise<ApprovalRespondOutcome>

  /**
   * Re-read one approval ledger row read-only (no resubmit).
   * Mock-only — not a public ctl claim.
   */
  refreshTaskApproval(
    taskId: TaskId,
    requestId: string,
  ): Promise<TaskApprovalRequest | null>

  /**
   * Answer one workflow attention checkpoint with its token.
   * Typed `attention_checkpoint_stale` means the answer was not applied.
   * Mock-only — not a public ctl claim.
   */
  answerWorkflowAttentionCheckpoint(
    request: AnswerWorkflowAttentionCheckpointRequest,
  ): Promise<WorkflowCheckpointAnswerOutcome>

  /**
   * Re-read one workflow attention checkpoint token read-only (no resubmit).
   * Mock-only — not a public ctl claim.
   */
  refreshWorkflowAttentionCheckpoint(
    workflowRunId: WorkflowRunId,
  ): Promise<WorkflowCheckpointRefreshResult>

  /**
   * Validate one unsaved workflow draft. Answers only; nothing is saved.
   * Mock-only — Harflow web has no engine validate, save, delete or
   * generate operation for workflows today.
   */
  validateWorkflowDraft(
    request: ValidateWorkflowDraftRequest,
  ): Promise<WorkflowValidation>
}
