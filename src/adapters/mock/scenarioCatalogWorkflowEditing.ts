/**
 * Workflow editing part 1: validate and save (HarflowDesign e2bfeba,
 * approved 2026-11-15 "Validation and saving" and 2026-11-17 "Workflow name
 * before first save"; no platform limit). Validator answers, saved-version
 * facts and the save failure are mock facts: web has no engine validate,
 * save, delete or generate operation.
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { NewTaskScenarioSeed } from './scenarioSeed'
import type { ScenarioDefinition } from './scenarios'
import type { WorkflowEditingScenarioId } from './scenarioIdsWorkflowEditing'

type Draft = NonNullable<NewTaskScenarioSeed['workflowEditorDraft']>

/** One edit so the draft has unsaved changes (orchestrator Turn limit). */
const DIRTY: Draft = {
  edits: [{ nodeId: 'release-orchestrator', fieldId: 'release-orchestrator-turns', value: '40' }],
}
const LONG_NAME =
  'Release checklist for desktop applications and their independently versioned engines'
export const WORKFLOW_SAVE_FAILED_MESSAGE = 'The workflow catalog is busy. Try again in a moment.'

function editing(
  id: WorkflowEditingScenarioId,
  label: string,
  description: string,
  draft: Draft | null,
  minimum = false,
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
]
