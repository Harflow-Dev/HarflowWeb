import type { WorkflowRunObservation } from '../model'

/**
 * Orchestrator attention cue (HarflowDesign dbb933a, approved e4e91f0).
 *
 * `run-needs-you` (`workflow-run/orchestrator-attention`): a worker on the
 * run waits for the person. The worker still owns its request and the
 * orchestrator keeps its running status; the cue is run-level only.
 *
 * `orchestrator-needs-you` (`workflow-run/orchestrator-attention-waiting`):
 * the orchestrator itself awaits the person's reply. "Needs you" replaces the
 * running metadata.
 */
export type WorkflowRunOrchestratorCue =
  | 'run-needs-you'
  | 'orchestrator-needs-you'
  | null

export function workflowRunOrchestratorCue(
  run: WorkflowRunObservation,
): WorkflowRunOrchestratorCue {
  if (
    run.phase === 'cancelling' ||
    run.phase === 'cancelled' ||
    run.phase === 'completed'
  ) {
    return null
  }
  if (run.orchestrator.conversation?.episode?.state === 'awaiting_caller') {
    return 'orchestrator-needs-you'
  }
  return run.nodes.some((node) => node.status === 'needs-you') ? 'run-needs-you' : null
}

/** Whether the card opens the orchestrator conversation pane. */
export function workflowRunOrchestratorSelectable(run: WorkflowRunObservation): boolean {
  return run.orchestrator.conversation !== null
}

/** Accessible name of the run's orchestrator card, as the drawings label it. */
export function workflowRunOrchestratorName(
  cue: WorkflowRunOrchestratorCue,
  selected = false,
): string {
  const parts = ['Orchestrator', 'locked']
  if (selected) parts.push('selected')
  if (cue === 'run-needs-you') parts.push('run needs you')
  if (cue === 'orchestrator-needs-you') parts.push('needs you')
  return parts.join(', ')
}
