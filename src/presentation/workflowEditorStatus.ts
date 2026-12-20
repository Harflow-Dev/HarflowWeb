import type {
  WorkflowEditorDefinition,
  WorkflowMissingReference,
  WorkflowSavedVersion,
} from '../model'
import {
  workflowDraftDirty,
  workflowNameMissing,
  type WorkflowEditorDraftState,
} from './workflowEditorDraft'

export const WORKFLOW_CONFLICT_CHANGED =
  'The saved workflow changed or was replaced. Your draft is preserved. Save a copy and reload to reconcile it.'
export const WORKFLOW_CONFLICT_UNREADABLE =
  'The current saved workflow could not be read. It may have been deleted. Your unsaved draft is preserved.'
export const WORKFLOW_NAME_REQUIRED = 'Enter a workflow name.'
export const WORKFLOW_CHECKING = 'Checking workflow…'

/** The editor's status row, derived from the load, the draft and the validator. */
export type WorkflowEditorStatus =
  | { readonly kind: 'clean' }
  | { readonly kind: 'ready' }
  | { readonly kind: 'checking' }
  | { readonly kind: 'name-required' }
  | {
      readonly kind: 'problem'
      readonly message: string
      /** True only for an invalid draft; an unavailable validator blocks nothing it can name. */
      readonly blocksSave: boolean
    }
  | {
      readonly kind: 'missing'
      readonly count: number
      readonly references: readonly WorkflowMissingReference[]
      readonly mayBeMore: boolean
    }
  | { readonly kind: 'conflict'; readonly message: string; readonly detail: string | null }

export function workflowEditorStatus(
  definition: WorkflowEditorDefinition,
  draft: WorkflowEditorDraftState,
  savedVersion: WorkflowSavedVersion | undefined,
): WorkflowEditorStatus {
  if (savedVersion?.kind === 'changed') {
    return { kind: 'conflict', message: WORKFLOW_CONFLICT_CHANGED, detail: null }
  }
  if (savedVersion?.kind === 'unreadable') {
    return { kind: 'conflict', message: WORKFLOW_CONFLICT_UNREADABLE, detail: savedVersion.detail }
  }
  if (workflowNameMissing(definition, draft)) return { kind: 'name-required' }
  if (!workflowDraftDirty(definition, draft)) return { kind: 'clean' }
  const check = draft.check
  if (check.kind !== 'answered') return { kind: 'checking' }
  const result = check.validation
  if (result.kind === 'valid') return { kind: 'ready' }
  if (result.kind === 'missing-children') {
    return { kind: 'missing', count: result.count, references: result.references, mayBeMore: result.mayBeMore }
  }
  return { kind: 'problem', message: result.message, blocksSave: result.kind === 'invalid' }
}

/** "6 nodes · 2 on demand": path nodes other than Start and End, and on-demand nodes. */
export function workflowEditorCounts(definition: WorkflowEditorDefinition): string {
  const nodes = definition.nodes.filter(
    (node) => node.placement === 'path' && node.visual !== 'terminal',
  ).length
  const demand = definition.nodes.filter((node) => node.visual === 'ondemand').length
  return `${nodes} nodes · ${demand} on demand`
}

/** 1-based position among path nodes other than Start and End, for dialog lists. */
export function workflowNodeOrdinal(definition: WorkflowEditorDefinition, id: string): number {
  const path = definition.nodes.filter(
    (node) => node.placement === 'path' && node.visual !== 'terminal',
  )
  return path.findIndex((node) => node.id === id) + 1
}
