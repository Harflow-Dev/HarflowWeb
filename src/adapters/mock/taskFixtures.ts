/**
 * Mapped task fixtures on the Design 854caae transcript surface.
 * Mock-only presentation — not a public ctl transcript protocol.
 */
import { EDIT_REPO_ENFORCEMENT } from './taskEnforcementFixtures'
import { asTaskId } from '../../model'
import type { TaskLoad, TaskObservation } from '../../model'
import {
  eventsReaderFailedTranscript,
  preloadTranscript,
  retryBudgetDoneTranscript,
  slotReleaseTranscript,
} from './mappedTaskTranscripts'
import {
  composerEdgeRunningConversation,
  composerEdgeShortConversation,
  failedConversation,
  runningConversation,
} from './taskConversationFixtures'
import { retryBudgetSummary } from './taskSummaryFixture'
import {
  TRANSCRIPT_TASK_IDS,
  transcriptTaskObservation,
  type TranscriptMount,
} from './transcriptFixtures'
import { TASK_CHANGES_BY_ID } from './taskChangesTaskFixtures'
import { TASK_EVENTS_BY_ID } from './taskEventsTaskFixtures'
import { TASK_OVERFLOW_BY_ID } from './taskOverflowFixtures'
import { TASK_STATUS_BY_ID } from './taskStatusFixtures'
import { TASK_CLOSURE_BY_ID } from './taskClosureFixtures'
import { TASK_ARTIFACTS_BY_ID } from './taskArtifactsFixtures'
import { TASK_PANE_TOPBAR_BY_ID } from './taskPaneTopbarFixtures'
import { TASK_APPROVAL_BY_ID } from './taskApprovalFixtures'
import { TASK_MESSAGES_BY_ID } from './taskMessageFixtures'

/** Mapped from sidebar row "Fix flaky slot release test". */
export const SLOT_RELEASE_TASK_ID = asTaskId('task-slot-release')

/** Composer-edge overflow specimen (Design states-composer-edge.js). */
export const COMPOSER_EDGE_TASK_ID = asTaskId('task-composer-edge')

/** Short composer-edge feed — no fade. */
export const COMPOSER_EDGE_SHORT_TASK_ID = asTaskId('task-composer-edge-short')

/** Second mapped running task for switch/stale tests. */
export const PRELOAD_TASK_ID = asTaskId('task-preload-bridge')

/** Mapped from Recent work "Migrate events.jsonl reader" (task/failed). */
export const EVENTS_READER_FAILED_TASK_ID = asTaskId('task-events-reader-failed')

/** Mapped from Recent work "Add retry budget to delivery queue" (task/done). */
export const RETRY_BUDGET_DONE_TASK_ID = asTaskId('task-retry-budget-done')

const ACCESS_EDIT = 'edit_repo' as const
const REPO_MCP = {
  name: 'HarflowMCP',
  path: '~/Code/Harflow/HarflowMCP',
} as const
const REPO_WEB = {
  name: 'HarflowWeb',
  path: '~/Code/Harflow/HarflowWeb',
} as const

export function slotReleaseObservation(): TaskObservation {
  return {
    taskId: SLOT_RELEASE_TASK_ID,
    title: 'Fix flaky slot release test',
    headerMeta: 'Claude · Opus 5.5 · HarflowMCP',
    statusRead: { kind: 'observed', status: 'running' },
    elapsedSeconds: 252,
    conversation: runningConversation(),
    transcript: slotReleaseTranscript(),
    detailsPane: null,
    repository: REPO_MCP,
    accessLevel: ACCESS_EDIT,
    enforcement: EDIT_REPO_ENFORCEMENT,
  }
}

function composerEdgeObservation(
  taskId: ReturnType<typeof asTaskId>,
  conversation: TaskObservation['conversation'],
): TaskObservation {
  const base = slotReleaseObservation()
  if (conversation === undefined) {
    const { conversation: _omit, ...rest } = base
    return { ...rest, taskId }
  }
  return {
    ...base,
    taskId,
    conversation,
  }
}

