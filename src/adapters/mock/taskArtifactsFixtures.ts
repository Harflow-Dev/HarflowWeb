/**
 * Artifacts tab fixtures (HarflowDesign e2bfeba m05-proposal.js ARTIFACTS,
 * approved 2026-11-29) on the done task "Add retry budget to delivery queue".
 * Cursors are opaque mock strings, never parsed by presentation.
 */
import { asTaskId } from '../../model'
import type {
  TaskArtifact,
  TaskArtifactsQuery,
  TaskArtifactsRead,
  TaskObservation,
} from '../../model'
import { retryBudgetBase } from './taskStatusFixtures'

function todayAt(hours: number, minutes: number): string {
  const at = new Date()
  at.setHours(hours, minutes, 0, 0)
  return at.toISOString()
}

export const TASK_ARTIFACTS_POPULATED_ID = asTaskId('task-artifacts-populated')
export const TASK_ARTIFACTS_PAGE_ERROR_ID = asTaskId('task-artifacts-page-error')
export const TASK_ARTIFACTS_EMPTY_ID = asTaskId('task-artifacts-empty')
export const TASK_ARTIFACTS_LOADING_ID = asTaskId('task-artifacts-loading')
export const TASK_ARTIFACTS_ERROR_ID = asTaskId('task-artifacts-error')
export const TASK_ARTIFACTS_PREPARING_ID = asTaskId('task-artifacts-preparing')
export const TASK_ARTIFACTS_UNSUPPORTED_ID = asTaskId(
  'task-artifacts-unsupported',
)

const ROOT = '/Users/dev/code/HarflowWeb'
const NEXT_CURSOR = 'artifacts-page-2'

function artifact(
  artifactId: string,
  fields: Omit<TaskArtifact, 'artifactId' | 'observedAt'>,
): TaskArtifact {
  return { artifactId, ...fields, observedAt: todayAt(10, 52) }
}

const FIRST_PAGE: readonly TaskArtifact[] = [
  artifact('art-digest', {
    path: `${ROOT}/reports/digest.md`,
    kind: 'report',
    note: 'Retry budget summary, kept verbatim as registered.',
    registeredAt: todayAt(10, 12),
    provenance: 'verified_process_lineage',
    sizeBytes: 4301,
    availability: 'available',
  }),
  artifact('art-coverage', {
    path: `${ROOT}/reports/coverage.xml`,
    kind: 'report',
    note: 'Coverage of the retry budget test run.',
    registeredAt: todayAt(10, 12),
    provenance: 'verified_process_lineage',
    sizeBytes: 90112,
    availability: 'changed',
  }),
  artifact('art-profile', {
    path: `${ROOT}/reports/profile.trace`,
    kind: 'log',
    note: 'Profiling trace of the delivery queue.',
    registeredAt: todayAt(9, 58),
    provenance: 'observed_backend_plan',
    sizeBytes: 512,
    availability: 'deleted',
  }),
]

const SECOND_PAGE: readonly TaskArtifact[] = [
  artifact('art-report', {
    path: '/Users/dev/.harflow/outputs/7be02d91/report-7be02d91.md',
    kind: 'report',
    note: 'Final report published by the engine with the drained summary.',
    registeredAt: todayAt(10, 44),
    provenance: 'engine_output',
    sizeBytes: 2150,
    availability: 'available',
  }),
  artifact('art-notes', {
    path: `${ROOT}/notes.md`,
    kind: 'other',
    note: 'Working notes kept verbatim as registered.',
    registeredAt: todayAt(10, 30),
    provenance: 'verified_process_lineage',
    sizeBytes: 1126,
    availability: 'unavailable',
  }),
]

const FIRST: TaskArtifactsRead = {
  kind: 'page',
  page: { items: FIRST_PAGE, nextCursor: NEXT_CURSOR, hasMore: true, count: 5 },
}

const SECOND: TaskArtifactsRead = {
  kind: 'page',
  page: { items: SECOND_PAGE, nextCursor: null, hasMore: false, count: 5 },
}

/** Next-page answer per task; first-page answers follow below. */
const NEXT_PAGE: ReadonlyMap<string, TaskArtifactsRead> = new Map<string, TaskArtifactsRead>([
  [TASK_ARTIFACTS_POPULATED_ID, SECOND],
  [TASK_ARTIFACTS_PAGE_ERROR_ID, { kind: 'refused', reason: 'cursor_stale' }],
  [TASK_ARTIFACTS_PREPARING_ID, { kind: 'preparing' }],
])

const FIRST_READ: ReadonlyMap<string, TaskArtifactsRead> = new Map<string, TaskArtifactsRead>([
  [TASK_ARTIFACTS_POPULATED_ID, FIRST],
  [TASK_ARTIFACTS_PAGE_ERROR_ID, FIRST],
  [TASK_ARTIFACTS_PREPARING_ID, FIRST],
  [
    TASK_ARTIFACTS_EMPTY_ID,
    { kind: 'page', page: { items: [], nextCursor: null, hasMore: false, count: 0 } },
  ],
  [TASK_ARTIFACTS_ERROR_ID, { kind: 'unavailable' }],
  [TASK_ARTIFACTS_UNSUPPORTED_ID, { kind: 'unsupported' }],
])

/**
 * One artifacts read for the mock engine. Null means the read never answers
 * (the loading state). Unmapped tasks read as an empty registration set, so
 * no task ever sees another task's references.
 */
export function taskArtifactsReadFor(
  query: TaskArtifactsQuery,
): TaskArtifactsRead | null {
  if (query.taskId === TASK_ARTIFACTS_LOADING_ID) return null
  if (query.cursor !== null) {
    if (query.cursor !== NEXT_CURSOR) {
      return { kind: 'refused', reason: 'cursor_invalid' }
    }
    return NEXT_PAGE.get(query.taskId) ?? { kind: 'refused', reason: 'cursor_invalid' }
  }
  return (
    FIRST_READ.get(query.taskId) ?? {
      kind: 'page',
      page: { items: [], nextCursor: null, hasMore: false, count: 0 },
    }
  )
}

export const TASK_ARTIFACTS_BY_ID: ReadonlyMap<string, TaskObservation> = new Map(
  [
    TASK_ARTIFACTS_POPULATED_ID,
    TASK_ARTIFACTS_PAGE_ERROR_ID,
    TASK_ARTIFACTS_EMPTY_ID,
    TASK_ARTIFACTS_LOADING_ID,
    TASK_ARTIFACTS_ERROR_ID,
    TASK_ARTIFACTS_PREPARING_ID,
    TASK_ARTIFACTS_UNSUPPORTED_ID,
  ].map((id) => [id, retryBudgetBase(id, {})] as const),
)
