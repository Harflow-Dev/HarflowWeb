import type {
  HarnessStatisticsRow,
  MedianDuration,
  StatisticsLoad,
  StatisticsObservation,
  SuccessRateMetric,
} from '../model'
import { isPartialAccounting } from './statisticsAccounting'

const INCOMPLETE_SUCCESS: SuccessRateMetric = {
  kind: 'suppressed',
  reason: 'Incomplete population; success rate not computed.',
}

const INCOMPLETE_MEDIAN: MedianDuration = {
  kind: 'suppressed',
  reason: 'Incomplete population; median not computed.',
}

/**
 * Presentation invariant: incomplete populations never surface reported
 * success rates or median durations, even if a type-valid observation
 * carries them. Partial accountingCoverage forces reportedCost to unavailable
 * (never $0); complete accounting may still show a partial $ amount.
 */
export function sanitizeStatisticsLoad(load: StatisticsLoad): StatisticsLoad {
  if (load.kind !== 'ready' && load.kind !== 'stale') return load
  return {
    ...load,
    observation: sanitizeStatisticsObservation(load.observation),
  }
}

export function sanitizeStatisticsObservation(
  observation: StatisticsObservation,
): StatisticsObservation {
  let next = observation
  if (observation.coverage.kind === 'incomplete') {
    next = {
      ...next,
      successRate: suppressSuccess(observation.successRate),
      byHarness: observation.byHarness.map(suppressHarnessDerived),
    }
  }
  if (
    isPartialAccounting(next.accountingCoverage) &&
    next.reportedCost.kind !== 'unavailable'
  ) {
    next = {
      ...next,
      reportedCost: {
        kind: 'unavailable',
        caption: next.reportedCost.caption,
      },
    }
  }
  return next
}

function suppressSuccess(metric: SuccessRateMetric): SuccessRateMetric {
  if (metric.kind === 'suppressed') return metric
  return INCOMPLETE_SUCCESS
}

function suppressHarnessDerived(
  row: HarnessStatisticsRow,
): HarnessStatisticsRow {
  return {
    ...row,
    successRate: suppressSuccess(row.successRate),
    medianDuration:
      row.medianDuration.kind === 'suppressed'
        ? row.medianDuration
        : INCOMPLETE_MEDIAN,
  }
}
