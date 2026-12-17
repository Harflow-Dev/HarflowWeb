/**
 * Workflow editing parts 1 (validate and save) and 2 (Edit with agent, More
 * actions), approved 2026-11-15 and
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
  // Part 2: Edit with agent and More actions (approved 2026-11-15; the
  // edit-with-agent screen itself is an approved Workflow editor screen).
  'workflow-editor-edit-with-agent',
  'workflow-editor-agent-request',
  'workflow-editor-agent-starting',
  'workflow-editor-agent-working',
  'workflow-editor-agent-failed',
  'workflow-editor-agent-cancelled',
  'workflow-editor-agent-canvas-changed',
  'workflow-editor-more-actions',
  'workflow-editor-more-actions-unsaved',
  'workflow-editor-delete-confirm',
  'workflow-editor-delete-confirm-saved',
  'workflow-editor-delete-failed',
] as const

export type WorkflowEditingScenarioId = (typeof WORKFLOW_EDITING_SCENARIO_IDS)[number]

/** Design state name without the route prefix or the minimum suffix. */
export function workflowEditingState(scenarioId: string): string | null {
  if (!(WORKFLOW_EDITING_SCENARIO_IDS as readonly string[]).includes(scenarioId)) return null
  return scenarioId.replace(/^workflow-editor-/, '').replace(/-minimum$/, '')
}
