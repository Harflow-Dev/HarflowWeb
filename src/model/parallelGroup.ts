import type { ParallelGroupId, TaskId } from './ids'
import type { WorkflowRunLaneBlock } from './workflowExecution'

/**
 * A Parallel group observation.
 * groupId is not a task id or workflow run id.
 */

/** Lane status for the Parallel group screen. */
export type ParallelGroupLaneStatus =
  | 'done'
  | 'running'
  | 'pending'
  | 'failed'
  | 'cancelled'

/** Composer row under a Parallel group lane. */
export type ParallelGroupLaneComposer = {
  readonly locked: boolean
  /** Locked-lane placeholder; otherwise the Message <Harness> label is used. */
  readonly placeholder: string | null
  /** Caption under the composer (e.g. messaging unavailable). */
  readonly note: string | null
}

/** End row under a settled lane body. */
export type ParallelGroupLaneEnd = {
  readonly kind: 'done' | 'failed' | 'cancelled'
  readonly clock: string
  /** Extra clause after the status word, e.g. "taken over". */
  readonly extra: string | null
}

/**
 * Observed delivery state for a queued follow-up in a running lane.
 * Presentation derives caption, Cancel, and delivery outcome lines.
 */
export type ParallelGroupQueuedDelivery = 'queued' | 'delivering' | 'uncertain'

/** One observed queued follow-up; fenced to the lane's task id. */
export type ParallelGroupQueuedMessage = {
  readonly id: string
  /** Task this message belongs to; must match the lane taskId to render. */
  readonly taskId: TaskId
  readonly text: string
  readonly delivery: ParallelGroupQueuedDelivery
}

/**
 * One Parallel group lane.
 * Lane ids are observation facts for this group, not graph node ids.
 */
export type ParallelGroupLane = {
  readonly id: string
  readonly title: string
  /** Full caption under the title (harness · model · extras). */
  readonly agentLabel: string
  readonly status: ParallelGroupLaneStatus
  readonly statusMeta: string
  /** Harness display name for "Message <Harness>" / Send labels. */
  readonly composerName: string
  /** Mapped task for Open task; null when unavailable. */
  readonly taskId: TaskId | null
  readonly prompt: string
  readonly blocks: readonly WorkflowRunLaneBlock[]
  readonly end: ParallelGroupLaneEnd | null
  readonly composer: ParallelGroupLaneComposer
  /** Replace-window history notice; null when absent. */
  readonly historyBoundary: string | null
  /** Body note replacing activity (unavailable / empty). */
  readonly activityNote: string | null
  /** Observed queued follow-ups for this lane's task; empty when none. */
  readonly queuedMessages: readonly ParallelGroupQueuedMessage[]
}

export type ParallelGroupObservation = {
  readonly groupId: ParallelGroupId
  readonly title: string
  /** Null when the badge is omitted (empty group). */
  readonly statusLabel: string | null
  /** Null when enforcement meta is omitted. */
  readonly enforcementLabel: string | null
  readonly lanes: readonly ParallelGroupLane[]
}

export type ParallelGroupLoad =
  | {
      readonly kind: 'loading'
      /** Known member count while loading; null when the count is unknown. */
      readonly memberCount: number | null
      /**
       * The group's name while its lanes load. A group opens by its name, so
       * the title is known (Design `parallel-group/loading-known-title`, owner
       * 2026-12-17); null only until the name is published.
       */
      readonly title: string | null
    }
  | { readonly kind: 'unavailable'; readonly message: string }
  | { readonly kind: 'ready'; readonly group: ParallelGroupObservation }

export const PARALLEL_GROUP_UNAVAILABLE = 'This parallel group is unavailable.'
