import type { TaskId } from './ids'

export type TaskArtifactKind = 'screenshot' | 'log' | 'report' | 'other'

export type TaskArtifactProvenance =
  | 'verified_process_lineage'
  | 'observed_backend_plan'
  | 'engine_output'

/**
 * Stat-only observation of the registered path: available means the path
 * was seen, not that its contents are unchanged, valid or successful.
 */
export type TaskArtifactAvailability =
  | 'available'
  | 'changed'
  | 'deleted'
  | 'unavailable'

/** One registered reference (HarflowMCP 0.0.14 task-artifacts.v1). */
export type TaskArtifact = {
  readonly artifactId: string
  readonly path: string
  readonly kind: TaskArtifactKind
  /** Kept verbatim as registered; display text only. */
  readonly note: string
  readonly registeredAt: string
  readonly provenance: TaskArtifactProvenance
  /** Size as registered, in bytes; absent when the registration has none. */
  readonly sizeBytes?: number
  readonly availability: TaskArtifactAvailability
  readonly observedAt: string
}

export type TaskArtifactsPage = {
  readonly items: readonly TaskArtifact[]
  readonly nextCursor: string | null
  readonly hasMore: boolean
  /** References registered by the task (at most 100). */
  readonly count: number
}

export type TaskArtifactsQuery = {
  readonly taskId: TaskId
  /** Null reads the first page. */
  readonly cursor: string | null
}

/**
 * One artifacts read. Answers once. `unsupported` means the engine lacks the
 * capability (no retry); `unavailable` is an unreadable, malformed or
 * incompatible manifest; `refused` is a cursor the engine no longer accepts
 * (restart from the first page); `preparing` retries the same request.
 */
export type TaskArtifactsRead =
  | { readonly kind: 'page'; readonly page: TaskArtifactsPage }
  | { readonly kind: 'unsupported' }
  | { readonly kind: 'unavailable' }
  | {
      readonly kind: 'refused'
      readonly reason: 'cursor_invalid' | 'cursor_stale'
    }
  | { readonly kind: 'preparing' }
