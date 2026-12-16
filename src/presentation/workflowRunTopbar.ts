import type { WorkflowRunObservation } from '../model'

/**
 * Run top bar status and actions (HarflowDesign states-run-actions.js and
 * states-run-questions.js, approved 2026-11-15 / 2026-11-20).
 * Default: the Needs you badge with Pause and Cancel run.
 * Cancelling: a running-style Cancelling badge, no Pause or Cancel run.
 * Paused: the Paused badge; Resume is drawn disabled with the engine reason.
 * Completed: the Done badge; Cancelled: the stop glyph and "Cancelled"
 * (run-message-locks). A settled run has no Pause or Cancel run.
 */
export type WorkflowRunTopbarView = {
  readonly badge: 'attention' | 'cancelling' | 'paused' | 'done' | 'cancelled'
  readonly label: string
  readonly primary: 'pause' | 'resume' | null
  readonly cancel: boolean
  /** Shown as the Resume explanation when Resume is unavailable. */
  readonly resumeReason: string | null
}

export function workflowRunTopbarView(run: WorkflowRunObservation): WorkflowRunTopbarView {
  if (run.phase === 'completed') {
    return { badge: 'done', label: 'Done', primary: null, cancel: false, resumeReason: null }
  }
  if (run.phase === 'cancelled') {
    return { badge: 'cancelled', label: 'Cancelled', primary: null, cancel: false, resumeReason: null }
  }
  if (run.phase === 'cancelling') {
    return { badge: 'cancelling', label: 'Cancelling', primary: null, cancel: false, resumeReason: null }
  }
  if (run.phase === 'paused') {
    return {
      badge: 'paused',
      label: 'Paused',
      primary: 'resume',
      cancel: true,
      resumeReason: run.resumeUnavailableReason
        ? `Resume is unavailable. ${run.resumeUnavailableReason}`
        : null,
    }
  }
  return { badge: 'attention', label: run.statusLabel, primary: 'pause', cancel: true, resumeReason: null }
}
