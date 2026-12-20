import type { TaskArtifact, TaskArtifactsRead } from '../model'
import { asObservationId } from '../model'
import type { LoadTaskArtifactsUseCase } from '../application'

/**
 * Artifacts tab request state (task-artifacts.v1). The contract has no
 * loading wire state; `loading` and the next-page `more` states are consumer
 * request states. Rows already read stay on screen as earlier observations.
 */
export type TaskArtifactsPaneState = {
  readonly status:
    | 'idle'
    | 'loading'
    | 'ready'
    | 'unsupported'
    | 'unavailable'
    /** First page answered ownership_preparing; retry reads it again. */
    | 'preparing'
  readonly items: readonly TaskArtifact[]
  /** Registered references, once a page was read; null draws no tab count. */
  readonly count: number | null
  readonly nextCursor: string | null
  readonly hasMore: boolean
  /**
   * Next-page read: `refused` is a cursor the engine no longer accepts or a
   * failed read (reload from the first page); `preparing` keeps the page and cursor.
   */
  readonly more: 'idle' | 'loading' | 'refused' | 'preparing'
}

export const IDLE_ARTIFACTS: TaskArtifactsPaneState = {
  status: 'idle',
  items: [],
  count: null,
  nextCursor: null,
  hasMore: false,
  more: 'idle',
}

export const LOADING_ARTIFACTS: TaskArtifactsPaneState = {
  ...IDLE_ARTIFACTS,
  status: 'loading',
}

/** Apply a first-page answer: rows from any earlier read are not kept. */
export function applyFirstArtifactsRead(
  read: TaskArtifactsRead,
): TaskArtifactsPaneState {
  switch (read.kind) {
    case 'page':
      return {
        status: 'ready',
        items: read.page.items,
        count: read.page.count,
        nextCursor: read.page.nextCursor,
        hasMore: read.page.hasMore,
        more: 'idle',
      }
    case 'unsupported':
      return { ...IDLE_ARTIFACTS, status: 'unsupported' }
    case 'preparing':
      return { ...IDLE_ARTIFACTS, status: 'preparing' }
    case 'unavailable':
    case 'refused':
      return { ...IDLE_ARTIFACTS, status: 'unavailable' }
    default: {
      const unreachable: never = read
      return unreachable
    }
  }
}

/**
 * Apply a next-page answer. A page appends; a refused cursor, an unavailable
 * read or a preparing answer keeps the loaded rows (and, for preparing, the
 * cursor).
 */
export function applyMoreArtifactsRead(
  state: TaskArtifactsPaneState,
  read: TaskArtifactsRead,
): TaskArtifactsPaneState {
  switch (read.kind) {
    case 'page':
      return {
        status: 'ready',
        items: [...state.items, ...read.page.items],
        count: read.page.count,
        nextCursor: read.page.nextCursor,
        hasMore: read.page.hasMore,
        more: 'idle',
      }
    case 'refused':
      return { ...state, more: 'refused' }
    case 'preparing':
      return { ...state, more: 'preparing' }
    case 'unsupported':
      return { ...IDLE_ARTIFACTS, status: 'unsupported' }
    case 'unavailable':
      // A failed continuation read keeps the loaded rows and offers reload.
      return { ...state, more: 'refused' }
    default: {
      const unreachable: never = read
      return unreachable
    }
  }
}

/**
 * Stand-in for sessions built without an artifacts read (older tests and
 * hosts): every read answers unsupported, which draws the unsupported note.
 */
export const UNSUPPORTED_TASK_ARTIFACTS: LoadTaskArtifactsUseCase = {
  read(_query, onUpdate) {
    onUpdate({ kind: 'unsupported' })
    return { id: asObservationId('artifacts-unsupported'), cancel() {} }
  },
}
