import type { LoadHarnessesUseCase } from '../application'
import type { HarnessesLoad, ObservationHandle } from '../model'
import {
  initialHarnessesState,
  type HarnessesChromeSeed,
  type HarnessesScreenState,
} from './harnessesState'
import { adoptObservation } from './adoptObservation'

export type HarnessesListener = (state: HarnessesScreenState) => void

/**
 * Read-only harness observation. Replacement and disposal bump the epoch
 * so a captured callback cannot restore a previous ready observation.
 */
export class HarnessesSession {
  private state = initialHarnessesState()
  private observationEpoch = 0
  private disposed = false
  private observation: ObservationHandle | null = null
  private readonly listeners = new Set<HarnessesListener>()
  private readonly loadHarnesses: LoadHarnessesUseCase

  constructor(loadHarnesses: LoadHarnessesUseCase) {
    this.loadHarnesses = loadHarnesses
  }

  subscribe(listener: HarnessesListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): HarnessesScreenState {
    return this.state
  }

  start(): void {
    this.disposed = false
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.publish({ ...this.state, load: { kind: 'loading' } })
    if (this.disposed || gen !== this.observationEpoch) return
    adoptObservation(
      this.loadHarnesses.observe((load) => this.applyLoad(load, gen)),
      () => !this.disposed && gen === this.observationEpoch,
      (handle) => {
        this.observation = handle
      },
    )
  }

  dispose(): void {
    this.disposed = true
    this.observationEpoch += 1
    this.observation?.cancel()
    this.observation = null
  }

  /** Expand one harness's MCP approvals, or collapse with null. */
  setExpandedId(id: string | null): void {
    if (this.disposed || id === this.state.expandedId) return
    // The typed value and a refused change belong to the panel that closes.
    this.publish({
      ...this.state,
      expandedId: id,
      approvalDraft: null,
      approvalRefusal: null,
    })
  }

  /** Close the open confirmation (Cancel or Escape). */
  closeDialog(): void {
    if (this.disposed || this.state.dialog === null) return
    this.publish({ ...this.state, dialog: null })
  }

  /**
   * Preview chrome: a typed approval value, a refused change, a failed row
   * action or an open confirmation. Fields left out keep their value.
   */
  applyChrome(seed: HarnessesChromeSeed): void {
    if (this.disposed) return
    this.publish({
      ...this.state,
      dialog: seed.dialog === undefined ? this.state.dialog : seed.dialog,
      approvalDraft:
        seed.approvalDraft === undefined
          ? this.state.approvalDraft
          : seed.approvalDraft,
      approvalRefusal:
        seed.approvalRefusal === undefined
          ? this.state.approvalRefusal
          : seed.approvalRefusal,
      actionFailure:
        seed.actionFailure === undefined
          ? this.state.actionFailure
          : seed.actionFailure,
    })
  }

  private applyLoad(load: HarnessesLoad, gen: number): void {
    if (this.disposed || gen !== this.observationEpoch) return
    const expandedId = this.reconcileExpanded(load)
    this.publish({
      ...this.reconcileChrome(load, expandedId),
      load,
      expandedId,
    })
  }

  /**
   * Chrome tied to a harness the ready observation no longer lists is
   * dropped, so a refusal or dialog never lands on another row.
   */
  private reconcileChrome(
    load: HarnessesLoad,
    expandedId: string | null,
  ): HarnessesScreenState {
    const state = this.state
    if (load.kind !== 'ready') return state
    const listed = (id: string) =>
      load.observation.harnesses.some((row) => row.id === id)
    return {
      ...state,
      dialog:
        state.dialog !== null && listed(state.dialog.harnessId)
          ? state.dialog
          : null,
      approvalDraft: expandedId === null ? null : state.approvalDraft,
      approvalRefusal:
        state.approvalRefusal !== null &&
        state.approvalRefusal.harnessId === expandedId
          ? state.approvalRefusal
          : null,
      actionFailure:
        state.actionFailure !== null && listed(state.actionFailure.harnessId)
          ? state.actionFailure
          : null,
    }
  }

  /** A ready observation that does not list the expanded harness collapses it. */
  private reconcileExpanded(load: HarnessesLoad): string | null {
    const id = this.state.expandedId
    if (id === null || load.kind !== 'ready') return id
    const listed = load.observation.harnesses.some((row) => row.id === id)
    return listed ? id : null
  }

  private publish(next: HarnessesScreenState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}
