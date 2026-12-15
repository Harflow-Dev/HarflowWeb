/**
 * Approved run pane states (HarflowDesign `461e10c`,
 * `v2/scripts/states-run-questions.js`, decision
 * `v2/docs/decisions/parallel-run-pane.md`, approved 2026-11-20).
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioId } from './scenarioIds'
import type { ScenarioDefinition } from './scenarios'
import { NIGHTLY_AUDIT_RUN_ID } from './workflowExecutionFixtures'

const DESIGN = '461e10c'

type Variant = {
  readonly id: ScenarioId
  readonly minimumId: ScenarioId
  readonly label: string
  readonly description: string
  readonly view: 'graph' | 'parallel'
  readonly noStep?: boolean
  readonly hidden?: boolean
}

const VARIANTS: readonly Variant[] = [
  {
    id: 'workflow-run-parallel-run-pane',
    minimumId: 'workflow-run-parallel-run-pane-minimum',
    label: 'Workflow run · Parallel · run pane',
    description: 'The run pane beside the lanes: Original request, goal, run plan and Technical plan; Hide right pane in the top bar.',
    view: 'parallel',
  },
  {
    id: 'workflow-run-parallel-run-pane-collapsed',
    minimumId: 'workflow-run-parallel-run-pane-collapsed-minimum',
    label: 'Workflow run · Parallel · run pane hidden',
    description: 'The toggle off (Show right pane); the lanes take the full width.',
    view: 'parallel',
    hidden: true,
  },
  {
    id: 'workflow-run-graph-no-selection',
    minimumId: 'workflow-run-graph-no-selection-minimum',
    label: 'Workflow run · Graph · no step selected',
    description: 'Open pull request deselected; the same run pane at 288 lists the four graph steps, with the toggle.',
    view: 'graph',
    noStep: true,
  },
]

function scenario(variant: Variant, minimum: boolean): ScenarioDefinition {
  const design = variant.id.replace('workflow-run-', 'workflow-run/') + (minimum ? '-minimum' : '')
  return base({
    id: minimum ? variant.minimumId : variant.id,
    label: variant.label + (minimum ? ' · minimum' : ''),
    description: `Approved ${design} (Design ${DESIGN}). ${variant.description}${minimum ? ' At 1000×620.' : ''}`,
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      ...(minimum ? { frame: 'minimum' as const, openRoute: 'workflows' as const } : {}),
      openWorkflowExecutionId: NIGHTLY_AUDIT_RUN_ID,
      workflowRunView: variant.view,
      ...(variant.noStep === true ? { workflowRunNoStepSelected: true } : {}),
      ...(variant.hidden === true ? { workflowRunPaneHidden: true } : {}),
    },
  })
}

export const RUN_PANE_SCENARIOS: readonly ScenarioDefinition[] = VARIANTS.flatMap((variant) => [
  scenario(variant, false),
  scenario(variant, true),
])
