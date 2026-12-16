import type {
  MessagingCapabilityLoad,
  WorkflowNodeId,
  WorkflowRunId,
  WorkflowRunLoad,
} from '../model'
import type { WorkflowRunGoalForm } from './workflowRunGoal'
import type { WorkflowRunViewMode } from './workflowRunParallel'

export type WorkflowExecutionScreenState = {
  readonly runId: WorkflowRunId | null
  readonly load: WorkflowRunLoad
  /** Presentation choice. Null uses the observation's selected node. */
  readonly selectedNodeId: WorkflowNodeId | null
  /** Presentation choice. The orchestrator card is selected instead of a node. */
  readonly orchestratorSelected: boolean
  /** Presentation choice. Graph when Parallel lanes are missing. */
  readonly viewMode: WorkflowRunViewMode
  /**
   * Presentation choice. The run's step is deselected, so the Graph view
   * shows the run pane (Design `workflow-run/graph-no-selection`).
   */
  readonly noStepSelected: boolean
  /** Presentation choice. The run pane toggle is off ("Show right pane"). */
  readonly runPaneHidden: boolean
  /**
   * The engine's messaging capability (engine-wide, not per run). Unsupported
   * locks the lanes in the unsupported form (Design lanes-unsupported).
   */
  readonly messagingCapability: MessagingCapabilityLoad
  /**
   * Presentation choice. The open revise goal form, or null (Design
   * `workflow-run/revise-goal`). Only while the run allows a revision.
   */
  readonly goalForm: WorkflowRunGoalForm | null
}

/** A change to the run pane choices. Omitted fields keep their value. */
export type WorkflowRunPaneChange = {
  /** False deselects the run's step; true selects it again. */
  readonly stepSelected?: boolean
  readonly hidden?: boolean
}

export function initialWorkflowExecutionState(): WorkflowExecutionScreenState {
  return {
    runId: null,
    load: { kind: 'loading' },
    selectedNodeId: null,
    orchestratorSelected: false,
    viewMode: 'graph',
    noStepSelected: false,
    runPaneHidden: false,
    messagingCapability: { kind: 'loading' },
    goalForm: null,
  }
}
