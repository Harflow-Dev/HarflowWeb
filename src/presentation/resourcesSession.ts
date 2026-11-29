import type { LoadResourcesUseCase } from '../application'
import type { ObservationHandle, ResourcesLoad } from '../model'
import {
  initialResourcesState,
  type ResourcesScreenState,
} from './resourcesState'
import { adoptObservation } from './adoptObservation'

export type ResourcesListener = (state: ResourcesScreenState) => void

export class ResourcesSession {
  private state = initialResourcesState()
  private observationEpoch = 0
  private disposed = false
  private observation: ObservationHandle | null = null
  private readonly listeners = new Set<ResourcesListener>()
  private readonly loadResources: LoadResourcesUseCase

  constructor(loadResources: LoadResourcesUseCase) {
    this.loadResources = loadResources
  }

  subscribe(listener: ResourcesListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): ResourcesScreenState {
    return this.state
  }

  start(): void {
    this.disposed = false
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.publish({ load: { kind: 'loading' }, retryInFlight: false })
    if (this.disposed || gen !== this.observationEpoch) return
    adoptObservation(
      this.loadResources.observe((load) =>
      this.applyLoad(load, gen),
    ),
      () => !this.disposed && gen === this.observationEpoch,
      (handle) => {
        this.observation = handle
      },
    )
  }

  /**
   * Explicit Retry: re-observes through LoadResourcesUseCase.
   * Disabled while in flight; stale keeps last-good data on failure.
   */
  retry(): void {
    if (this.disposed || this.state.retryInFlight) return
    const current = this.state.load
    if (current.kind !== 'unavailable' && current.kind !== 'stale') return
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.observation = null
    this.publish({ load: current, retryInFlight: true })
    if (this.disposed || gen !== this.observationEpoch) return
    adoptObservation(
      this.loadResources.observe((load) =>
      this.applyRetry(load, gen, current),
    ),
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

  private applyLoad(load: ResourcesLoad, gen: number): void {
    if (this.disposed || gen !== this.observationEpoch) return
    this.publish({ load, retryInFlight: false })
  }

  private applyRetry(
    load: ResourcesLoad,
    gen: number,
    previous: ResourcesLoad,
  ): void {
    if (this.disposed || gen !== this.observationEpoch) return
    if (load.kind === 'loading') return
    if (
      previous.kind === 'stale' &&
      (load.kind === 'unavailable' || load.kind === 'stale')
    ) {
      const reason =
        load.kind === 'stale'
          ? load.reason
          : load.message.trim() || previous.reason
      this.publish({
        load: {
          kind: 'stale',
          observation: previous.observation,
          reason,
        },
        retryInFlight: false,
      })
      return
    }
    this.publish({ load, retryInFlight: false })
  }

  private publish(next: ResourcesScreenState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}
