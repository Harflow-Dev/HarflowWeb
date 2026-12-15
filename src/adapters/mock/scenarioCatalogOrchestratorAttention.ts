/**
 * Approved orchestrator attention cue (HarflowDesign drawing dbb933a,
 * approval e4e91f0, `v2/docs/decisions/README.md#orchestrator-attention-cue`).
 * `workflow-run/orchestrator-attention-waiting` lives with the orchestrator
 * conversation scenarios (scenarioCatalogOrchestratorConversation.ts).
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import { NIGHTLY_AUDIT_RUN_ID } from './workflowExecutionFixtures'

const DESIGN = 'e4e91f0'

export const ORCHESTRATOR_ATTENTION_SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'workflow-run-orchestrator-attention',
    label: 'Workflow run · orchestrator attention',
    description: `Approved workflow-run/orchestrator-attention (Design ${DESIGN}). A worker approval needs you; the orchestrator card keeps its running metadata and shows Run needs you.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
    },
  }),
  base({
    id: 'workflow-run-orchestrator-attention-minimum',
    label: 'Workflow run · orchestrator attention · minimum',
    description: `Approved workflow-run/orchestrator-attention-minimum (Design ${DESIGN}). The same cue at 1000×620; canvas keeps 400, run pane narrows to no less than 220.`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      frame: 'minimum',
      openRoute: 'workflows',
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
    },
  }),
]
