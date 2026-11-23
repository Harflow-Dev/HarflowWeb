/**
 * Statistics capacity-state fixtures (Design be78fa4 statistics/*;
 * partial-accounting cost amended Design be5c743 / owner 2026-11-23).
 * Mock-only — not a public ctl statistics catalog.
 */

import type {
  HarnessStatisticsRow,
  StatisticsLoad,
  StatisticsRangeId,
} from '../../model'
import { statisticsObservationFor } from './statisticsFixtures'

export function statisticsEmptyLoad(
  _range: StatisticsRangeId,
): StatisticsLoad {
  return { kind: 'empty' }
}

/** Empty engine message — presentation draws the fixed error title. */
export function statisticsErrorLoad(
  _range: StatisticsRangeId,
): StatisticsLoad {
  return { kind: 'unavailable', message: '' }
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

/** Harness note only — presentation prefixes from costCoverage counts. */
export const PARTIAL_COST_HARNESS_NOTE =
  "Codex, Vibe and Antigravity don't report cost"

/**
 * Partial accountingCoverage with a partial reported-cost sum (owner
 * 2026-11-23). Drawing: $157.20 from 148 of 284; harness partials $104.90 /
 * $52.30; Unavailable only where nobody reported.
 */
export function statisticsPartialAccountingLoad(
  range: StatisticsRangeId,
): StatisticsLoad {
  const base = statisticsObservationFor(range)
  return {
    kind: 'ready',
    observation: {
      ...base,
      reportedCost: {
        kind: 'partial',
        amountUsd: 157.2,
        caption: PARTIAL_COST_HARNESS_NOTE,
      },
      accountingCoverage: {
        availableExecutions: 212,
        eligibleExecutions: 284,
        executionRecords: 340,
      },
      costCoverage: {
        availableExecutions: 148,
        eligibleExecutions: 284,
      },
      byHarness: partialHarnessCosts(base.byHarness),
    },
  }
}

function partialHarnessCosts(
  rows: readonly HarnessStatisticsRow[],
): readonly HarnessStatisticsRow[] {
  return rows.map((row) => {
    if (row.label === 'Claude Code') {
      return {
        ...row,
        cost: {
          kind: 'partial',
          amountUsd: 104.9,
          availableExecutions: 118,
          eligibleExecutions: 130,
        },
      }
    }
    if (row.label === 'Opencode') {
      return {
        ...row,
        cost: {
          kind: 'partial',
          amountUsd: 52.3,
          availableExecutions: 30,
          eligibleExecutions: 38,
        },
      }
    }
    return { ...row, cost: { kind: 'unavailable' } }
  })
}

export const STATISTICS_STALE_REASON = STALE_REASON
