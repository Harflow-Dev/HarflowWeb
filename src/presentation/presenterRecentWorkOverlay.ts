import type { RetryRecentWorkOlderUseCase } from '../application'
import type { ContextLoad, ObservationHandle } from '../model'
import type { SelectionFields } from './reconcileSelections'
import {
  applyRecentWorkContext,
  bindRecentWorkHost,
  resetRecentWorkOverlay,
  runOlderRecentWorkRetry,
  type RecentWorkHost,
} from './presenterRecentWork'
import type { NewTaskScreenState } from './screenState'

type OverlayBag = {
  isDisposed(): boolean
  getState(): NewTaskScreenState
  setState(partial: Partial<NewTaskScreenState>): void
  publish(partial: Partial<NewTaskScreenState>): void
  readonly retryOlder: RetryRecentWorkOlderUseCase
}

/**
 * Owns older-page observation handles and epoch for Recent work Retry.
 * PresenterSession keeps context observation; this keeps the overlay.
 */
export class RecentWorkOverlay {
  private olderEpoch = 0
  private uiCueNonce = 0
  private olderObservation: ObservationHandle | null = null
  private readonly bag: OverlayBag

  constructor(bag: OverlayBag) {
    this.bag = bag
  }

  reset(): void {
    resetRecentWorkOverlay(this.host())
  }

  retry(): void {
    runOlderRecentWorkRetry(this.host())
  }

  clearCue(nonce?: number): void {
    const cue = this.bag.getState().recentWorkUiCue
    if (cue === null) return
    if (nonce !== undefined && cue.nonce !== nonce) return
    this.bag.publish({ recentWorkUiCue: null })
  }

  /** Focus the Recent work section (unknown-outcome Review Recent work). */
  focusSection(): void {
    this.uiCueNonce += 1
    this.bag.publish({
      recentWorkUiCue: {
        focus: 'section',
        announce: null,
        nonce: this.uiCueNonce,
      },
    })
  }

  applyContext(
    load: ContextLoad,
    gen: number,
    observationEpoch: number,
    selections: SelectionFields,
  ): void {
    applyRecentWorkContext(
      this.host(),
      load,
      gen,
      observationEpoch,
      selections,
    )
  }

  private host(): RecentWorkHost {
    return bindRecentWorkHost({
      isDisposed: () => this.bag.isDisposed(),
      getState: () => this.bag.getState(),
      setState: (partial) => this.bag.setState(partial),
      publish: (partial) => this.bag.publish(partial),
      olderEpoch: () => this.olderEpoch,
      bumpOlderEpoch: () => {
        this.olderEpoch += 1
        return this.olderEpoch
      },
      cancelOlderObservation: () => {
        this.olderObservation?.cancel()
        this.olderObservation = null
      },
      setOlderObservation: (handle) => {
        this.olderObservation?.cancel()
        this.olderObservation = handle
      },
      nextUiCueNonce: () => {
        this.uiCueNonce += 1
        return this.uiCueNonce
      },
      retryOlder: this.bag.retryOlder,
    })
  }
}
