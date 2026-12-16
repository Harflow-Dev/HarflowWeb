/**
 * Approved run message lock states (HarflowDesign `461e10c`,
 * `v2/scripts/states-run-questions.js`, decision
 * `v2/docs/decisions/run-message-locks.md`, approved 2026-11-20).
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioId } from './scenarioIds'
import type { ScenarioDefinition } from './scenarios'
import { NIGHTLY_AUDIT_RUN_ID, SECURITY_REVIEWER_NODE_ID } from './workflowExecutionFixtures'

const DESIGN = '461e10c'

type Variant = {
  readonly id: ScenarioId
  readonly minimumId: ScenarioId
  readonly label: string
  readonly description: string
  readonly open: 'lanes' | 'node' | 'orchestrator'
  readonly messagingUnsupported?: boolean
}

const VARIANTS: readonly Variant[] = [
  {
    id: 'workflow-run-lanes-completed',
    minimumId: 'workflow-run-lanes-completed-minimum',
    label: 'Workflow run · Parallel · completed, messages off',
    description:
      'Done badge without Pause or Cancel run; the lanes ended and their composers are locked: "Messages are off — this run is complete".',
    open: 'lanes',
  },
  {
    id: 'workflow-run-lanes-cancelling',
    minimumId: 'workflow-run-lanes-cancelling-minimum',
    label: 'Workflow run · Parallel · cancelling, messages off',
    description:
      'Cancelling badge without Pause or Cancel run; the lane composers are locked and a queued message keeps its Cancel.',
    open: 'lanes',
  },
  {
    id: 'workflow-run-cancelled-node-locked',
    minimumId: 'workflow-run-cancelled-node-locked-minimum',
    label: 'Workflow run · cancelled · node messages off',
    description:
      'Cancelled badge without Pause or Cancel run; the on-demand node composer is locked: "Messages are off — this run was cancelled".',
    open: 'node',
  },
  {
    id: 'workflow-run-cancelled-orchestrator-locked',
    minimumId: 'workflow-run-cancelled-orchestrator-locked-minimum',
    label: 'Workflow run · cancelled · orchestrator messages off',
    description:
      'Cancelled badge; the orchestrator pane says the run was cancelled and its composer is locked.',
    open: 'orchestrator',
  },
  {
    id: 'workflow-run-lanes-unsupported',
    minimumId: 'workflow-run-lanes-unsupported-minimum',
    label: 'Workflow run · Parallel · messages unavailable in this runtime',
    description:
      'The engine has no messaging capability: every lane composer is disabled with no placeholder or hint, and Send stays disabled.',
    open: 'lanes',
    messagingUnsupported: true,
  },
]

function openSeed(variant: Variant) {
  switch (variant.open) {
    case 'lanes':
      // Drawn without the run pane: the pane starts hidden (its toggle shows it).
      return { workflowRunView: 'parallel' as const, workflowRunPaneHidden: true }
    case 'node':
      return {
        workflowRunView: 'graph' as const,
        openWorkflowExecutionNodeId: SECURITY_REVIEWER_NODE_ID,
      }
    case 'orchestrator':
      return { workflowRunView: 'graph' as const, openWorkflowExecutionOrchestrator: true }
  }
}

function scenario(variant: Variant, minimum: boolean): ScenarioDefinition {
  const design = variant.id.replace('workflow-run-', 'workflow-run/') + (minimum ? '-minimum' : '')
  return base({
    id: minimum ? variant.minimumId : variant.id,
    label: variant.label + (minimum ? ' · minimum' : ''),
    description: `Approved ${design} (Design ${DESIGN}). ${variant.description}${minimum ? ' At 1000×620.' : ''}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    ...(variant.messagingUnsupported === true ? { messagingCapability: false } : {}),
    seed: {
      ...(minimum ? { frame: 'minimum' as const, openRoute: 'workflows' as const } : {}),
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      ...openSeed(variant),
    },
  })
}

export const RUN_MESSAGE_LOCK_SCENARIOS: readonly ScenarioDefinition[] = VARIANTS.flatMap((variant) => [
  scenario(variant, false),
  scenario(variant, true),
])
