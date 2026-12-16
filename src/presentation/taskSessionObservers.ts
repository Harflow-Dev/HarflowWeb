import type {
  LoadTaskArtifactsUseCase,
  LoadTaskChangesUseCase,
  LoadTaskEventsUseCase,
} from '../application'
import type { ObservationHandle } from '../model'
import type { TaskScreenState } from './taskState'
import {
  beginPaneChangesObservation,
  type ChangesPaneHost,
} from './taskSessionPane'
import {
  artifactsReadAllowed,
  beginPaneArtifactsRead,
  type ArtifactsPaneHost,
  type ArtifactsReadMode,
} from './taskSessionArtifacts'
import {
  beginPaneEventsObservation,
  beginPaneOlderObservation,
  type EventsPaneHost,
} from './taskSessionEvents'

/** Narrow capabilities the session lends to its pane observers. */
export type PaneOwner = {
  isDisposed(): boolean
  getState(): TaskScreenState
  publish(next: TaskScreenState): void
  readonly loadTaskChanges: LoadTaskChangesUseCase
  readonly loadTaskEvents: LoadTaskEventsUseCase
  readonly loadTaskArtifacts: LoadTaskArtifactsUseCase
}

/** Changes and Events pane observation handles, epochs, and host bindings. */
export class TaskPaneObservers
  implements ChangesPaneHost, EventsPaneHost, ArtifactsPaneHost
{
  private changesGen = 0
  private eventsGen = 0
  private changesObservation: ObservationHandle | null = null
  private eventsObservation: ObservationHandle | null = null
  private olderObservation: ObservationHandle | null = null
  private artifactsGen = 0
  private artifactsObservation: ObservationHandle | null = null

  private readonly owner: PaneOwner

  constructor(owner: PaneOwner) {
    this.owner = owner
  }

  get loadTaskChanges(): LoadTaskChangesUseCase {
    return this.owner.loadTaskChanges
  }

  get loadTaskEvents(): LoadTaskEventsUseCase {
    return this.owner.loadTaskEvents
  }

  get loadTaskArtifacts(): LoadTaskArtifactsUseCase {
    return this.owner.loadTaskArtifacts
  }

  isDisposed(): boolean {
    return this.owner.isDisposed()
  }

  getState(): TaskScreenState {
    return this.owner.getState()
  }

  publish(next: TaskScreenState): void {
    this.owner.publish(next)
  }

  changesEpoch(): number {
    return this.changesGen
  }

  eventsEpoch(): number {
    return this.eventsGen
  }

  bumpChangesEpoch(): number {
    this.changesGen += 1
    return this.changesGen
  }

  bumpEventsEpoch(): number {
    this.eventsGen += 1
    return this.eventsGen
  }

  artifactsEpoch(): number {
    return this.artifactsGen
  }

  bumpArtifactsEpoch(): number {
    this.artifactsGen += 1
    return this.artifactsGen
  }

  setArtifactsObservation(handle: ObservationHandle | null): void {
    this.artifactsObservation = handle
  }

  beginArtifacts(mode: ArtifactsReadMode): void {
    this.artifactsObservation?.cancel()
    this.artifactsObservation = null
    beginPaneArtifactsRead(this, mode)
  }

  /** First read once the pane shows Artifacts for a readable task. */
  syncArtifacts(): void {
    const state = this.owner.getState()
    if (artifactsReadAllowed(state) && state.artifacts.status === 'idle') {
      this.beginArtifacts('first')
    }
  }

  stopArtifacts(): void {
    this.artifactsGen += 1
    this.artifactsObservation?.cancel()
    this.artifactsObservation = null
  }

  setChangesObservation(handle: ObservationHandle | null): void {
    this.changesObservation = handle
  }

  setEventsObservation(handle: ObservationHandle | null): void {
    this.eventsObservation = handle
  }

  setOlderObservation(handle: ObservationHandle | null): void {
    this.olderObservation = handle
  }

  hasChangesObservation(): boolean {
    return this.changesObservation !== null
  }

  hasEventsObservation(): boolean {
    return this.eventsObservation !== null
  }

  beginChanges(): void {
    this.changesObservation?.cancel()
    beginPaneChangesObservation(this)
  }

  beginEvents(): void {
    this.eventsObservation?.cancel()
    this.olderObservation?.cancel()
    beginPaneEventsObservation(this)
  }

  beginOlder(): void {
    this.olderObservation?.cancel()
    beginPaneOlderObservation(this)
  }

  stopChanges(): void {
    this.changesGen += 1
    this.changesObservation?.cancel()
    this.changesObservation = null
  }

  stopEvents(): void {
    this.eventsGen += 1
    this.eventsObservation?.cancel()
    this.eventsObservation = null
    this.olderObservation?.cancel()
    this.olderObservation = null
  }

  dispose(): void {
    this.stopChanges()
    this.stopEvents()
    this.stopArtifacts()
  }
}
