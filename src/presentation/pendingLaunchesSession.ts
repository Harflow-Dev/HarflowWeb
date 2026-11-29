import type {
  LoadPendingLaunchCapabilityUseCase,
  LoadPendingLaunchInventoryUseCase,
  LoadPendingLaunchStatusUseCase,
} from '../application'
import type {
  ObservationHandle,
  PendingLaunchCapabilityLoad,
  PendingLaunchId,
  PendingLaunchInventoryLoad,
  PendingLaunchStatusLoad,
} from '../model'
import { pendingStopDialogOpen } from './pendingLaunchesChrome'
import {
  initialPendingLaunchesState,
  type PendingLaunchesScreenState,
  type PendingLaunchStopOutcome,
} from './pendingLaunchesState'
import {
  applyPendingCapability,
  applyPendingInventory,
  applyPendingStatus,
} from './pendingLaunchesResume'
import {
  discardPendingStopFlight,
  initialPendingStopFlight,
  requestPendingLaunchStop,
} from './pendingLaunchesStop'
import { adoptObservation } from './adoptObservation'

export type PendingLaunchesListener = (
  state: PendingLaunchesScreenState,
) => void

/**
 * Pending-launch capability, inventory, and per-ID status.
 * Leaving the route or selecting another ID cancels the prior status watch.
 * Reopening clears Stop-confirm chrome and any shown Stop outcome.
 * A status payload for a different launch ID is never shown.
 */
export class PendingLaunchesSession {
  private state = initialPendingLaunchesState()
  private disposed = false
  private suspended = false
  private capabilityEpoch = 0
  private inventoryEpoch = 0
  private statusEpoch = 0
  private capabilityObs: ObservationHandle | null = null
  private inventoryObs: ObservationHandle | null = null
  private statusObs: ObservationHandle | null = null
  private inventoryActive = false
  /** True after inventory was opened; survives suspend so resume can re-arm. */
  private inventoryDesired = false
  private readonly stopFlight = initialPendingStopFlight()
  private readonly listeners = new Set<PendingLaunchesListener>()
  private readonly loadCapability: LoadPendingLaunchCapabilityUseCase
  private readonly loadInventory: LoadPendingLaunchInventoryUseCase
  private readonly loadStatus: LoadPendingLaunchStatusUseCase

  constructor(
    loadCapability: LoadPendingLaunchCapabilityUseCase,
    loadInventory: LoadPendingLaunchInventoryUseCase,
    loadStatus: LoadPendingLaunchStatusUseCase,
  ) {
    this.loadCapability = loadCapability
    this.loadInventory = loadInventory
    this.loadStatus = loadStatus
  }

  subscribe(listener: PendingLaunchesListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): PendingLaunchesScreenState {
    return this.state
  }

  start(): void {
    this.disposed = false
    this.suspended = false
    this.watchCapability()
  }

  /**
   * Gate leave: cancel capability / inventory / status reads. Keeps the Stop
   * flight so an in-flight Stop answer still applies.
   */
  suspend(): void {
    if (this.disposed || this.suspended) return
    this.suspended = true
    this.cancelReads()
  }

  /**
   * Suspended → reopen reads. Never started or disposed → start().
   * Already running and not suspended → no-op.
   */
  resume(): void {
    if (this.disposed) {
      this.start()
      return
    }
    if (!this.suspended) {
      if (this.capabilityObs === null) this.start()
      return
    }
    this.suspended = false
    this.watchCapability()
    if (this.state.selectedLaunchId !== null) {
      const id = this.state.selectedLaunchId
      this.statusEpoch += 1
      const gen = this.statusEpoch
      this.statusObs?.cancel()
      this.ensureInventory()
      adoptObservation(
        this.loadStatus.observe(id, (load) => this.applyStatus(id, gen, load)),
        () => !this.disposed && gen === this.statusEpoch,
        (handle) => {
          this.statusObs = handle
        },
      )
    } else if (this.inventoryDesired) {
      this.ensureInventory()
    }
  }

  dispose(): void {
    this.disposed = true
    this.suspended = false
    this.cancelReads()
    discardPendingStopFlight(this.stopFlight)
    this.inventoryActive = false
    this.inventoryDesired = false
  }

  /** Enter the inventory (route open). Resets detail chrome. */
  openInventory(): void {
    this.statusEpoch += 1
    this.statusObs?.cancel()
    this.statusObs = null
    this.publish({
      ...this.state,
      selectedLaunchId: null,
      status: { kind: 'loading' },
      stopConfirm: false,
      stopOutcome: null,
    })
    // Force a fresh inventory observe (e.g. after resume already re-armed).
    this.inventoryActive = false
    this.ensureInventory()
  }

