/**
 * Orchestrator conversation on a workflow run (HarflowDesign
 * `workflow-run/orchestrator-selected` and the steering states, approved
 * 2026-11-15 and 2026-11-20; decision records "Workflow and capacity states"
 * and `orchestrator-steering-held.md`).
 *
 * Observed facts only. Wording lives in presentation.
 */

/** One settled exchange with the orchestrator (the person asked, it answered). */
export type WorkflowOrchestratorExchange = {
  readonly id: string
  readonly ask: string
  readonly answer: string
}

/**
 * Steering episode state, as `steering-status` reports it.
 * `in_flight` covers classifying, queued at a boundary, turn reserved and
 * discussing: the person's message is not answered yet.
 */
export type WorkflowOrchestratorEpisodeState =
  | 'in_flight'
  | 'awaiting_caller'
  | 'delivery_unknown'
  | 'stale'
  | 'expired'
  | 'command_refused'
  | 'dismiss_pending_settlement'
  | 'dismissed'

/** The current (or just closed) steering episode. */
export type WorkflowOrchestratorEpisode = {
  readonly id: string
  readonly state: WorkflowOrchestratorEpisodeState
  /** What the person sent in this episode. */
  readonly ask: string
  /** The orchestrator's reply, if any. For `awaiting_caller` it is its question. */
  readonly reply: string | null
  /** Engine refusal reason for `command_refused`. */
  readonly refusalReason: string | null
}

/** Engine refusal of a new steering message while no episode is open. */
export type WorkflowOrchestratorSteeringRefusal = 'steering_question_pending'

export type WorkflowOrchestratorConversation = {
  readonly earlier: readonly WorkflowOrchestratorExchange[]
  readonly episode: WorkflowOrchestratorEpisode | null
  readonly refusal: WorkflowOrchestratorSteeringRefusal | null
}

/**
 * Run lifecycle beyond the default needs-you run. `paused` is a parked run
 * (for example after a dismissed conversation); `cancelling` refuses steering.
 * `completed` and `cancelled` are settled runs (engine statuses), whose
 * composers lock (Design run-message-locks, approved 2026-11-20).
 */
export type WorkflowRunPhase = 'cancelling' | 'paused' | 'completed' | 'cancelled'
