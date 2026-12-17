import type { ScenarioDefinition } from './scenarios'
import { CAPACITY_SCENARIOS } from './scenarioCatalogCapacity'
import { CENTERED_SCENARIOS } from './scenarioCatalogCentered'
import { CENTERED_AMENDMENT_SCENARIOS } from './scenarioCatalogCenteredStates'
import { CENTERED_MODEL_SCENARIOS } from './scenarioCatalogCenteredModel'
import { CENTERED_REPOSITORY_SCENARIOS } from './scenarioCatalogCenteredRepository'
import { ENGINE_STATES_SCENARIOS } from './scenarioCatalogEngineStates'
import { LOADING_SCENARIOS } from './scenarioCatalogLoading'
import { MINIMUM_SCENARIOS } from './scenarioCatalogMinimum'
import { PARALLEL_LANE_SCENARIOS } from './scenarioCatalogParallelLanes'
import { PARALLEL_QUEUED_SCENARIOS } from './scenarioCatalogParallelQueued'
import { PENDING_LAUNCH_SCENARIOS } from './scenarioCatalogPendingLaunches'
import { RUNTIME_GATE_SCENARIOS } from './scenarioCatalogRuntimeGate'
import { SETTINGS_RUNTIME_SCENARIOS } from './scenarioCatalogSettingsRuntime'
import { SETTINGS_HARNESS_STATES_SCENARIOS } from './scenarioCatalogSettingsHarnessStates'
import { SIDEBAR_HISTORY_SCENARIOS } from './scenarioCatalogSidebarHistory'
import { DESIGN_APPROVED_SCENARIOS } from './scenarioCatalogDesignApproved'
import { ORCHESTRATOR_ATTENTION_SCENARIOS } from './scenarioCatalogOrchestratorAttention'
import { RUN_PANE_SCENARIOS } from './scenarioCatalogRunPane'
import { RUN_MESSAGE_LOCK_SCENARIOS } from './scenarioCatalogRunMessageLocks'
import { RUN_ACTION_SCENARIOS } from './scenarioCatalogRunActions'
import { ORCHESTRATOR_CONVERSATION_SCENARIOS } from './scenarioCatalogOrchestratorConversation'
import { INSPECTOR_APPROVAL_SCENARIOS } from './scenarioCatalogInspectorApprovals'
import { NEEDS_YOU_APPROVAL_SCENARIOS } from './scenarioCatalogNeedsYouApprovals'
import { NEEDS_YOU_QUESTION_SCENARIOS } from './scenarioCatalogNeedsYouQuestions'
import { TASK_APPROVAL_SCENARIOS } from './scenarioCatalogTaskApprovals'
import { TASK_CHANGES_SCENARIOS } from './scenarioCatalogTaskChanges'
import { TASK_EVENTS_SCENARIOS } from './scenarioCatalogTaskEvents'
import { TASK_MESSAGES_SCENARIOS } from './scenarioCatalogTaskMessages'
import { TASK_OVERFLOW_SCENARIOS } from './scenarioCatalogTaskOverflow'
import { TASK_PANE_TOPBAR_SCENARIOS } from './scenarioCatalogTaskPaneTopbar'
import { TASK_STATUS_SCENARIOS } from './scenarioCatalogTaskStatuses'
import { TASK_CLOSURE_SCENARIOS } from './scenarioCatalogTaskClosure'
import { TASK_ARTIFACTS_SCENARIOS } from './scenarioCatalogTaskArtifacts'
import { TRANSCRIPT_SCENARIOS } from './scenarioCatalogTranscript'
import { WORKFLOW_EDITING_SCENARIOS } from './scenarioCatalogWorkflowEditing'
import { WORKFLOW_GENERATE_SCENARIOS } from './scenarioCatalogWorkflowGenerate'

/** Spread bundles kept out of scenarioCatalog.ts so it stays under the line budget. */
export const SCENARIO_BUNDLES: readonly ScenarioDefinition[] = [
  ...LOADING_SCENARIOS,
  ...CAPACITY_SCENARIOS,
  ...MINIMUM_SCENARIOS,
  ...CENTERED_SCENARIOS,
  ...CENTERED_AMENDMENT_SCENARIOS,
  ...CENTERED_MODEL_SCENARIOS,
  ...CENTERED_REPOSITORY_SCENARIOS,
  ...SIDEBAR_HISTORY_SCENARIOS,
  ...TRANSCRIPT_SCENARIOS,
  ...PARALLEL_LANE_SCENARIOS,
  ...PARALLEL_QUEUED_SCENARIOS,
  ...PENDING_LAUNCH_SCENARIOS,
  ...TASK_STATUS_SCENARIOS,
  ...TASK_CLOSURE_SCENARIOS,
  ...TASK_ARTIFACTS_SCENARIOS,
  ...WORKFLOW_EDITING_SCENARIOS,
  ...WORKFLOW_GENERATE_SCENARIOS,
  ...TASK_OVERFLOW_SCENARIOS,
  ...TASK_CHANGES_SCENARIOS,
  ...TASK_EVENTS_SCENARIOS.filter((s) => s.id !== 'task-events-loading'),
  ...TASK_PANE_TOPBAR_SCENARIOS,
  ...TASK_MESSAGES_SCENARIOS,
  ...TASK_APPROVAL_SCENARIOS,
  ...NEEDS_YOU_APPROVAL_SCENARIOS,
  ...NEEDS_YOU_QUESTION_SCENARIOS,
  ...DESIGN_APPROVED_SCENARIOS,
  ...RUN_PANE_SCENARIOS,
  ...RUN_MESSAGE_LOCK_SCENARIOS,
  ...RUN_ACTION_SCENARIOS,
  ...ORCHESTRATOR_ATTENTION_SCENARIOS,
  ...ORCHESTRATOR_CONVERSATION_SCENARIOS,
  ...INSPECTOR_APPROVAL_SCENARIOS,
  ...RUNTIME_GATE_SCENARIOS,
  ...ENGINE_STATES_SCENARIOS,
  ...SETTINGS_RUNTIME_SCENARIOS,
  ...SETTINGS_HARNESS_STATES_SCENARIOS,
]
