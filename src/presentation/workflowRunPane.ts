import type { WorkflowRunObservation, WorkflowRunPlanStepStatus } from '../model'
import type { WorkflowRunViewMode } from './workflowRunParallel'

/**
 * Right side of the run view (HarflowDesign `states-run-questions.js`,
 * decision `parallel-run-pane`, approved 2026-11-20):
 * - `orchestrator`: the selected orchestrator pane.
 * - `on-demand`: the selected on-demand node's inspector.
 * - `run`: the run pane (Original request, goal, run plan, Technical plan).
 * - `step`: the selected step pane (graph-needs-you).
 * - `none`: Parallel lanes with no pane (no overview, or the pane is hidden).
 */
export type WorkflowRunRightSlot = 'orchestrator' | 'on-demand' | 'run' | 'step' | 'none'

export type WorkflowRunPaneLayout = {
  readonly slot: WorkflowRunRightSlot
  /** Null: no toggle in the top bar. Otherwise the toggle and its on state. */
  readonly toggle: { readonly open: boolean } | null
}

export type WorkflowRunPaneInput = {
  readonly view: WorkflowRunViewMode
  readonly orchestratorSelected: boolean
  readonly onDemandSelected: boolean
  readonly noStepSelected: boolean
  readonly runPaneHidden: boolean
}

/**
 * The toggle is drawn where the run pane is the right pane: always in the
 * Parallel view, and in the Graph view while no step is selected. Graph
 * states with a selected step, on-demand node or orchestrator keep their
 * approved top bar without it.
 */
export function workflowRunPaneLayout(
  run: WorkflowRunObservation,
  input: WorkflowRunPaneInput,
): WorkflowRunPaneLayout {
  const overview = run.overview !== undefined
  if (input.view === 'parallel') {
    if (!overview) return { slot: 'none', toggle: null }
    const open = !input.runPaneHidden
    return { slot: open ? 'run' : 'none', toggle: { open } }
  }
  if (input.orchestratorSelected) return { slot: 'orchestrator', toggle: null }
  if (input.onDemandSelected) return { slot: 'on-demand', toggle: null }
  if (overview && input.noStepSelected) {
    const open = !input.runPaneHidden
    return { slot: open ? 'run' : 'none', toggle: { open } }
  }
  return { slot: 'step', toggle: null }
}

/** Accessible name of a run plan row's glyph (terminology.md glyph names). */
export function workflowRunPlanStatusName(status: WorkflowRunPlanStepStatus): string {
  if (status === 'done') return 'Done'
  if (status === 'running') return 'Running'
  if (status === 'needs-you') return 'Needs you'
  return 'Pending'
}
