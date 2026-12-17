/**
 * Workflow editing part 1: validate and save (HarflowDesign e2bfeba,
 * approved 2026-11-15 "Validation and saving" and 2026-11-17 "Workflow name
 * before first save"; no platform limit). Validator answers, saved-version
 * facts and the save failure are mock facts: web has no engine validate,
 * save, delete or generate operation.
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { NewTaskScenarioSeed } from './scenarioSeed'
import type { WorkflowBuilderSession } from '../../model'
import type { ScenarioDefinition } from './scenarios'
import type { WorkflowEditingScenarioId } from './scenarioIdsWorkflowEditing'
import { WORKFLOW_BUILDER_REQUEST, workflowBuilderSession } from './workflowBuilderFixtures'

type Draft = NonNullable<NewTaskScenarioSeed['workflowEditorDraft']>

/** One edit so the draft has unsaved changes (orchestrator Turn limit). */
const DIRTY: Draft = {
  edits: [{ nodeId: 'release-orchestrator', fieldId: 'release-orchestrator-turns', value: '40' }],
}
const LONG_NAME =
  'Release checklist for desktop applications and their independently versioned engines'
export const WORKFLOW_SAVE_FAILED_MESSAGE = 'The workflow catalog is busy. Try again in a moment.'
export const WORKFLOW_DELETE_FAILED_MESSAGE = 'The workflow catalog is busy. Try again in a moment.'

function editing(
  id: WorkflowEditingScenarioId,
  label: string,
  description: string,
  draft: Draft | null,
  minimum = false,
  nodeId?: string,
): ScenarioDefinition {
  return base({
    id,
    label: `Workflow editor · ${label}${minimum ? ' · minimum' : ''}`,
    description,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      ...(minimum ? { frame: 'minimum' as const } : {}),
      openRoute: 'workflows',
      openWorkflowEditorId: 'wf-release-checklist',
      ...(nodeId ? { openWorkflowEditorNodeId: nodeId } : {}),
      ...(draft ? { workflowEditorDraft: draft } : {}),
    },
  })
}

const NAME_ENTRY: readonly {
  readonly state: 'empty' | 'focused' | 'named' | 'long'
  readonly label: string
  readonly draft: Draft | null
}[] = [
  { state: 'empty', label: 'name empty', draft: null },
  { state: 'focused', label: 'name focused', draft: { focusName: true } },
  { state: 'named', label: 'name entered', draft: { name: 'Release checklist' } },
  { state: 'long', label: 'long name', draft: { name: LONG_NAME, focusName: true } },
]

function nameEntryScenarios(): ScenarioDefinition[] {
  return [false, true].flatMap((minimum) =>
    NAME_ENTRY.map((entry) =>
      editing(
        `workflow-editor-name-entry-${entry.state}${minimum ? '-minimum' : ''}` as WorkflowEditingScenarioId,
        entry.label,
        `Design workflow-editor/name-entry-${entry.state}${minimum ? '-minimum' : ''}. A new unsaved workflow names itself in the title position; Save stays off.`,
        entry.draft,
        minimum,
      ),
    ),
  )
}

export const WORKFLOW_EDITING_SCENARIOS: readonly ScenarioDefinition[] = [
  editing('workflow-editor-checking', 'checking', 'Design workflow-editor/checking. The validator has not answered; Save is off.', DIRTY),
  editing('workflow-editor-invalid', 'invalid', 'Design workflow-editor/invalid. The validator reports a problem; Save is off until it is fixed.', DIRTY),
  editing('workflow-editor-validate-unavailable', 'validator unavailable', 'Design workflow-editor/validate-unavailable. No validator answer; Save is off.', DIRTY),
  editing('workflow-editor-name-required', 'name required', 'Design workflow-editor/name-required, drawn with the approved name field (2026-11-17).', null),
  editing('workflow-editor-missing-child', 'missing child workflow', 'Design workflow-editor/missing-child. Two Run workflow nodes point to an unavailable workflow.', DIRTY),
  editing('workflow-editor-missing-child-paths', 'missing workflows listed', 'Design workflow-editor/missing-child-paths. Review missing workflows menu open.', { ...DIRTY, missingMenuOpen: true }),
  editing('workflow-editor-missing-child-replace', 'replace all matching nodes', 'Design workflow-editor/missing-child-replace. Replace all confirmation; Replace all is unavailable on web.', { ...DIRTY, dialog: 'replace-missing' }),
  editing('workflow-editor-conflict', 'saved version changed', 'Design workflow-editor/conflict. The saved workflow changed under the draft.', DIRTY),
  editing('workflow-editor-conflict-unreadable', 'saved version unreadable', 'Design workflow-editor/conflict-unreadable. The saved workflow could not be read.', DIRTY),
  editing('workflow-editor-save-failed', 'save failed', 'Design workflow-editor/save-failed. A refused save (seeded outcome) keeps the draft.', { ...DIRTY, saveFailure: WORKFLOW_SAVE_FAILED_MESSAGE }),
  editing('workflow-editor-load-failed', 'load failed', 'Design workflow-editor/load-failed. The workflow file could not be read; Retry reads again.', null),
  editing('workflow-editor-discard-confirm', 'discard confirmation', 'Design workflow-editor/discard-confirm. Discard returns the draft to its last saved revision.', { ...DIRTY, dialog: 'discard' }),
  ...nameEntryScenarios(),
  ...agentScenarios(),
  ...moreActionsScenarios(),
]

