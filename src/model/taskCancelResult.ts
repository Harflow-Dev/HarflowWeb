import type { TaskId } from './ids'
import type { EngineTaskStatus } from './task'

/**
 * A task named by the cancel cascade. The title is joined by the adapter from
 * the task list; absent when the list does not carry that task.
 */
export type TaskCascadeRef = {
  readonly taskId: TaskId
  readonly title?: string
}

export type TaskCancelObservedState = 'stopped' | 'running' | 'unknown'

export type TaskCancelObservedBasis =
  | 'observed_settlement'
  | 'confirmed_live_identity'
  | 'proven_not_started'
  | 'insufficient_evidence'

/** One row of the read-only post-stop observation (task-cancel-cascade.v1). */
export type TaskCancelObservedItem = TaskCascadeRef & {
  readonly state: TaskCancelObservedState
  readonly basis: TaskCancelObservedBasis
  /** Recorded status beside the observed state; null when none was read. */
  readonly status: EngineTaskStatus | null
}

export type TaskCancelObservationCoverage = 'complete' | 'incomplete' | 'unknown'

/**
 * Observation after the stop, over recorded tasks and pending launches.
 * Unknown coverage carries no rows; nothing is inferred about tasks not shown.
 */
export type TaskCancelObservation = {
  readonly coverage: TaskCancelObservationCoverage
  /** Rows were dropped by the observation's byte limit. */
  readonly truncated: boolean
  /** ISO-8601 time the observation was read. */
  readonly observedAt: string
  readonly items: readonly TaskCancelObservedItem[]
}

/**
 * Cascade fields on the cancel result (HarflowMCP 0.0.14
 * task-cancel-cascade.v1). Every list is as reported; nothing is derived.
 */
export type TaskCancelResult = {
  readonly notSignalled: readonly TaskCascadeRef[]
  readonly ownerStillSettling: readonly TaskCascadeRef[]
  readonly notRecorded: readonly TaskCascadeRef[]
  readonly sigkillSurvivors: readonly TaskCascadeRef[]
  readonly unconverged: readonly TaskCascadeRef[]
  readonly cascadeIncomplete: boolean
  readonly historyIncomplete: boolean
  /** Result-level: some stop signals could not be recorded. */
  readonly unrecordedPhaseWrites: boolean
  readonly observation?: TaskCancelObservation
}

/**
 * Chain-stop marker on status (task-continuation-stop.v1). `absent` means the
 * engine does not report chain stops or the read carried no observation.
 */
export type TaskContinuationStop =
  | { readonly state: 'absent' }
  | { readonly state: 'unknown' }
  | { readonly state: 'not_stopped' }
  | {
      readonly state: 'stopped'
      readonly chainRootTaskId: TaskId
      /** Syntactic attribution only; null when the marker names no task. */
      readonly cancelledTask: TaskCascadeRef | null
      readonly observedAt: string
    }
