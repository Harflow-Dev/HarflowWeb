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
 * Incomplete populations suppress derived success rates and median durations.
 * Cost coverage and amounts are validated independently; observed zero remains
 * distinct from unavailable. Valid coverage selects partial versus reported in
 * both directions. Only explicit, consistent original subtotal evidence may
 * recover an unavailable headline, and rejected evidence stays unrecoverable.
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

function validCount(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0
}

function validAmount(value: number): boolean {
  return Number.isFinite(value) && value >= 0
}

function sanitizeCost(observation: StatisticsObservation): StatisticsObservation {
  const original = observation.costCoverage
  const eligible = validCount(original.eligibleExecutions)
    ? original.eligibleExecutions : 0
  const available = Math.min(
    validCount(original.availableExecutions) ? original.availableExecutions : 0,
    eligible,
  )
  const costCoverage = { availableExecutions: available, eligibleExecutions: eligible }
  let cost = observation.reportedCost
  if (cost.kind === 'unavailable' && !cost.recoveryBlocked && available > 0) {
    const recovered = recoverSubtotal(observation)
    if (recovered !== null) {
      cost = {
        kind: 'reported',
        amountUsd: recovered,
        caption: 'Reported execution cost.',
      }
    }
  }
  let reportedCost: CostHeadline
  if (available === 0 || cost.kind === 'unavailable' || !validAmount(cost.amountUsd)) {
    const truthfulUnavailable = cost.kind === 'unavailable' && available === 0 &&
      validCount(original.availableExecutions) &&
      validCount(original.eligibleExecutions) &&
      original.availableExecutions <= original.eligibleExecutions
    reportedCost = truthfulUnavailable && cost.kind === 'unavailable'
      ? { ...cost, recoveryBlocked: true }
      : { kind: 'unavailable', caption: 'Cost unavailable.', recoveryBlocked: true }
  } else if (cost.kind === 'partial' && available === eligible) {
    reportedCost = {
      kind: 'reported',
      amountUsd: cost.amountUsd,
      caption: 'Reported execution cost.',
    }
  } else {
    reportedCost = { ...cost, kind: available < eligible ? 'partial' : 'reported' }
  }
  const byHarness = observation.byHarness.map((row) => ({
    ...row,
    cost: sanitizeHarnessCost(row.cost, available === 0),
  }))
  return { ...observation, costCoverage, reportedCost, byHarness }
}

/** Recover only an explicitly unavailable headline with complete subtotal evidence. */
function recoverSubtotal(observation: StatisticsObservation): number | null {
  const coverage = observation.costCoverage
  if (!validCount(coverage.availableExecutions) || !validCount(coverage.eligibleExecutions) ||
      coverage.availableExecutions <= 0 || coverage.availableExecutions > coverage.eligibleExecutions) return null
  const seen = new Set<string>()
  let count = 0
  let amount = 0
  for (const row of observation.byHarness) {
    if (seen.has(row.harnessId)) return null
    seen.add(row.harnessId)
    const cost = row.cost
    if (cost.kind === 'unavailable') continue
    if (cost.kind !== 'partial' || !validAmount(cost.amountUsd) ||
        !validCount(cost.availableExecutions) || cost.availableExecutions < 0 ||
        !validCount(cost.eligibleExecutions) || cost.availableExecutions > cost.eligibleExecutions) return null
    if (cost.availableExecutions === 0 && cost.amountUsd !== 0) return null
    count += cost.availableExecutions
    amount += cost.amountUsd
    if (!Number.isSafeInteger(count) || !Number.isFinite(amount)) return null
  }
  return count === coverage.availableExecutions ? amount : null
}

function sanitizeHarnessCost(cost: ReportedCost, snapshotNobodyReported: boolean): ReportedCost {
  if (snapshotNobodyReported || cost.kind === 'unavailable' || !validAmount(cost.amountUsd)) {
    return { kind: 'unavailable' }
  }
  if (cost.kind === 'reported') return cost
  const eligible = validCount(cost.eligibleExecutions) ? cost.eligibleExecutions : 0
  const available = Math.min(
    validCount(cost.availableExecutions) ? cost.availableExecutions : 0,
    eligible,
  )
  if (available === 0) return { kind: 'unavailable' }
  if (available === eligible) return { kind: 'reported', amountUsd: cost.amountUsd }
  return { ...cost, availableExecutions: available, eligibleExecutions: eligible }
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
