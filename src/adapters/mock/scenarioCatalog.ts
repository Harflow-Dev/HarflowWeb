import { asTaskId } from '../../model'
import { emptySidebar, partialSidebar } from './fixtures'
import { emptyNeedsYouLoad } from './needsYouFixtures'
import { accepted, base, readyContext } from './scenarioBase'
import { CAPACITY_SCENARIOS } from './scenarioCatalogCapacity'
import { CENTERED_SCENARIOS } from './scenarioCatalogCentered'
import { CENTERED_AMENDMENT_SCENARIOS } from './scenarioCatalogCenteredStates'
import { CENTERED_MODEL_SCENARIOS } from './scenarioCatalogCenteredModel'
import { CENTERED_REPOSITORY_SCENARIOS } from './scenarioCatalogCenteredRepository'
import { LOADING_SCENARIOS } from './scenarioCatalogLoading'
import { MINIMUM_SCENARIOS } from './scenarioCatalogMinimum'
import { PARALLEL_LANE_SCENARIOS } from './scenarioCatalogParallelLanes'
import { PARALLEL_QUEUED_SCENARIOS } from './scenarioCatalogParallelQueued'
import { PENDING_LAUNCH_SCENARIOS } from './scenarioCatalogPendingLaunches'
import { RUNTIME_GATE_SCENARIOS } from './scenarioCatalogRuntimeGate'
import {
  QUEUE_SELECTED_CHROME,
  TASK_CHANGES_SCENARIOS,
} from './scenarioCatalogTaskChanges'
import { DESIGN_APPROVED_SCENARIOS } from './scenarioCatalogDesignApproved'
import { INSPECTOR_APPROVAL_SCENARIOS } from './scenarioCatalogInspectorApprovals'
import { TASK_EVENTS_SCENARIOS } from './scenarioCatalogTaskEvents'
import { SIDEBAR_HISTORY_SCENARIOS } from './scenarioCatalogSidebarHistory'
import { NEEDS_YOU_APPROVAL_SCENARIOS } from './scenarioCatalogNeedsYouApprovals'
import { TASK_APPROVAL_SCENARIOS } from './scenarioCatalogTaskApprovals'
import { TASK_MESSAGES_SCENARIOS } from './scenarioCatalogTaskMessages'
import { TASK_PANE_TOPBAR_SCENARIOS } from './scenarioCatalogTaskPaneTopbar'
import { TASK_OVERFLOW_SCENARIOS } from './scenarioCatalogTaskOverflow'
import { TASK_STATUS_SCENARIOS } from './scenarioCatalogTaskStatuses'
import { TRANSCRIPT_SCENARIOS } from './scenarioCatalogTranscript'
import type { ScenarioDefinition } from './scenarios'
import { statisticsLoadFor } from './statisticsFixtures'
import { taskLoadFor } from './taskFixtures'
import { emptyWorkflowsLoad } from './workflowFixtures'

