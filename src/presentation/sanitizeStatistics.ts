import type {
  HarnessStatisticsRow,
  MedianDuration,
  StatisticsLoad,
  StatisticsObservation,
  SuccessRateMetric,
} from '../model'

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
 * carries them. Reported cost stays a partial sum when some executions
 * reported (`cost_coverage.available_executions` > 0). Unavailable is only
 * when nobody reported — null/unknown cost is never coerced to $0.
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
  return sanitizeCostWhenNobodyReported(next)
}

/**
 * Owner 2026-11-23: show the partial sum when some executions reported cost.
 * Force Unavailable only when `cost_coverage.available_executions` is 0.
 */
function sanitizeCostWhenNobodyReported(
  observation: StatisticsObservation,
): StatisticsObservation {
  if (observation.costCoverage.availableExecutions > 0) return observation
  if (observation.reportedCost.kind === 'unavailable') return observation
  return {
    ...observation,
    reportedCost: {
      kind: 'unavailable',
      caption: observation.reportedCost.caption,
    },
  }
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
