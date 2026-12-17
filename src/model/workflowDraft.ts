import type { WorkflowId, WorkflowNodeId } from './ids'

/** One edited field value. Text, stepper values are strings; switches are booleans. */
export type WorkflowDraftValue = string | boolean

/** Edited values keyed by {@link workflowDraftKey}. Unedited fields keep the definition value. */
export type WorkflowDraftEdits = Readonly<Record<string, WorkflowDraftValue>>

export function workflowDraftKey(nodeId: WorkflowNodeId, fieldId: string): string {
  return `${nodeId}::${fieldId}`
}

export type WorkflowDraft = {
  /** Draft name of a never-saved workflow; null for a saved workflow (no rename). */
  readonly name: string | null
  readonly edits: WorkflowDraftEdits
}

export type ValidateWorkflowDraftRequest = {
  readonly workflowId: WorkflowId
  readonly draft: WorkflowDraft
}

export type WorkflowMissingReference = {
  /** Path through child workflows, e.g. "Release checklist → Security sweep". */
  readonly path: string
  /** Node in this workflow that the path starts from, when it is one. */
  readonly nodeId: WorkflowNodeId | null
}

/** Validator answer for one draft. Unavailable is not valid. */
export type WorkflowValidation =
  | { readonly kind: 'valid' }
  | { readonly kind: 'invalid'; readonly message: string }
  | { readonly kind: 'unavailable'; readonly message: string }
  | {
      readonly kind: 'missing-children'
      readonly count: number
      readonly references: readonly WorkflowMissingReference[]
      /** The validator stops early; more references may remain after repairs. */
      readonly mayBeMore: boolean
    }

/** Whether the saved workflow still matches the revision the draft started from. */
export type WorkflowSavedVersion =
  | { readonly kind: 'current' }
  | { readonly kind: 'changed' }
  | { readonly kind: 'unreadable'; readonly detail: string }

export const WORKFLOW_VALIDATOR_NO_ANSWER =
  'Unable to validate workflow. The validator did not respond.'
