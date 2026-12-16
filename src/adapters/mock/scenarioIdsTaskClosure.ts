/**
 * Task cancel and Continue outcome scenarios, including the contract-closure
 * states approved 2026-11-29 (HarflowDesign e2bfeba) and the Artifacts tab.
 */
export type TaskClosureScenarioId =
  | 'task-cancelled'
  | 'task-continue-starting'
  | 'task-continue-started'
  | 'task-cancelled-partial'
  | 'task-cancelled-partial-complete'
  | 'task-cancelled-partial-unknown'
  | 'task-continue-refused'
  | 'task-continue-refused-marker-stopped'
  | 'task-continue-refused-marker-unattributed'
  | 'task-continue-refused-marker-unknown'
  | 'task-continue-refused-marker-not-stopped'
  | 'task-continue-refused-marker-absent'
  | 'task-artifacts-populated'
  | 'task-artifacts-page-error'
  | 'task-artifacts-empty'
  | 'task-artifacts-loading'
  | 'task-artifacts-error'
  | 'task-artifacts-preparing'
  | 'task-artifacts-unsupported'
