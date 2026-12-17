import type { WorkflowId, WorkflowNodeId, WorkflowRunId } from './ids'
import type { InlineRun } from './task'
import type { WorkflowNodeFrame } from './workflowEditor'
import type {
  WorkflowOrchestratorConversation,
  WorkflowRunPhase,
} from './workflowOrchestratorConversation'
import type { WorkflowRunGoalRevision } from './workflowRunGoal'

/**
 * A running workflow observation.
 * runId is not a workflow definition id. The launch form stays on WorkflowId.
 */

export type WorkflowRunNodeStatus = 'done' | 'needs-you' | 'pending' | 'idle'

export type WorkflowRunNode = {
  readonly id: WorkflowNodeId
  readonly placement: 'path' | 'standalone'
  readonly title: string
  readonly kindLabel: string
  readonly meta: string
  readonly status: WorkflowRunNodeStatus
  readonly frame: WorkflowNodeFrame | null
}

export type WorkflowRunEdge = {
  readonly id: string
  readonly from: WorkflowNodeId
  readonly to: WorkflowNodeId
  readonly active: boolean
}

export type WorkflowRunTool = {
  readonly id: string
  readonly summary: string
  readonly duration: string
  readonly output: string | null
}

export type WorkflowRunApproval = {
  readonly title: string
  readonly source: string
  readonly body: string
  readonly command: string
  readonly access: string
}

/** Mock inspector decision (Design selected-inspector-approvals). */
export type WorkflowInspectorApprovalDecision = 'approve' | 'reject'

/**
 * Expandable task-approval request in the selected workflow inspector.
 * Card fields mirror the Design specimen; the mock does not invent contract
 * fields beyond the drawn request surface.
 */
export type WorkflowInspectorApproval = {
  readonly id: string
  readonly title: string
  readonly source: string
  readonly body: string
  readonly command: string
  readonly access: string
  /** Seed this card open (independent of siblings). */
  readonly defaultOpen?: boolean
  /** Seeded settled outcome (answered-elsewhere specimen). */
  readonly settledDecision?: WorkflowInspectorApprovalDecision
  /** Unix seconds for the settled result time line (fixture fact). */
  readonly settledAt?: number
}

/** Queued reply bubble inside the inspector scroll (node-message-queued). */
export type WorkflowRunQueuedReply = {
  readonly id: string
  readonly text: string
}

export type WorkflowRunDetail = {
  readonly title: string
  readonly statusLabel: string
  readonly goal: string
  readonly assessment: string
  readonly agent: string
  readonly message: string
  readonly tools: readonly WorkflowRunTool[]
  readonly approval: WorkflowRunApproval
  /** When set, replaces the single publish card with expandable requests. */
  readonly inspectorApprovals?: readonly WorkflowInspectorApproval[]
}

/** One recorded call label. Rows are not a selection control. */
export type WorkflowRunCallRow = {
  readonly id: string
  readonly label: string
  readonly highlighted: boolean
}

/** The one call body recorded for an on-demand node. */
export type WorkflowRunOnDemandCall = {
  readonly id: string
  readonly caption: string
  readonly userMessage: string
  readonly agentRuns: readonly InlineRun[]
  readonly tool: WorkflowRunTool
  readonly result: string
}

/**
 * Read-only call inspector for one standalone node on this run.
 * nodeId must be that node's id. Another node's inspector is not a fallback.
 */
export type WorkflowRunOnDemand = {
  readonly nodeId: WorkflowNodeId
  readonly title: string
  readonly caption: string
  readonly introduction: string
  readonly calls: readonly WorkflowRunCallRow[]
  /**
   * The highlighted call body. Null when the node was never called: it has
   * no issued task or child workflow to message yet
   * (Design `workflow-run/node-message-unavailable`).
   */
  readonly call: WorkflowRunOnDemandCall | null
  /** Expandable approval requests in this node's inspector scroll. */
  readonly inspectorApprovals?: readonly WorkflowInspectorApproval[]
  /** Queued outgoing reply at the bottom of the same scroll. */
  readonly queuedReply?: WorkflowRunQueuedReply
  /**
   * Messages queued to the node's issued task and not yet delivered
   * (messaging.v1 `queued`; Design `workflow-run/node-message-queued`).
   * Absent means none. A queued message offers Send now beside Send.
   */
  readonly queuedMessages?: readonly WorkflowRunNodeQueuedMessage[]
}

/** A message queued to an on-demand node. It can still be cancelled. */
export type WorkflowRunNodeQueuedMessage = {
  readonly id: string
  readonly text: string
  /**
   * The engine refused Send now for this message (`interrupt_unsupported`).
   * The message stays queued (Design `workflow-run/node-message-refused`).
   */
  readonly interruptUnsupported?: boolean
}

/** Lane status for the read-only Parallel run view. */
export type WorkflowRunLaneStatus = 'done' | 'running' | 'pending'

/** How a Parallel lane tool head presents its summary. */
export type WorkflowRunLaneToolSummaryKind = 'ran-code' | 'plain'

/** Icon for a Parallel lane tool head. Defaults to terminal when omitted. */
export type WorkflowRunLaneToolIcon = 'file' | 'terminal'

