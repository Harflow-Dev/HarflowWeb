/**
 * Workflow editing part 3: New workflow and Generate. Builder agents,
 * refusals, the interrupted request and every builder run are mock facts:
 * web has no harness catalog, create or builder operation.
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { NewTaskScenarioSeed } from './scenarioSeed'
import type { ScenarioDefinition } from './scenarios'
import type { WorkflowGenerateScenarioId } from './scenarioIdsWorkflowGenerate'
import {
  WORKFLOW_GENERATE_BUILDER,
  WORKFLOW_GENERATE_FALLBACKS,
  WORKFLOW_GENERATE_NAME,
  WORKFLOW_GENERATE_REFUSAL,
  WORKFLOW_GENERATE_REQUEST,
  workflowGenerateRun,
  type WorkflowGeneratePhase,
} from './workflowGenerateFixtures'

type Generate = NonNullable<NewTaskScenarioSeed['workflowGenerate']>
type Form = NonNullable<Generate['form']>

const FORM: Form = {
  name: WORKFLOW_GENERATE_NAME,
  description: WORKFLOW_GENERATE_REQUEST,
  agents: { builder: WORKFLOW_GENERATE_BUILDER, fallbacks: WORKFLOW_GENERATE_FALLBACKS },
}

function generate(
  id: WorkflowGenerateScenarioId,
  label: string,
  description: string,
  seed: Generate,
): ScenarioDefinition {
  return base({
    id,
    label: `New workflow · ${label}`,
    description,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: { openRoute: 'workflows', workflowGenerate: seed },
  })
}

function run(
  id: WorkflowGenerateScenarioId,
  label: string,
  description: string,
  phase: WorkflowGeneratePhase,
): ScenarioDefinition {
  return generate(id, label, description, { run: workflowGenerateRun(phase) })
}

export const WORKFLOW_GENERATE_SCENARIOS: readonly ScenarioDefinition[] = [
  generate('workflows-new-menu', 'menu', 'Design workflows/new-menu. Blank workflow is unavailable on web; Generate with agent… opens the Generate page.', { newMenuOpen: true }),
  generate('workflows-generate', 'generate', 'Design workflows/generate. Name, description and builder; Generate is unavailable on web.', { form: FORM }),
  generate('workflows-generate-refused', 'generate refused', 'Design workflows/generate-refused. An earlier Generate was refused (seeded outcome).', { form: { ...FORM, refusal: WORKFLOW_GENERATE_REFUSAL } }),
  generate('workflows-generate-uncertain', 'request interrupted', 'Design workflows/generate-uncertain. An earlier request may have started a builder run (seeded outcome).', { form: { ...FORM, uncertain: true } }),
  generate('workflows-generate-builder-options', 'builder options', 'Design workflows/generate-builder-options. The builder and its fallback; the harness choices are unavailable on web.', { form: { ...FORM, optionsOpen: true } }),
  run('workflow-editor-generate-starting', 'generating, starting', 'Design workflow-editor/generate-starting. The builder has produced nothing yet; the canvas waits for the draft.', 'starting'),
  run('workflow-editor-generate-working', 'generating, working', 'Design workflow-editor/generate-working. Pause and Cancel run show; both are unavailable on web.', 'working'),
  run('workflow-editor-generate-ready', 'draft saved', 'Design workflow-editor/generate-ready. The draft is saved; Open generated draft is unavailable on web.', 'saved'),
  run('workflow-editor-generate-failed', 'generating failed', 'Design workflow-editor/generate-failed. The builder stopped with an error; the composer is open but Send is unavailable.', 'failed'),
]
