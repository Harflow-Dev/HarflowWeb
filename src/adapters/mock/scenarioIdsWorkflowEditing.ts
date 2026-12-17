/**
 * Workflow editing part 1 (validate and save), approved 2026-11-15 and
 * 2026-11-17 in HarflowDesign (states-workflow-gaps.js group "Validation and
 * saving", states-workflow-naming.js). No platform limit.
 */
export const WORKFLOW_EDITING_SCENARIO_IDS = [
  'workflow-editor-checking',
  'workflow-editor-invalid',
  'workflow-editor-validate-unavailable',
  'workflow-editor-name-required',
  'workflow-editor-missing-child',
  'workflow-editor-missing-child-paths',
  'workflow-editor-missing-child-replace',
  'workflow-editor-conflict',
  'workflow-editor-conflict-unreadable',
  'workflow-editor-save-failed',
  'workflow-editor-load-failed',
  'workflow-editor-discard-confirm',
  'workflow-editor-name-entry-empty',
  'workflow-editor-name-entry-focused',
  'workflow-editor-name-entry-named',
  'workflow-editor-name-entry-long',
  'workflow-editor-name-entry-empty-minimum',
  'workflow-editor-name-entry-focused-minimum',
  'workflow-editor-name-entry-named-minimum',
  'workflow-editor-name-entry-long-minimum',
] as const

export type WorkflowEditingScenarioId = (typeof WORKFLOW_EDITING_SCENARIO_IDS)[number]

/** Design state name without the route prefix or the minimum suffix. */
export function workflowEditingState(scenarioId: string): string | null {
  if (!(WORKFLOW_EDITING_SCENARIO_IDS as readonly string[]).includes(scenarioId)) return null
  return scenarioId.replace(/^workflow-editor-/, '').replace(/-minimum$/, '')
}