/** One body block inside a Parallel lane. */
export type WorkflowRunLaneBlock =
  | {
      readonly kind: 'agent'
      readonly runs: readonly InlineRun[]
      /** Optional findings list rendered under the agent paragraph. */
      readonly listItems?: readonly (readonly InlineRun[])[]
    }
  | {
      readonly kind: 'tool'
      readonly id: string
      readonly summary: string
      readonly duration: string
      readonly icon?: WorkflowRunLaneToolIcon
      /** Defaults to ran-code (`Ran <code>…</code>`). */
      readonly summaryKind?: WorkflowRunLaneToolSummaryKind
    }
  | { readonly kind: 'result'; readonly text: string }
  | { readonly kind: 'working'; readonly text: string }
  | {
      readonly kind: 'waiting'
      readonly title: string
      readonly caption: string
    }

/**
 * One Parallel lane for this run.
 * Lane ids are observation facts for this run, not graph node ids.
 */
export type WorkflowRunLane = {
  readonly id: string
  readonly title: string
  readonly agentLabel: string
  readonly status: WorkflowRunLaneStatus
  readonly statusMeta: string
  readonly composerName: string
  readonly blocks: readonly WorkflowRunLaneBlock[]
  /** Row that ends a settled lane ("Done · 02:51"). Absent while the lane works. */
  readonly end?: WorkflowRunLaneEnd
  /** Messages queued to this lane and not yet delivered. Absent means none. */
  readonly queuedMessages?: readonly WorkflowRunLaneQueuedMessage[]
}

/** The row that ends a settled Parallel lane: the status word and the clock. */
export type WorkflowRunLaneEnd = {
  readonly kind: 'done' | 'cancelled'
  readonly clock: string
}

/** A message queued to a lane. Queued messages can still be cancelled. */
export type WorkflowRunLaneQueuedMessage = {
  readonly id: string
  readonly text: string
}

/**
 * Parallel observation for this run.
 * Null or empty lanes means Parallel is unavailable.
 */
export type WorkflowRunParallel = {
  readonly lanes: readonly WorkflowRunLane[]
  readonly workingLabel: string
  readonly decisionAttemptsLabel: string
}

/**
 * The run's orchestrator card, first in the Standalone strip.
 * It is not a graph node. Design draws it running ("Choosing the next node").
 * A null conversation means the run has no steering observation: the card
 * stays inert.
 */
export type WorkflowRunOrchestrator = {
  readonly status: 'running'
  readonly meta: string
  readonly conversation: WorkflowOrchestratorConversation | null
}

export type WorkflowRunObservation = {
  readonly runId: WorkflowRunId
  readonly definitionId: WorkflowId
  readonly title: string
  readonly statusLabel: string
  readonly progressLabel: string
  readonly graphLabel: string
  readonly boardWidth: number
  readonly boardHeight: number
  readonly nodes: readonly WorkflowRunNode[]
  readonly orchestrator: WorkflowRunOrchestrator
  /**
   * The goal's revision facts (Design `workflow-run/revise-goal` and the goal
   * states). Absent means the run reports none: Revise goal stays unavailable.
   */
  readonly goalRevision?: WorkflowRunGoalRevision
  /** Absent for the default run that waits for the person. */
  readonly phase?: WorkflowRunPhase
  /** Engine reason of the Resume monitor control while it is unavailable. */
  readonly resumeUnavailableReason?: string
  readonly edges: readonly WorkflowRunEdge[]
  readonly selectedNodeId: WorkflowNodeId
  readonly detail: WorkflowRunDetail
  readonly onDemand: readonly WorkflowRunOnDemand[]
  /** Parallel lanes and footer for this run. Null or empty lanes means unavailable. */
  readonly parallel: WorkflowRunParallel | null
  /**
   * Run pane blocks (Design `workflow-run/parallel-run-pane`). Absent means
   * the run carries no overview: no run pane and no pane toggle.
   */
  readonly overview?: WorkflowRunOverview
}

/** Status of one run plan row. Uses the canonical run glyphs. */
export type WorkflowRunPlanStepStatus = 'done' | 'running' | 'needs-you' | 'pending'

/** One row of the orchestrator's run plan (orchestrator data). */
export type WorkflowRunPlanStep = {
  readonly id: string
  readonly title: string
  readonly status: WorkflowRunPlanStepStatus
}

/**
 * The run pane of a root run with no caller approvals, in the Mac order:
 * Original request, goal, run plan and Technical plan. Goal and assessment
 * come from workflow status; the plans are orchestrator data; the request is
 * the stored task request.
 */
export type WorkflowRunOverview = {
  readonly request: string
  readonly goal: string
  readonly assessment: string
  readonly plan: readonly WorkflowRunPlanStep[]
  readonly technicalPlan: string
}

export type WorkflowRunLoad =
  | {
      readonly kind: 'loading'
      /**
       * The workflow's name while the run loads, when it is already known
       * (Design `workflow-run/loading-known-title`, owner 2026-12-17).
       * Omitted or null: not read yet, so the title shimmers.
       */
      readonly title?: string | null
    }
  | { readonly kind: 'unavailable'; readonly message: string }
  | { readonly kind: 'ready'; readonly run: WorkflowRunObservation }

export const WORKFLOW_RUN_UNAVAILABLE = 'This workflow run is unavailable.'
