/** Scenario ids for approved run message lock states (Design 461e10c, run-message-locks). */
export type RunMessageLockScenarioId =
  | 'workflow-run-lanes-completed'
  | 'workflow-run-lanes-completed-minimum'
  | 'workflow-run-lanes-cancelling'
  | 'workflow-run-lanes-cancelling-minimum'
  | 'workflow-run-cancelled-node-locked'
  | 'workflow-run-cancelled-node-locked-minimum'
  | 'workflow-run-cancelled-orchestrator-locked'
  | 'workflow-run-cancelled-orchestrator-locked-minimum'
  | 'workflow-run-lanes-unsupported'
  | 'workflow-run-lanes-unsupported-minimum'
