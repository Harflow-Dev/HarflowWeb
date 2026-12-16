import type { RunMessageLockScenarioId } from './scenarioIdsRunMessageLocks'

/** Scenario ids for approved node message and goal states (Design 461e10c, "Messages and goal"). */
export type RunActionScenarioId =
  | 'workflow-run-node-message-queued'
  | 'workflow-run-node-message-refused'
  | 'workflow-run-node-message-unavailable'
  | 'workflow-run-messages-unsupported'
  | 'workflow-run-revise-goal'
  | 'workflow-run-goal-revised'
  | 'workflow-run-revise-goal-unavailable'
  | 'workflow-run-revise-goal-answered-elsewhere'
  | 'workflow-run-revise-goal-failed'

/** Run message lock, node message and goal scenario ids together. */
export type RunMessagesScenarioId = RunMessageLockScenarioId | RunActionScenarioId
