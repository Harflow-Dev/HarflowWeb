/**
 * Statistics capacity-state fixtures (Design be78fa4 statistics/*).
 * Mock-only — not a public ctl statistics catalog.
 */

import type { StatisticsLoad, StatisticsRangeId } from '../../model'
import { statisticsObservationFor } from './statisticsFixtures'

export function statisticsEmptyLoad(
  _range: StatisticsRangeId,
): StatisticsLoad {
  return { kind: 'empty' }
}

export function statisticsErrorLoad(
  _range: StatisticsRangeId,
): StatisticsLoad {
  return {
    kind: 'unavailable',
    message: 'History is incomplete or unavailable. No totals are shown.',
  }
}

export function statisticsUnsupportedLoad(
  _range: StatisticsRangeId,
): StatisticsLoad {
  return { kind: 'unsupported' }
}

const STALE_REASON = 'the history read exceeded its time budget.'

export function statisticsStaleLoad(range: StatisticsRangeId): StatisticsLoad {
  return {
    kind: 'stale',
    observation: statisticsObservationFor(range),
    reason: STALE_REASON,
  }
}

/** Partial accounting: cost Unavailable (never $0); Partial · 212 of 284 · 340. */
export function statisticsPartialAccountingLoad(
  range: StatisticsRangeId,
): StatisticsLoad {
  const base = statisticsObservationFor(range)
  return {
    kind: 'ready',
    observation: {
      ...base,
      reportedCost: {
        kind: 'unavailable',
        caption:
          'reported by 2 of 5 harnesses; the rest are left out, not counted as zero',
      },
      accountingCoverage: {
        availableExecutions: 212,
        eligibleExecutions: 284,
        executionRecords: 340,
      },
    },
  }
}

export const STATISTICS_STALE_REASON = STALE_REASON
