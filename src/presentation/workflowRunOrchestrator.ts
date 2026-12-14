import type { WorkflowRunObservation } from '../model'

/**
 * Orchestrator attention cue (HarflowDesign dbb933a, approved e4e91f0,
 * `workflow-run/orchestrator-attention`).
 *
 * `run-needs-you`: a worker on the run waits for the person. The worker still
 * owns its request and the orchestrator keeps its running status; the cue is
 * run-level only and adds no interaction.
 */
export type WorkflowRunOrchestratorCue = 'run-needs-you' | null

export function workflowRunOrchestratorCue(
  run: WorkflowRunObservation,
): WorkflowRunOrchestratorCue {
  return run.nodes.some((node) => node.status === 'needs-you') ? 'run-needs-you' : null
}

/** Accessible name of the run's orchestrator card, as the drawing labels it. */
export function workflowRunOrchestratorName(cue: WorkflowRunOrchestratorCue): string {
  return cue === 'run-needs-you'
    ? 'Orchestrator, locked, run needs you'
    : 'Orchestrator, locked'
}
