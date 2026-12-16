import type { WorkflowRunGoalRevision } from '../model'

/**
 * The run's goal block and its revise form (HarflowDesign `461e10c`,
 * `v2/scripts/states-run-actions.js`, group "Messages and goal", approved
 * 2026-11-15): `workflow-run/revise-goal`, `goal-revised`,
 * `revise-goal-unavailable`, `revise-goal-answered-elsewhere` and
 * `revise-goal-failed`.
 */

export const GOAL_COPY = {
  label: 'GOAL',
  /** Mac `WorkflowGoalView.swift:16`. */
  revisionLabel: (revision: number) => `Goal · revision ${revision}`,
  revise: 'Revise goal…',
  /** Mac `WorkflowVM+Goal.swift:16-17`. */
  fieldLabel: 'Revised workflow goal',
  /** Mac `WorkflowGoalView.swift:54`. */
  sharedAnswering: 'The original caller can also answer. Whichever answers first is used.',
  cancel: 'Cancel',
  save: 'Save goal',
  failureTitle: "Couldn't save the goal.",
  draftKept: 'Your draft is preserved.',
  history: 'Revision history',
  historyEntry: (revision: number) => `Revision ${revision}`,
  answeredHead: 'Goal',
  answeredTitle: 'Already answered by the caller',
  answeredExcerpt: 'Answer excerpt',
  answeredDraft: 'Your saved draft',
} as const

/**
 * The open revise form: a presentation choice. The draft is the person's
 * text; `failure` is the engine message of a refused save, if any. Nothing
 * here reaches the engine.
 */
export type WorkflowRunGoalForm = {
  readonly draft: string
  readonly failure: string | null
}

/** How Revise goal… is offered under the goal. */
export type WorkflowRunGoalRevise =
  /** The run reports no revision facts: the control stays unavailable here. */
  | { readonly kind: 'unobserved' }
  /** The engine accepts a revision: the link opens the form. */
  | { readonly kind: 'open' }
  /** The engine refuses a revision now, with its reason. */
  | { readonly kind: 'refused'; readonly reason: string }

export type WorkflowRunGoalView =
  | {
      readonly kind: 'block'
      readonly label: string
      readonly text: string
      readonly assessment: string
      readonly history: readonly { readonly label: string; readonly text: string }[]
      readonly revise: WorkflowRunGoalRevise
    }
  | {
      readonly kind: 'form'
      readonly label: string
      readonly draft: string
      readonly failure: string | null
    }
  | {
      readonly kind: 'answered-elsewhere'
      readonly callerAnswer: string
      readonly savedDraft: string
    }

function revise(revision: WorkflowRunGoalRevision | undefined): WorkflowRunGoalRevise {
  if (revision === undefined) return { kind: 'unobserved' }
  return revision.control.allowed
    ? { kind: 'open' }
    : { kind: 'refused', reason: revision.control.reason }
}

/** True when a form may open (or stay open) for this run. */
export function workflowRunGoalFormAllowed(revision: WorkflowRunGoalRevision | undefined): boolean {
  return (
    revision !== undefined && revision.control.allowed && revision.answeredElsewhere === null
  )
}

/**
 * The goal block of the step pane and the run pane. An answer from the
 * caller replaces the block; an open form replaces it while revision is
 * allowed. The block reads "Goal · revision N" once earlier revisions are
 * reported, and "GOAL" otherwise (the approved base draws "GOAL").
 */
export function workflowRunGoalView(
  goal: { readonly text: string; readonly assessment: string },
  revision: WorkflowRunGoalRevision | undefined,
  form: WorkflowRunGoalForm | null,
): WorkflowRunGoalView {
  if (revision?.answeredElsewhere) {
    return {
      kind: 'answered-elsewhere',
      callerAnswer: revision.answeredElsewhere.callerAnswer,
      savedDraft: revision.answeredElsewhere.savedDraft,
    }
  }
  if (form !== null && revision !== undefined && workflowRunGoalFormAllowed(revision)) {
    return {
      kind: 'form',
      label: GOAL_COPY.revisionLabel(revision.revision),
      draft: form.draft,
      failure: form.failure,
    }
  }
  const history = revision?.history ?? []
  return {
    kind: 'block',
    label:
      revision !== undefined && history.length > 0
        ? GOAL_COPY.revisionLabel(revision.revision)
        : GOAL_COPY.label,
    text: goal.text,
    assessment: goal.assessment,
    history: history.map((entry) => ({
      label: GOAL_COPY.historyEntry(entry.revision),
      text: entry.text,
    })),
    revise: revise(revision),
  }
}