/** Part 2: Edit with agent. The builder run is seeded; web has no builder operation. */
function agentScenarios(): ScenarioDefinition[] {
  const run = (
    id: WorkflowEditingScenarioId,
    label: string,
    description: string,
    builder: WorkflowBuilderSession,
  ) => editing(id, label, description, { builder })
  return [
    run('workflow-editor-edit-with-agent', 'edit with agent', 'Design workflow-editor/edit-with-agent. The proposal on the canvas with the builder activity; Apply is unavailable on web.', workflowBuilderSession('proposal')),
    editing('workflow-editor-agent-request', 'edit with agent request', 'Design workflow-editor/agent-request. The request sheet, filled in; Propose changes is unavailable on web.', { ...DIRTY, agentRequest: WORKFLOW_BUILDER_REQUEST, dialog: 'agent-request' }),
    run('workflow-editor-agent-starting', 'builder starting', 'Design workflow-editor/agent-starting. The builder has produced nothing yet; the composer is locked.', workflowBuilderSession('starting')),
    run('workflow-editor-agent-working', 'builder working', 'Design workflow-editor/agent-working. Pause and Cancel run show; the transcript fills in.', workflowBuilderSession('working')),
    run('workflow-editor-agent-failed', 'builder failed', 'Design workflow-editor/agent-failed. The builder stopped with an error; Apply is gone.', workflowBuilderSession('failed')),
    run('workflow-editor-agent-cancelled', 'builder cancelled', 'Design workflow-editor/agent-cancelled. The builder run was cancelled; the composer is locked.', workflowBuilderSession('cancelled')),
    run('workflow-editor-agent-canvas-changed', 'canvas changed', 'Design workflow-editor/agent-canvas-changed. The canvas changed after the request; Apply is off.', workflowBuilderSession('proposal', true)),
  ]
}

/** Part 2: More actions and Delete. The delete failure is seeded; web has no delete operation. */
function moreActionsScenarios(): ScenarioDefinition[] {
  return [
    editing('workflow-editor-more-actions', 'more actions', 'Design workflow-editor/more-actions. The More actions menu of a saved workflow.', { ...DIRTY, moreMenuOpen: true }),
    editing('workflow-editor-more-actions-unsaved', 'more actions, never saved', 'Design workflow-editor/more-actions-unsaved. Delete… is unavailable for a workflow that was never saved.', { moreMenuOpen: true }),
    editing('workflow-editor-delete-confirm', 'delete confirmation', 'Design workflow-editor/delete-confirm. The confirmation warns that the draft’s edits are lost; Delete is unavailable on web.', { ...DIRTY, dialog: 'delete' }),
    editing('workflow-editor-delete-confirm-saved', 'delete confirmation, saved', 'Design workflow-editor/delete-confirm-saved. No unsaved changes, so that line is absent.', { dialog: 'delete' }, false, 'release-orchestrator'),
    editing('workflow-editor-delete-failed', 'delete failed', 'Design workflow-editor/delete-failed. A refused delete (seeded outcome); the workflow stays open.', { ...DIRTY, deleteFailure: WORKFLOW_DELETE_FAILED_MESSAGE }),
  ]
}
