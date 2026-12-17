import type {
  WorkflowDraft,
  WorkflowDraftEdits,
  WorkflowBuilderSession,
  WorkflowDraftValue,
  WorkflowEditorDefinition,
  WorkflowEditorField,
  WorkflowEditorNode,
  WorkflowNodeId,
  WorkflowValidation,
} from '../model'
import { findWorkflowEditorNode, workflowDraftKey } from '../model'

export type WorkflowEditorCheck =
  | { readonly kind: 'idle' }
  | { readonly kind: 'checking' }
  | { readonly kind: 'answered'; readonly validation: WorkflowValidation }

export type WorkflowEditorDialog = 'discard' | 'replace-missing' | 'delete' | 'agent-request'

/** Unsaved draft and its chrome for one workflow. Lives only in this session. */
export type WorkflowEditorDraftState = {
  readonly edits: WorkflowDraftEdits
  /** Draft name of a never-saved workflow. */
  readonly name: string
  readonly check: WorkflowEditorCheck
  readonly dialog: WorkflowEditorDialog | null
  readonly missingMenuOpen: boolean
  readonly moreMenuOpen: boolean
  /** Engine message of a refused save (seeded outcome; web has no save operation). */
  readonly saveFailure: string | null
  /** Engine message of a refused delete (seeded outcome; web has no delete operation). */
  readonly deleteFailure: string | null
  /** Text of the Edit with agent request sheet. */
  readonly agentRequest: string
  /** Edit with agent run shown over the editor (seeded; web has no builder operation). */
  readonly builder: WorkflowBuilderSession | null
  /** Incremented to ask the view to focus the name field. */
  readonly nameFocusRequest: number
}

export const EMPTY_WORKFLOW_DRAFT: WorkflowEditorDraftState = {
  edits: {},
  name: '',
  check: { kind: 'idle' },
  dialog: null,
  missingMenuOpen: false,
  moreMenuOpen: false,
  saveFailure: null,
  deleteFailure: null,
  agentRequest: '',
  builder: null,
  nameFocusRequest: 0,
}

/** Commands from the editor view (and scenario seeds). */
export type WorkflowEditorCommand =
  | {
      readonly kind: 'field'
      readonly nodeId: WorkflowNodeId
      readonly fieldId: string
      readonly value: WorkflowDraftValue
    }
  | { readonly kind: 'name'; readonly value: string }
  | { readonly kind: 'dialog'; readonly dialog: WorkflowEditorDialog | null }
  | { readonly kind: 'discard' }
  | { readonly kind: 'missing-menu'; readonly open: boolean }
  | { readonly kind: 'retry' }
  | { readonly kind: 'focus-name' }
  /** Seeded outcome of an earlier save attempt; nothing here saves. */
  | { readonly kind: 'save-failed'; readonly message: string }
  | { readonly kind: 'more-menu'; readonly open: boolean }
  /** Seeded outcome of an earlier delete attempt; nothing here deletes. */
  | { readonly kind: 'delete-failed'; readonly message: string }
  | { readonly kind: 'agent-request'; readonly value: string }
  /** Seeded builder run; nothing here starts the builder. */
  | { readonly kind: 'builder-shown'; readonly session: WorkflowBuilderSession }
  /** Leave Edit with agent and return to the canvas. */
  | { readonly kind: 'builder-return' }

export function workflowDraftDirty(
  definition: WorkflowEditorDefinition,
  draft: WorkflowEditorDraftState,
): boolean {
  return definition.neverSaved === true || Object.keys(draft.edits).length > 0
}

/** Text, switches and steppers outside Start and End. Choices need option lists web lacks. */
export function workflowFieldEditable(node: WorkflowEditorNode, field: WorkflowEditorField): boolean {
  if (node.visual === 'terminal') return false
  return field.kind === 'text' || field.kind === 'switch' || field.kind === 'stepper'
}

export function findWorkflowField(
  definition: WorkflowEditorDefinition,
  nodeId: WorkflowNodeId,
  fieldId: string,
): { readonly node: WorkflowEditorNode; readonly field: WorkflowEditorField } | null {
  const node = findWorkflowEditorNode(definition, nodeId)
  if (!node) return null
  for (const section of node.sections) {
    const field = section.fields.find((entry) => entry.id === fieldId)
    if (field) return { node, field }
  }
  return null
}

export function originalFieldValue(field: WorkflowEditorField): WorkflowDraftValue | null {
  if (field.kind === 'switch') return field.checked
  if (field.kind === 'text' || field.kind === 'stepper') return field.value
  return null
}

/** Value shown for a field: the draft edit, else the loaded value. */
export function draftFieldValue(
  edits: WorkflowDraftEdits,
  nodeId: WorkflowNodeId,
  field: WorkflowEditorField,
): WorkflowDraftValue | null {
  const edited = edits[workflowDraftKey(nodeId, field.id)]
  return edited !== undefined ? edited : originalFieldValue(field)
}

/** Edits with one value applied; a value equal to the loaded one drops the edit. */
export function applyFieldEdit(
  edits: WorkflowDraftEdits,
  nodeId: WorkflowNodeId,
  field: WorkflowEditorField,
  value: WorkflowDraftValue,
): WorkflowDraftEdits {
  const key = workflowDraftKey(nodeId, field.id)
  const next = { ...edits }
  if (value === originalFieldValue(field)) delete next[key]
  else next[key] = value
  return next
}

/** Node titles follow an edited, nonblank Node name. */
export function displayDefinition(
  definition: WorkflowEditorDefinition,
  edits: WorkflowDraftEdits,
): WorkflowEditorDefinition {
  if (Object.keys(edits).length === 0) return definition
  return {
    ...definition,
    nodes: definition.nodes.map((node) => {
      const name = edits[workflowDraftKey(node.id, 'name')]
      return typeof name === 'string' && name.trim() !== '' ? { ...node, title: name } : node
    }),
  }
}

export function workflowDraftRequest(
  definition: WorkflowEditorDefinition,
  draft: WorkflowEditorDraftState,
): WorkflowDraft {
  return { name: definition.neverSaved === true ? draft.name : null, edits: draft.edits }
}

/** A never-saved workflow with a blank name is not sent to the validator. */
export function workflowNameMissing(
  definition: WorkflowEditorDefinition,
  draft: WorkflowEditorDraftState,
): boolean {
  return definition.neverSaved === true && draft.name.trim() === ''
}
