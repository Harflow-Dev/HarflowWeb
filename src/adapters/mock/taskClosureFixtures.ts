/**
 * Contract-closure task states (HarflowDesign e2bfeba, approved 2026-11-29):
 * cancel-partial coverage variants and the refused Continue's chain-stop
 * marker variants. Cascade refs carry titles as joined from the task list.
 */
import { asTaskId } from '../../model'
import type {
  TaskCancelObservation,
  TaskCancelResult,
  TaskContinuationStop,
  TaskObservation,
} from '../../model'
import { UNRECORDED_ENFORCEMENT } from './taskEnforcementFixtures'
import { stoppedObservation } from './taskStatusFixtures'

function todayAt(hours: number, minutes: number): string {
  const at = new Date()
  at.setHours(hours, minutes, 0, 0)
  return at.toISOString()
}

const READ_AT = todayAt(10, 42)

export const TASK_CANCEL_PARTIAL_ID = asTaskId('task-m05-cancel-partial')
export const TASK_CANCEL_PARTIAL_COMPLETE_ID = asTaskId(
  'task-m05-cancel-partial-complete',
)
export const TASK_CANCEL_PARTIAL_UNKNOWN_ID = asTaskId(
  'task-m05-cancel-partial-unknown',
)
export const TASK_CONTINUE_REFUSED_ID = asTaskId('task-m05-continue-refused')
export const TASK_REFUSED_MARKER_STOPPED_ID = asTaskId(
  'task-m05-refused-marker-stopped',
)
export const TASK_REFUSED_MARKER_UNATTRIBUTED_ID = asTaskId(
  'task-m05-refused-marker-unattributed',
)
export const TASK_REFUSED_MARKER_UNKNOWN_ID = asTaskId(
  'task-m05-refused-marker-unknown',
)
export const TASK_REFUSED_MARKER_NOT_STOPPED_ID = asTaskId(
  'task-m05-refused-marker-not-stopped',
)
export const TASK_REFUSED_MARKER_ABSENT_ID = asTaskId(
  'task-m05-refused-marker-absent',
)

const REBUILD_INDEX = {
  taskId: asTaskId('task-m05-rebuild-index'),
  title: 'Rebuild the index',
}
const MIGRATE_STORE = {
  taskId: asTaskId('task-m05-migrate-fixture-store'),
  title: 'Migrate the fixture store',
}
const SOAK_TEST = {
  taskId: asTaskId('task-m05-run-soak-test'),
  title: 'Run the soak test',
}
const REPORT = {
  taskId: asTaskId('task-m05-generate-report'),
  title: 'Generate the report',
}
const ARCHIVE = {
  taskId: asTaskId('task-m05-archive-results'),
  title: 'Archive the results',
}
const RELEASE_NOTES = {
  taskId: asTaskId('task-m05-draft-release-notes'),
  title: 'Draft the release notes',
}

function observed(
  selfId: ReturnType<typeof asTaskId>,
  coverage: TaskCancelObservation['coverage'],
  truncated: boolean,
): TaskCancelObservation {
  if (coverage === 'unknown') {
    return { coverage, truncated: false, observedAt: READ_AT, items: [] }
  }
  return {
    coverage,
    truncated,
    observedAt: READ_AT,
    items: [
      {
        taskId: selfId,
        state: 'stopped',
        basis: 'observed_settlement',
        status: 'cancelled',
      },
      {
        ...RELEASE_NOTES,
        state: 'stopped',
        basis: 'observed_settlement',
        status: 'cancelled',
      },
      {
        ...REPORT,
        state: 'running',
        basis: 'confirmed_live_identity',
        status: 'completed',
      },
      {
        ...SOAK_TEST,
        state: 'unknown',
        basis: 'insufficient_evidence',
        status: null,
      },
    ],
  }
}

function fullReport(observation: TaskCancelObservation): TaskCancelResult {
  return {
    notSignalled: [REBUILD_INDEX],
    ownerStillSettling: [MIGRATE_STORE],
    notRecorded: [SOAK_TEST],
    sigkillSurvivors: [REPORT],
    unconverged: [ARCHIVE],
    cascadeIncomplete: true,
    historyIncomplete: true,
    unrecordedPhaseWrites: true,
    observation,
  }
}

/** Complete coverage leaves only the result-level phase-write warning. */
function completeReport(observation: TaskCancelObservation): TaskCancelResult {
  return {
    notSignalled: [],
    ownerStillSettling: [],
    notRecorded: [],
    sigkillSurvivors: [],
    unconverged: [],
    cascadeIncomplete: false,
    historyIncomplete: false,
    unrecordedPhaseWrites: true,
    observation,
  }
}

function cancelled(
  taskId: ReturnType<typeof asTaskId>,
  extra: Partial<TaskObservation>,
): TaskObservation {
  return stoppedObservation(taskId, {
    statusRead: { kind: 'observed', status: 'cancelled' },
    elapsedSeconds: 271,
    enforcement: UNRECORDED_ENFORCEMENT,
    ...extra,
  })
}

function refused(
  taskId: ReturnType<typeof asTaskId>,
  continuationStop?: TaskContinuationStop,
): TaskObservation {
  return cancelled(taskId, continuationStop ? { continuationStop } : {})
}

export function taskClosureObservations(): readonly TaskObservation[] {
  const p = TASK_CANCEL_PARTIAL_ID
  const c = TASK_CANCEL_PARTIAL_COMPLETE_ID
  const u = TASK_CANCEL_PARTIAL_UNKNOWN_ID
  return [
    cancelled(p, { cancelResult: fullReport(observed(p, 'incomplete', true)) }),
    cancelled(c, { cancelResult: completeReport(observed(c, 'complete', false)) }),
    cancelled(u, { cancelResult: fullReport(observed(u, 'unknown', false)) }),
    refused(TASK_CONTINUE_REFUSED_ID),
    refused(TASK_REFUSED_MARKER_STOPPED_ID, {
      state: 'stopped',
      chainRootTaskId: TASK_REFUSED_MARKER_STOPPED_ID,
      cancelledTask: REBUILD_INDEX,
      observedAt: READ_AT,
    }),
    refused(TASK_REFUSED_MARKER_UNATTRIBUTED_ID, {
      state: 'stopped',
      chainRootTaskId: TASK_REFUSED_MARKER_UNATTRIBUTED_ID,
      cancelledTask: null,
      observedAt: READ_AT,
    }),
    refused(TASK_REFUSED_MARKER_UNKNOWN_ID, { state: 'unknown' }),
    refused(TASK_REFUSED_MARKER_NOT_STOPPED_ID, { state: 'not_stopped' }),
    refused(TASK_REFUSED_MARKER_ABSENT_ID, { state: 'absent' }),
  ]
}

export const TASK_CLOSURE_BY_ID: ReadonlyMap<string, TaskObservation> = new Map(
  taskClosureObservations().map((o) => [o.taskId, o] as const),
)
