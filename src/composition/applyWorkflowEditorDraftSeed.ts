import type { NewTaskScenarioSeed } from '../adapters/mock'
import { asWorkflowNodeId } from '../model'
import type { AppPresenter, WorkflowEditorCommand } from '../presentation'

/** Scenario draft for the open workflow editor, as editor commands. */
export function workflowEditorDraftCommands(
  draft: NonNullable<NewTaskScenarioSeed['workflowEditorDraft']>,
): readonly WorkflowEditorCommand[] {
  const commands: WorkflowEditorCommand[] = (draft.edits ?? []).map((entry) => ({
    kind: 'field',
    nodeId: asWorkflowNodeId(entry.nodeId),
    fieldId: entry.fieldId,
    value: entry.value,
  }))
  if (draft.name !== undefined) commands.push({ kind: 'name', value: draft.name })
  if (draft.focusName === true) commands.push({ kind: 'focus-name' })
  if (draft.saveFailure !== undefined) commands.push({ kind: 'save-failed', message: draft.saveFailure })
  if (draft.deleteFailure !== undefined) commands.push({ kind: 'delete-failed', message: draft.deleteFailure })
  if (draft.agentRequest !== undefined) commands.push({ kind: 'agent-request', value: draft.agentRequest })
  if (draft.builder !== undefined) commands.push({ kind: 'builder-shown', session: draft.builder })
  if (draft.missingMenuOpen === true) commands.push({ kind: 'missing-menu', open: true })
  if (draft.moreMenuOpen === true) commands.push({ kind: 'more-menu', open: true })
  if (draft.dialog !== undefined) commands.push({ kind: 'dialog', dialog: draft.dialog })
  return commands
}

export function applyWorkflowEditorDraftSeed(
  presenter: AppPresenter,
  draft: NewTaskScenarioSeed['workflowEditorDraft'],
): void {
  if (draft === undefined) return
  for (const command of workflowEditorDraftCommands(draft)) presenter.editWorkflow(command)
}
