import type { WorkflowRunOverview, WorkflowRunPlanStep } from '../../model'

/**
 * Run pane fixture text (HarflowDesign `461e10c`,
 * `v2/scripts/states-run-questions.js`, decision `parallel-run-pane`,
 * approved 2026-11-20). The request, technical plan and plan rows are design
 * wording; the goal and assessment are the graph-needs-you fixture.
 */
const NIGHTLY_RUN_GOAL =
  'Upgrade the three vulnerable dependencies with all tests passing, and open one pull request with the lockfile changes.'
const NIGHTLY_RUN_ASSESSMENT = 'Assessment: in progress'
const REQUEST =
  'Audit the dependencies of HarflowMCP, upgrade the vulnerable ones with all tests passing, and open one pull request.'
const TECHNICAL = 'Scan both lockfiles in parallel, then draft one pull request with the upgrades.'

/** `graph-no-selection`: the plan lists the four steps of the graph. */
const GRAPH_PLAN: readonly WorkflowRunPlanStep[] = [
  { id: 'plan-scan-lockfiles', title: 'Scan lockfiles', status: 'done' },
  { id: 'plan-draft-upgrade', title: 'Draft upgrade plan', status: 'done' },
  { id: 'plan-open-pull-request', title: 'Open pull request', status: 'needs-you' },
  { id: 'plan-notify', title: 'Notify', status: 'pending' },
]

/** `parallel-run-pane`: the plan lists the Parallel lanes. */
const LANE_PLAN: readonly WorkflowRunPlanStep[] = [
  { id: 'plan-scan-python', title: 'Scan Python deps', status: 'done' },
  { id: 'plan-scan-npm', title: 'Scan npm deps', status: 'running' },
  { id: 'plan-draft-pr', title: 'Draft upgrade PR', status: 'pending' },
]

export function nightlyRunOverview(): WorkflowRunOverview {
  return {
    request: REQUEST,
    goal: NIGHTLY_RUN_GOAL,
    assessment: NIGHTLY_RUN_ASSESSMENT,
    plan: GRAPH_PLAN,
    technicalPlan: TECHNICAL,
  }
}

/** The run's goal block, shared by the step pane and the run pane. */
export function nightlyRunGoal(): { readonly goal: string; readonly assessment: string } {
  return { goal: NIGHTLY_RUN_GOAL, assessment: NIGHTLY_RUN_ASSESSMENT }
}

/** Parallel run pane scenarios draw the lane plan (Design parallel-run-pane). */
const LANE_PLAN_SCENARIOS: ReadonlySet<string> = new Set([
  'workflow-run-parallel-run-pane',
  'workflow-run-parallel-run-pane-minimum',
  'workflow-run-parallel-run-pane-collapsed',
  'workflow-run-parallel-run-pane-collapsed-minimum',
])

/** The Parallel drawing's plan rows for those scenarios; otherwise null. */
export function runPaneOverviewForScenario(scenarioId: string): WorkflowRunOverview | null {
  return LANE_PLAN_SCENARIOS.has(scenarioId) ? { ...nightlyRunOverview(), plan: LANE_PLAN } : null
}
