import type { StatisticsLoad, StatisticsRangeId } from '../model'

export type StatisticsScreenState = {
  readonly selectedRange: StatisticsRangeId
  readonly load: StatisticsLoad
  /** True while an explicit Retry / Retry refresh observation is in flight. */
  readonly retryInFlight: boolean
}

export function initialStatisticsState(): StatisticsScreenState {
  return {
    selectedRange: '30d',
    load: { kind: 'loading' },
    retryInFlight: false,
  }
}
