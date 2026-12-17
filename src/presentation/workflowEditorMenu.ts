import type { WorkflowEditorDefinition } from '../model'
import type { WorkflowEditorDialog } from './workflowEditorDraft'

/** Discard and Delete need a saved workflow; a never-saved one has nothing to return to or delete. */
export function dialogAllowed(definition: WorkflowEditorDefinition, dialog: WorkflowEditorDialog): boolean {
  if (dialog === 'discard' || dialog === 'delete') return definition.neverSaved !== true
  return true
}

/** More actions → Delete… is on only for a workflow that has been saved. */
export function workflowDeleteAvailable(definition: WorkflowEditorDefinition): boolean {
  return dialogAllowed(definition, 'delete')
}