  /** Leave the pending-launches route: cancel inventory and status. */
  close(): void {
    this.inventoryEpoch += 1
    this.statusEpoch += 1
    this.inventoryObs?.cancel()
    this.statusObs?.cancel()
    this.inventoryObs = null
    this.statusObs = null
    this.inventoryActive = false
    this.inventoryDesired = false
    this.publish({
      ...this.state,
      selectedLaunchId: null,
      inventory: { kind: 'loading' },
      status: { kind: 'loading' },
      stopConfirm: false,
      stopOutcome: null,
    })
  }

  openLaunch(id: PendingLaunchId): void {
    this.statusEpoch += 1
    const gen = this.statusEpoch
    this.statusObs?.cancel()
    this.publish({
      ...this.state,
      selectedLaunchId: id,
      status: { kind: 'loading' },
      stopConfirm: false,
      stopOutcome: null,
    })
    if (this.disposed || gen !== this.statusEpoch) return
    this.ensureInventory()
    adoptObservation(
      this.loadStatus.observe(id, (load) => this.applyStatus(id, gen, load)),
      () => !this.disposed && gen === this.statusEpoch,
      (handle) => {
        this.statusObs = handle
      },
    )
  }

  /** Opens the Stop sheet only while Stop is available; closing always works. */
  setStopConfirm(open: boolean): void {
    if (this.state.stopConfirm === open) return
    const next = { ...this.state, stopConfirm: open }
    if (open && !pendingStopDialogOpen(next)) return
    this.publish(next)
  }

  /** Seeds a prior Stop outcome (preview scenarios; the mock cannot request Stop). */
  setStopOutcome(outcome: PendingLaunchStopOutcome | null): void {
    if (this.state.selectedLaunchId === null) return
    this.publish({ ...this.state, stopOutcome: outcome, stopConfirm: false })
  }

  /**
   * Request Stop with an async performer. Groundwork only — not yet wired to
   * the UI Stop control. Outcomes still apply while reads are suspended; a
   * late answer for a launch that is no longer selected is dropped.
   */
  requestStop(
    perform: () => Promise<PendingLaunchStopOutcome>,
  ): void {
    requestPendingLaunchStop(
      {
        isDisposed: () => this.disposed,
        getState: () => this.state,
        publish: (next) => this.publish(next),
        flight: this.stopFlight,
      },
      perform,
    )
  }

  private cancelReads(): void {
    this.capabilityEpoch += 1
    this.inventoryEpoch += 1
    this.statusEpoch += 1
    this.capabilityObs?.cancel()
    this.inventoryObs?.cancel()
    this.statusObs?.cancel()
    this.capabilityObs = null
    this.inventoryObs = null
    this.statusObs = null
    // Clear so resume → ensureInventory can reopen after suspend.
    this.inventoryActive = false
  }

  private watchCapability(): void {
    this.capabilityEpoch += 1
    const gen = this.capabilityEpoch
    this.capabilityObs?.cancel()
    adoptObservation(
      this.loadCapability.observe((load) => this.applyCapability(gen, load)),
      () => !this.disposed && gen === this.capabilityEpoch,
      (handle) => {
        this.capabilityObs = handle
      },
    )
  }

  private ensureInventory(): void {
    if (this.inventoryActive) return
    this.inventoryDesired = true
    this.inventoryActive = true
    this.inventoryEpoch += 1
    const gen = this.inventoryEpoch
    this.inventoryObs?.cancel()
    this.publish({ ...this.state, inventory: { kind: 'loading' } })
    if (this.disposed || gen !== this.inventoryEpoch) return
    adoptObservation(
      this.loadInventory.observe((load) => this.applyInventory(gen, load)),
      () => !this.disposed && gen === this.inventoryEpoch,
      (handle) => {
        this.inventoryObs = handle
      },
    )
  }

  private applyCapability(
    gen: number,
    load: PendingLaunchCapabilityLoad,
  ): void {
    if (this.disposed || gen !== this.capabilityEpoch) return
    this.publish(applyPendingCapability(this.state, load))
  }

  private applyInventory(
    gen: number,
    load: PendingLaunchInventoryLoad,
  ): void {
    if (this.disposed || gen !== this.inventoryEpoch) return
    this.publish(applyPendingInventory(this.state, load))
  }

  private applyStatus(
    id: PendingLaunchId,
    gen: number,
    load: PendingLaunchStatusLoad,
  ): void {
    if (
      this.disposed ||
      gen !== this.statusEpoch ||
      this.state.selectedLaunchId !== id
    ) {
      return
    }
    this.publish(applyPendingStatus(this.state, id, load))
  }

  private publish(next: PendingLaunchesScreenState): void {
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}
