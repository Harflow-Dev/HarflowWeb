import { describe, expect, it } from 'vitest'
import type { HarnessStatisticsRow, StatisticsObservation } from '../../model'
import { statisticsPartialAccountingLoad } from './statisticsCapacityFixtures'
import {
  completeFixtureConsistency,
  statisticsObservationFor,
  successPercentFromPopulation,
} from './statisticsFixtures'

describe('statistics fixture consistency', () => {
  it('keeps complete ranges aligned across chart, headline, and harness rows', () => {
    for (const range of ['7d', '30d'] as const) {
      const observation = statisticsObservationFor(range)
      expect(observation.coverage.kind).toBe('complete')
      const consistency = completeFixtureConsistency(observation)

      expect(consistency.harnessTasks).toBe(consistency.chartTasks)
      expect(consistency.chartTasks).toBe(observation.tasksRun)
      expect(consistency.harnessFailed).toBe(consistency.chartFailed)

      expect(observation.successRate.kind).toBe('reported')
      if (observation.successRate.kind !== 'reported') {
        throw new Error('expected reported success')
      }
      expect(observation.successRate.failedCount).toBe(consistency.chartFailed)
      expect(observation.successRate.failedCount).toBe(
        consistency.harnessFailed,
      )
      expect(observation.successRate.percent).toBe(
        successPercentFromPopulation(
          observation.tasksRun,
          consistency.chartFailed,
        ),
      )

      for (const harness of observation.byHarness) {
        if (harness.tasks === 0) {
          expect(harness.successRate.kind).toBe('suppressed')
          expect(harness.medianDuration.kind).toBe('suppressed')
          continue
        }
        expect(harness.successRate.kind).toBe('reported')
        if (harness.successRate.kind !== 'reported') {
          throw new Error('expected reported harness success')
        }
        expect(harness.successRate.percent).toBe(
          successPercentFromPopulation(
            harness.tasks,
            harness.successRate.failedCount,
          ),
        )
      }
    }
  })

  it('keeps observed zero cost distinct from unavailable in the 7d fixture', () => {
    const observation = statisticsObservationFor('7d')
    const opencode = observation.byHarness.find((r) => r.label === 'Opencode')
    const codex = observation.byHarness.find((r) => r.label === 'Codex')
    const antigravity = observation.byHarness.find(
      (r) => r.label === 'Antigravity',
    )
    expect(opencode?.cost).toEqual({ kind: 'reported', amountUsd: 0 })
    expect(codex?.cost).toEqual({ kind: 'unavailable' })
    expect(antigravity?.tasks).toBe(0)
  })

  it('keeps headline cost sums and costCoverage aligned with harness rows', () => {
    const partial = statisticsPartialAccountingLoad('30d')
    expect(partial.kind).toBe('ready')
    if (partial.kind !== 'ready') throw new Error('expected ready')
    expectCostAlignment(partial.observation, 157.2, 148)

    const thirty = statisticsObservationFor('30d')
    expectCostAlignment(thirty, 182.4, 168)

    const seven = statisticsObservationFor('7d')
    expectCostAlignment(seven, 42.1, 48)
  })
})

function expectCostAlignment(
  observation: StatisticsObservation,
  headlineUsd: number,
  availableExecutions: number,
): void {
  const withAmount = observation.byHarness.filter(
    (row) => row.cost.kind === 'reported' || row.cost.kind === 'partial',
  )
  const amountSum = withAmount.reduce(
    (sum, row) => sum + costAmount(row),
    0,
  )
  expect(amountSum).toBeCloseTo(headlineUsd, 5)
  expect(observation.reportedCost.kind).not.toBe('unavailable')
  if (observation.reportedCost.kind === 'unavailable') {
    throw new Error('expected reported or partial headline')
  }
  expect(observation.reportedCost.amountUsd).toBeCloseTo(headlineUsd, 5)

  const availableSum = withAmount.reduce(
    (sum, row) => sum + costAvailable(row),
    0,
  )
  expect(availableSum).toBe(availableExecutions)
  expect(observation.costCoverage.availableExecutions).toBe(availableExecutions)
}

function costAmount(row: HarnessStatisticsRow): number {
  if (row.cost.kind === 'unavailable') return 0
  return row.cost.amountUsd
}

/** Partial rows carry counts; reported overview rows use task count as proxy. */
function costAvailable(row: HarnessStatisticsRow): number {
  if (row.cost.kind === 'partial') return row.cost.availableExecutions
  if (row.cost.kind === 'reported') return row.tasks
  return 0
}