export const SCENARIOS: readonly ScenarioDefinition[] = [
  base({
    id: 'populated',
    label: 'Populated',
    description: 'New-task, workflows, resources, and statistics fixtures.',
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'empty-sidebar',
    label: 'Empty sidebar',
    description: 'Composer ready; Running and Recent empty.',
    context: readyContext(emptySidebar()),
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'loading',
    label: 'Context loading',
    description:
      'Legacy id for new-task/loading. Prefer scenario new-task-loading.',
    context: { kind: 'loading' },
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Context is still loading.',
    },
    holdStart: false,
  }),
  base({
    id: 'unavailable',
    label: 'Context unavailable',
    description: 'Proposal status: unavailable — no approved specimen.',
    context: {
      kind: 'unavailable',
      message: 'Mock engine context is unavailable.',
    },
    startOutcome: {
      kind: 'refused',
      code: 'unavailable',
      reason: 'Context unavailable.',
    },
    holdStart: false,
  }),
  base({
    id: 'partial-sidebar',
    label: 'Partial sidebar',
    description: 'Incomplete coverage marked explicitly (proposal).',
    context: readyContext(partialSidebar()),
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'submit-accepted',
    label: 'Submit accepted',
    description: 'Maps to ctl-launch-run-accepted.json semantics.',
    context: readyContext(),
    startOutcome: {
      kind: 'accepted',
      taskId: asTaskId('task-fixture'),
    },
    holdStart: false,
  }),
  base({
    id: 'submit-refused',
    label: 'Submit refused',
    description: 'Maps to ctl-launch-run-refused.json semantics.',
    context: readyContext(),
    startOutcome: {
      kind: 'refused',
      code: 'invalid_params',
      reason: 'fixture refusal',
    },
    holdStart: false,
  }),
  base({
    id: 'submit-unknown',
    label: 'Submit unknown',
    description: 'Maps to ctl-launch-run-unknown.json; no automatic retry.',
    context: readyContext(),
    startOutcome: {
      kind: 'unknown',
      message: 'fixture: owner did not report; a task may exist',
    },
    holdStart: false,
  }),
  base({
    id: 'stale-response',
    label: 'Stale response',
    description:
      'Holds start; resolve after remount/disposal so the late accept is ignored.',
    context: readyContext(),
    startOutcome: {
      kind: 'accepted',
      taskId: asTaskId('task-stale'),
    },
    holdStart: true,
  }),
  base({
    id: 'workflows-populated',
    label: 'Workflows list',
    description: 'Approved workflows/list specimen data.',
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'workflows-empty',
    label: 'Workflows empty',
    description: 'Approved workflows/empty specimen data.',
    context: readyContext(),
    workflows: emptyWorkflowsLoad(),
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'resources-slots',
    label: 'Resources slots',
    description: 'Approved resources/slots specimen data.',
    context: readyContext(),
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'statistics-overview',
    label: 'Statistics overview',
    description: 'Approved statistics/overview specimen ranges (7d + 30d).',
    context: readyContext(),
    statistics: (range) => statisticsLoadFor(range),
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'task-running',
    label: 'Task running',
    description:
      'Approved task/running-stop (M05). Legacy id; same seed as task-running-stop.',
    context: readyContext(),
    tasks: (taskId) => taskLoadFor(taskId),
    startOutcome: accepted,
    holdStart: false,
    seed: { openTaskId: 'task-slot-release' },
  }),
  base({
    id: 'task-failed',
    label: 'Task failed',
    description:
      'Approved task/failed-continue (M05). Continue in a new session on the mapped recent row.',
    context: readyContext(),
    tasks: (taskId) => taskLoadFor(taskId),
    startOutcome: accepted,
    holdStart: false,
    seed: { openTaskId: 'task-events-reader-failed' },
  }),
  base({
    id: 'task-done',
    label: 'Task done',
    description:
      'Older task/done screen: the retry-budget task on the transcript surface with its summary and the read-only Changes pane open. The single-file Changes document is the same fixture as task-changes-single.',
    context: readyContext(),
    tasks: (taskId) => taskLoadFor(taskId),
    startOutcome: accepted,
    holdStart: false,
    seed: {
      openTaskId: 'task-retry-budget-done',
      eventsPaneOpen: true,
      changesChrome: QUEUE_SELECTED_CHROME,
    },
  }),
  base({
    id: 'needs-you-empty',
    label: 'Needs you empty',
    description:
      'Approved needs-you/empty specimen. Complete coverage and zero requests.',
    context: readyContext(),
    needsYou: emptyNeedsYouLoad(),
    startOutcome: accepted,
    holdStart: false,
  }),
  base({
    id: 'needs-you-loading',
    label: 'Needs you loading',
    description:
      'Approved needs-you/loading main-pane skeleton (Design 9d19fd7). Deferred Needs you read; populated sidebar context stays live. Full sidebar SB and minimum window are not accepted in this slice.',
    context: readyContext(),
    needsYou: 'defer',
    startOutcome: accepted,
    holdStart: false,
  }),
  ...LOADING_SCENARIOS,
  ...CAPACITY_SCENARIOS,
  ...MINIMUM_SCENARIOS,
  ...CENTERED_SCENARIOS,
  ...CENTERED_AMENDMENT_SCENARIOS,
  ...CENTERED_MODEL_SCENARIOS,
  ...CENTERED_REPOSITORY_SCENARIOS,
  ...SIDEBAR_HISTORY_SCENARIOS,
  ...TRANSCRIPT_SCENARIOS,
  ...PARALLEL_LANE_SCENARIOS,
  ...PARALLEL_QUEUED_SCENARIOS,
  ...PENDING_LAUNCH_SCENARIOS,
  ...TASK_STATUS_SCENARIOS,
  ...TASK_OVERFLOW_SCENARIOS,
  ...TASK_CHANGES_SCENARIOS,
  ...TASK_EVENTS_SCENARIOS.filter((s) => s.id !== 'task-events-loading'),
  ...TASK_PANE_TOPBAR_SCENARIOS,
  ...TASK_MESSAGES_SCENARIOS,
  ...TASK_APPROVAL_SCENARIOS,
  ...NEEDS_YOU_APPROVAL_SCENARIOS,
  ...DESIGN_APPROVED_SCENARIOS,
  ...INSPECTOR_APPROVAL_SCENARIOS,
  ...RUNTIME_GATE_SCENARIOS,
]
