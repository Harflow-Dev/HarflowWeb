/**
 * Goal revision facts of a workflow run (HarflowDesign `461e10c`,
 * `v2/scripts/states-run-actions.js`, group "Messages and goal", approved
 * 2026-11-15; decision record "Workflow and capacity states").
 *
 * Observed facts only. Wording lives in presentation.
 */

/** One earlier text of the goal. */
export type WorkflowRunGoalHistoryEntry = {
  readonly revision: number
  readonly text: string
}

/**
 * The engine's `revise_goal` monitor control (`workflow-status --monitor-view`).
 * A refused control carries the engine's reason, shown under the disabled
 * Revise goal (Mac `WorkflowGoalView.swift:74-76`).
 */
export type WorkflowRunGoalControl =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly reason: string }

/**
 * The goal question was answered by the original caller before the person
 * saved (Mac `WorkflowInteractionOutcomeView.swift:15-28`).
 */
export type WorkflowRunGoalAnsweredElsewhere = {
  /** Excerpt of the caller's answer. */
  readonly callerAnswer: string
  /** The person's draft, kept by the engine. */
  readonly savedDraft: string
}

export type WorkflowRunGoalRevision = {
  /** The current revision of the goal; 1 is the original goal. */
  readonly revision: number
  /** Earlier texts, newest first. Empty when the run reports none. */
  readonly history: readonly WorkflowRunGoalHistoryEntry[]
  readonly control: WorkflowRunGoalControl
  /** Null unless the caller answered the goal question first. */
  readonly answeredElsewhere: WorkflowRunGoalAnsweredElsewhere | null
}
