/**
 * Contract-closure task states (HarflowDesign e2bfeba, approved 2026-11-29):
 * task/cancelled-partial with its coverage variants and task/continue-refused
 * with its chain-stop marker variants.
 */
import { accepted, base, readyContext } from './scenarioBase'
import type { ScenarioDefinition } from './scenarios'
import { taskLoadFor } from './taskFixtures'
import {
  TASK_CANCEL_PARTIAL_COMPLETE_ID,
  TASK_CANCEL_PARTIAL_ID,
  TASK_CANCEL_PARTIAL_UNKNOWN_ID,
  TASK_CONTINUE_REFUSED_ID,
  TASK_REFUSED_MARKER_ABSENT_ID,
  TASK_REFUSED_MARKER_NOT_STOPPED_ID,
  TASK_REFUSED_MARKER_STOPPED_ID,
  TASK_REFUSED_MARKER_UNATTRIBUTED_ID,
  TASK_REFUSED_MARKER_UNKNOWN_ID,
} from './taskClosureFixtures'

const tasks = (taskId: string) => taskLoadFor(taskId)

function closureScenario(
  id: ScenarioDefinition['id'],
  label: string,
  description: string,
  openTaskId: string,
  refused = false,
): ScenarioDefinition {
  return base({
    id,
    label,
    description,
    context: readyContext(),
    tasks,
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openTaskId,
      ...(refused ? { taskCommandChrome: 'continue-refused' as const } : {}),
    },
  })
}

export const TASK_CLOSURE_SCENARIOS: readonly ScenarioDefinition[] = [
  closureScenario(
    'task-cancelled-partial',
    'Task · cancelled, sub-tasks outstanding',
    'Approved task/cancelled-partial (2026-11-29). Coverage incomplete, truncated.',
    TASK_CANCEL_PARTIAL_ID,
  ),
  closureScenario(
    'task-cancelled-partial-complete',
    'Task · cancelled partial · coverage complete',
    'Approved task/cancelled-partial-complete (2026-11-29).',
    TASK_CANCEL_PARTIAL_COMPLETE_ID,
  ),
  closureScenario(
    'task-cancelled-partial-unknown',
    'Task · cancelled partial · coverage unknown',
    'Approved task/cancelled-partial-unknown (2026-11-29). No rows listed.',
    TASK_CANCEL_PARTIAL_UNKNOWN_ID,
  ),
  closureScenario(
    'task-continue-refused',
    'Task · continue refused',
    'Approved task/continue-refused (2026-11-07). The refusal alone.',
    TASK_CONTINUE_REFUSED_ID,
    true,
  ),
  closureScenario(
    'task-continue-refused-marker-stopped',
    'Task · continue refused · chain stopped',
    'Approved task/continue-refused-marker-stopped (2026-11-29).',
    TASK_REFUSED_MARKER_STOPPED_ID,
    true,
  ),
  closureScenario(
    'task-continue-refused-marker-unattributed',
    'Task · continue refused · no attribution',
    'Approved task/continue-refused-marker-unattributed (2026-11-29).',
    TASK_REFUSED_MARKER_UNATTRIBUTED_ID,
    true,
  ),
  closureScenario(
    'task-continue-refused-marker-unknown',
    'Task · continue refused · marker unknown',
    'Approved task/continue-refused-marker-unknown (2026-11-29).',
    TASK_REFUSED_MARKER_UNKNOWN_ID,
    true,
  ),
  closureScenario(
    'task-continue-refused-marker-not-stopped',
    'Task · continue refused · chain not stopped',
    'Approved task/continue-refused-marker-not-stopped (2026-11-29).',
    TASK_REFUSED_MARKER_NOT_STOPPED_ID,
    true,
  ),
  closureScenario(
    'task-continue-refused-marker-absent',
    'Task · continue refused · no marker observation',
    'Approved task/continue-refused-marker-absent (2026-11-29).',
    TASK_REFUSED_MARKER_ABSENT_ID,
    true,
  ),
]
