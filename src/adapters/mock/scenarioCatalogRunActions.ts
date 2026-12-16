/**
 * Approved node message and goal states (HarflowDesign `461e10c`,
 * `v2/scripts/states-run-actions.js`, group "Messages and goal", approved
 * 2026-11-15; decision record "Workflow and capacity states"). The design
 * draws these at full size only, so there are no minimum twins.
 */
import { DOCS_CHECKER_NODE_ID, GOAL_2, GOAL_3, GOAL_NOT_ACCEPTED } from './runActionFixtures'
import { accepted, base, readyContext } from './scenarioBase'
import type { RunActionScenarioId } from './scenarioIdsRunActions'
import type { NewTaskScenarioSeed } from './scenarioSeed'
import type { ScenarioDefinition } from './scenarios'
import { NIGHTLY_AUDIT_RUN_ID, SECURITY_REVIEWER_NODE_ID } from './workflowExecutionFixtures'

const DESIGN = '461e10c'

type Variant = {
  readonly id: RunActionScenarioId
  readonly label: string
  readonly description: string
  readonly seed?: NewTaskScenarioSeed
  readonly messagingUnsupported?: boolean
}

const REVIEWER = { openWorkflowExecutionNodeId: SECURITY_REVIEWER_NODE_ID }

const VARIANTS: readonly Variant[] = [
  {
    id: 'workflow-run-node-message-queued',
    label: 'Workflow run · node message queued',
    description:
      'A message to the Security reviewer waits below its call, captioned Queued with Cancel; the composer shows Send now beside Send.',
    seed: REVIEWER,
  },
  {
    id: 'workflow-run-node-message-refused',
    label: 'Workflow run · node Send now refused',
    description:
      'The queued node message stays queued with "Send now isn\'t available. This operation can\'t be interrupted safely." under it.',
    seed: REVIEWER,
  },
  {
    id: 'workflow-run-node-message-unavailable',
    label: 'Workflow run · node not started',
    description:
      'Docs checker selected: "Not called yet." in place of calls, and the composer locked because the node has no issued task or child workflow.',
    seed: { openWorkflowExecutionNodeId: DOCS_CHECKER_NODE_ID },
  },
  {
    id: 'workflow-run-messages-unsupported',
    label: 'Workflow run · node messages unavailable in this runtime',
    description:
      'The engine has no messaging capability: the node composer is disabled with no placeholder or hint, and Send stays disabled.',
    seed: REVIEWER,
    messagingUnsupported: true,
  },
  {
    id: 'workflow-run-revise-goal',
    label: 'Workflow run · revising the goal',
    description:
      'The goal block becomes a form with the goal text, the shared-answering note, Cancel and a disabled Save goal.',
    seed: { workflowRunGoalForm: { draft: GOAL_2, failure: null } },
  },
  {
    id: 'workflow-run-goal-revised',
    label: 'Workflow run · goal revised',
    description:
      'Goal · revision 3 with the new text, the assessment, a collapsed Revision history and Revise goal….',
  },
  {
    id: 'workflow-run-revise-goal-unavailable',
    label: 'Workflow run · goal revision unavailable',
    description:
      'Revise goal… disabled with the engine\'s reason under it: "Waiting for workers to finish."',
  },
  {
    id: 'workflow-run-revise-goal-answered-elsewhere',
    label: 'Workflow run · goal answered elsewhere',
    description:
      'The caller answered first: the card shows the caller\'s excerpt and keeps the person\'s saved draft.',
  },
  {
    id: 'workflow-run-revise-goal-failed',
    label: 'Workflow run · goal revision failed',
    description:
      'The revise form after a refused save: the draft stays and "Couldn\'t save the goal." explains it is preserved.',
    seed: { workflowRunGoalForm: { draft: GOAL_3, failure: GOAL_NOT_ACCEPTED } },
  },
]

function scenario(variant: Variant): ScenarioDefinition {
  const design = variant.id.replace('workflow-run-', 'workflow-run/')
  return base({
    id: variant.id,
    label: variant.label,
    description: `Approved ${design} (Design ${DESIGN}). ${variant.description}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    ...(variant.messagingUnsupported === true ? { messagingCapability: false } : {}),
    seed: {
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: 'graph',
      ...variant.seed,
    },
  })
}

export const RUN_ACTION_SCENARIOS: readonly ScenarioDefinition[] = VARIANTS.map(scenario)
