import type { LoadStatisticsUseCase } from '../application'
import type {
  ObservationHandle,
  StatisticsLoad,
  StatisticsRangeId,
} from '../model'
import { statisticsStaleRetryReason } from './statisticsCopy'
import { sanitizeStatisticsLoad } from './sanitizeStatistics'
import {
  initialStatisticsState,
  type StatisticsScreenState,
} from './statisticsState'
import { adoptObservation } from './adoptObservation'

export type StatisticsListener = (state: StatisticsScreenState) => void

/**
 * Owns statistics range selection and observation lifetime.
 * Range changes cancel the prior observation; late old-range callbacks are ignored.
 * Selection survives navigation because AppSession keeps this child alive.
 */
export class StatisticsSession {
  private state = initialStatisticsState()
  private observationEpoch = 0
  private disposed = false
  private observation: ObservationHandle | null = null
  private readonly listeners = new Set<StatisticsListener>()
  private readonly loadStatistics: LoadStatisticsUseCase

  constructor(loadStatistics: LoadStatisticsUseCase) {
    this.loadStatistics = loadStatistics
  }

  subscribe(listener: StatisticsListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): StatisticsScreenState {
    return this.state
  }

  start(): void {
    this.disposed = false
    this.beginObservation(this.state.selectedRange)
  }

  dispose(): void {
    this.disposed = true
    this.observationEpoch += 1
    this.observation?.cancel()
    this.observation = null
  }

  selectRange(range: StatisticsRangeId): void {
    if (this.disposed || range === this.state.selectedRange) return
    this.beginObservation(range)
  }

  /**
   * Explicit Retry / Retry refresh: re-observes the selected range.
   * Disabled while in flight; stale keeps last-good data on failure.
   */
  retry(): void {
    if (this.disposed || this.state.retryInFlight) return
    const current = this.state.load
    if (current.kind !== 'unavailable' && current.kind !== 'stale') return
    const range = this.state.selectedRange
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.observation = null
    this.publish({
      selectedRange: range,
      load: current,
      retryInFlight: true,
    })
    if (this.disposed || gen !== this.observationEpoch) return
    adoptObservation(
      this.loadStatistics.observe(range, (load) =>
      this.applyRetry(load, gen, range, current),
    ),
      () => !this.disposed && gen === this.observationEpoch,
      (handle) => {
        this.observation = handle
      },
    )
  }

  private beginObservation(range: StatisticsRangeId): void {
    this.observationEpoch += 1
    const gen = this.observationEpoch
    this.observation?.cancel()
    this.observation = null
    // Drop prior numbers immediately so a new range label never keeps stale totals.
    this.publish({
      selectedRange: range,
      load: { kind: 'loading' },
      retryInFlight: false,
    })
    if (this.disposed || gen !== this.observationEpoch) return
    adoptObservation(
      this.loadStatistics.observe(range, (load) =>
      this.applyLoad(load, gen, range),
    ),
      () => !this.disposed && gen === this.observationEpoch,
      (handle) => {
        this.observation = handle
      },
    )
  }

  private applyLoad(
    load: StatisticsLoad,
    gen: number,
    expectedRange: StatisticsRangeId,
  ): void {
    if (this.disposed || gen !== this.observationEpoch) return
    if (expectedRange !== this.state.selectedRange) return
    if (
      (load.kind === 'ready' || load.kind === 'stale') &&
      load.observation.range !== expectedRange
    ) {
      return
    }
    this.publish({
      selectedRange: this.state.selectedRange,
      load: sanitizeStatisticsLoad(load),
      retryInFlight: false,
    })
  }

  private applyRetry(
    load: StatisticsLoad,
    gen: number,
    expectedRange: StatisticsRangeId,
    previous: StatisticsLoad,
  ): void {
    if (this.disposed || gen !== this.observationEpoch) return
    if (load.kind === 'loading') return
    if (expectedRange !== this.state.selectedRange) return
    if (
      (load.kind === 'ready' || load.kind === 'stale') &&
      load.observation.range !== expectedRange
    ) {
      return
    }
    if (
      previous.kind === 'stale' &&
      (load.kind === 'unavailable' || load.kind === 'stale')
    ) {
      const reason =
        load.kind === 'stale'
          ? load.reason
          : statisticsStaleRetryReason(load.message)
      this.publish({
        selectedRange: this.state.selectedRange,
        load: {
          kind: 'stale',
          observation: previous.observation,
          reason,
        },
        retryInFlight: false,
      })
      return
    }
    this.publish({
      selectedRange: this.state.selectedRange,
      load: sanitizeStatisticsLoad(load),
      retryInFlight: false,
    })
  }

  private publish(next: StatisticsScreenState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) listener(this.state)
  }
}
