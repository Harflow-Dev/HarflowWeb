/**
 * Workflow editing part 3: New workflow menu and Generate (HarflowDesign
 * e2bfeba, approved 2026-11-15 with the other workflow editing gaps; no
 * platform limit). Design routes workflows/new-menu, workflows/generate*,
 * workflow-editor/generate-*.
 */
export const WORKFLOW_GENERATE_SCENARIO_IDS = [
  'workflows-new-menu',
  'workflows-generate',
  'workflows-generate-refused',
  'workflows-generate-uncertain',
  'workflows-generate-builder-options',
  'workflow-editor-generate-starting',
  'workflow-editor-generate-working',
  'workflow-editor-generate-ready',
  'workflow-editor-generate-failed',
] as const

export type WorkflowGenerateScenarioId = (typeof WORKFLOW_GENERATE_SCENARIO_IDS)[number]