export function preloadObservation(): TaskObservation {
  return {
    taskId: PRELOAD_TASK_ID,
    title: 'Review preload bridge',
    headerMeta: 'Claude · Opus 5.5 · HarflowMCP',
    statusRead: { kind: 'observed', status: 'running' },
    elapsedSeconds: 63,
    transcript: preloadTranscript(),
    detailsPane: null,
    repository: REPO_MCP,
    accessLevel: ACCESS_EDIT,
    enforcement: EDIT_REPO_ENFORCEMENT,
  }
}

export function eventsReaderFailedObservation(): TaskObservation {
  return {
    taskId: EVENTS_READER_FAILED_TASK_ID,
    title: 'Migrate events.jsonl reader',
    headerMeta: 'Claude · Opus 5.5 · HarflowMCP',
    statusRead: { kind: 'observed', status: 'failed' },
    elapsedSeconds: 468,
    exitObserved: true,
    conversation: failedConversation(),
    failure: {
      title: 'Task failed: the harness exited with code 1',
      intro: 'The last error was:',
      lastError:
        'json.decoder.JSONDecodeError: Unterminated string starting at: line 1 column 38',
    },
    transcript: eventsReaderFailedTranscript(),
    detailsPane: null,
    repository: REPO_MCP,
    accessLevel: ACCESS_EDIT,
    enforcement: EDIT_REPO_ENFORCEMENT,
  }
}

export function retryBudgetCompletedObservation(): TaskObservation {
  return {
    taskId: RETRY_BUDGET_DONE_TASK_ID,
    title: 'Add retry budget to delivery queue',
    headerMeta: 'Claude · Opus 5.5 · HarflowWeb',
    statusRead: { kind: 'observed', status: 'completed' },
    elapsedSeconds: 1264,
    exitObserved: true,
    summary: retryBudgetSummary(),
    transcript: retryBudgetDoneTranscript(),
    detailsPane: 'changes',
    repository: REPO_WEB,
    accessLevel: ACCESS_EDIT,
    enforcement: EDIT_REPO_ENFORCEMENT,
  }
}

const BY_ID: ReadonlyMap<string, TaskObservation> = new Map([
  [SLOT_RELEASE_TASK_ID, slotReleaseObservation()],
  [
    COMPOSER_EDGE_TASK_ID,
    composerEdgeObservation(
      COMPOSER_EDGE_TASK_ID,
      composerEdgeRunningConversation(),
    ),
  ],
  [
    COMPOSER_EDGE_SHORT_TASK_ID,
    composerEdgeObservation(
      COMPOSER_EDGE_SHORT_TASK_ID,
      composerEdgeShortConversation(),
    ),
  ],
  [PRELOAD_TASK_ID, preloadObservation()],
  [EVENTS_READER_FAILED_TASK_ID, eventsReaderFailedObservation()],
  [RETRY_BUDGET_DONE_TASK_ID, retryBudgetCompletedObservation()],
  ...(Object.keys(TRANSCRIPT_TASK_IDS) as TranscriptMount[]).map(
    (mount) =>
      [TRANSCRIPT_TASK_IDS[mount], transcriptTaskObservation(mount)] as const,
  ),
  ...TASK_STATUS_BY_ID,
  ...TASK_CLOSURE_BY_ID,
  ...TASK_ARTIFACTS_BY_ID,
  ...TASK_OVERFLOW_BY_ID,
  ...TASK_CHANGES_BY_ID,
  ...TASK_EVENTS_BY_ID,
  ...TASK_PANE_TOPBAR_BY_ID,
  ...TASK_MESSAGES_BY_ID,
  ...TASK_APPROVAL_BY_ID,
])

export function taskLoadFor(taskId: string): TaskLoad {
  const observation = BY_ID.get(taskId)
  if (!observation) {
    return {
      kind: 'unavailable',
      message: `No mock transcript is mapped for task ${taskId}.`,
    }
  }
  return { kind: 'ready', observation }
}

export function populatedTaskLoad(): TaskLoad {
  return { kind: 'ready', observation: slotReleaseObservation() }
}