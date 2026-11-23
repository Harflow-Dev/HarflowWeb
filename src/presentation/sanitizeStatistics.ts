import type {
  CostHeadline,
  HarnessStatisticsRow,
  MedianDuration,
  ReportedCost,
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
 * A complete-looking (`reported`) headline with available < eligible is
 * coerced to `partial`. Per-harness partial rows with available 0 become
 * unavailable; when the snapshot available is 0 every row is unavailable.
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
  return sanitizeCost(next)
}

function sanitizeCost(
  observation: StatisticsObservation,
): StatisticsObservation {
  const available = observation.costCoverage.availableExecutions
  const eligible = observation.costCoverage.eligibleExecutions
  const reportedCost = sanitizeHeadline(
    observation.reportedCost,
    available,
    eligible,
  )
  const byHarness = observation.byHarness.map((row) => ({
    ...row,
    cost: sanitizeHarnessCost(row.cost, available === 0),
  }))
  if (
    reportedCost === observation.reportedCost &&
    byHarness.every((row, i) => row.cost === observation.byHarness[i]?.cost)
  ) {
    return observation
  }
  return { ...observation, reportedCost, byHarness }
}

function sanitizeHeadline(
  cost: CostHeadline,
  available: number,
  eligible: number,
): CostHeadline {
  if (available === 0) {
    if (cost.kind === 'unavailable') return cost
    return { kind: 'unavailable', caption: cost.caption }
  }
  if (cost.kind === 'reported' && available < eligible) {
    return {
      kind: 'partial',
      amountUsd: cost.amountUsd,
      caption: cost.caption,
    }
  }
  return cost
}

function sanitizeHarnessCost(
  cost: ReportedCost,
  snapshotNobodyReported: boolean,
): ReportedCost {
  if (snapshotNobodyReported) return { kind: 'unavailable' }
  if (cost.kind === 'partial' && cost.availableExecutions === 0) {
    return { kind: 'unavailable' }
  }
  return cost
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
