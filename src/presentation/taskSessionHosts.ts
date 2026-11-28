import type { ObservationHandle } from '../model'
import type { PaneActionsHost } from './taskSessionPaneActions'
import type { TaskHoldSession } from './taskSessionHold'
import type { PaneMemory } from './taskSessionPane'
import type { TaskScreenState } from './taskState'

/** Accessors built with arrow closures so `this` is never aliased. */
export type TaskHoldAccessors = {
  readonly isClosed: () => boolean
  readonly getEpoch: () => number
  readonly setEpoch: (value: number) => void
  readonly getObservation: () => ObservationHandle | null
  readonly setObservation: (value: ObservationHandle | null) => void
  readonly getPanes: () => { stopChanges(): void; stopEvents(): void }
  readonly getState: () => TaskScreenState
  readonly publish: (next: TaskScreenState) => void
}

export type TaskPaneAccessors = {
  readonly isClosed: () => boolean
  readonly getState: () => TaskScreenState
  readonly getPanes: () => PaneActionsHost['panes']
  readonly getPaneMemory: () => PaneMemory
  readonly publish: (next: TaskScreenState) => void
}

/** Explicit host from accessors so field renames are compile errors. */
export function taskHoldHost(accessors: TaskHoldAccessors): TaskHoldSession {
  return {
    get closed() {
      return accessors.isClosed()
    },
    get observationEpoch() {
      return accessors.getEpoch()
    },
    set observationEpoch(value: number) {
      accessors.setEpoch(value)
    },
    get observation() {
      return accessors.getObservation()
    },
    set observation(value: ObservationHandle | null) {
      accessors.setObservation(value)
    },
    get panes() {
      return accessors.getPanes()
    },
    get state() {
      return accessors.getState()
    },
    publish(next: TaskScreenState) {
      accessors.publish(next)
    },
  }
}

export function taskPaneHost(accessors: TaskPaneAccessors): PaneActionsHost {
  return {
    get closed() {
      return accessors.isClosed()
    },
    get state() {
      return accessors.getState()
    },
    get panes() {
      return accessors.getPanes()
    },
    get paneMemory() {
      return accessors.getPaneMemory()
    },
    publish(next: TaskScreenState) {
      accessors.publish(next)
    },
  }
}
