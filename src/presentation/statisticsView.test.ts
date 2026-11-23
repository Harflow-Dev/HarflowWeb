import { describe, expect, it } from 'vitest'
import {
  PARTIAL_COST_HARNESS_NOTE,
  STATISTICS_STALE_REASON,
  statisticsEmptyLoad,
  statisticsErrorLoad,
  statisticsPartialAccountingLoad,
  statisticsStaleLoad,
  statisticsUnsupportedLoad,
} from '../adapters/mock/statisticsCapacityFixtures'
import { statisticsLoadFor } from '../adapters/mock/statisticsFixtures'
import { sanitizeStatisticsObservation } from './sanitizeStatistics'
import {
  STATISTICS_COST_UNAVAILABLE,
  STATISTICS_EMPTY_TITLE,
  STATISTICS_ERROR_TITLE,
  STATISTICS_RETRY_REFRESH_LABEL,
  STATISTICS_STALE_BANNER_LEAD,
  STATISTICS_UNSUPPORTED_TITLE,
  statisticsStaleBannerText,
} from './statisticsCopy'
import { isPartialAccounting } from './statisticsAccounting'
import {
  statisticsCostCaption,
  statisticsCostValue,
  statisticsScreenView,
} from './statisticsView'

const PARTIAL_COST_DRAWN_CAPTION = `from 148 of 284 executions; ${PARTIAL_COST_HARNESS_NOTE}`

describe('statisticsScreenView', () => {
  it('maps empty, unsupported, and error (unavailable) states', () => {
    expect(statisticsScreenView(statisticsEmptyLoad('30d'), false)).toMatchObject({
      kind: 'empty',
      emptyKind: 'empty',
      title: STATISTICS_EMPTY_TITLE,
      showRetry: false,
    })
    expect(
      statisticsScreenView(statisticsUnsupportedLoad('30d'), false),
    ).toMatchObject({
      kind: 'empty',
      emptyKind: 'unsupported',
      title: STATISTICS_UNSUPPORTED_TITLE,
      showRetry: false,
    })
    const error = statisticsScreenView(statisticsErrorLoad('30d'), false)
    expect(error).toMatchObject({
      kind: 'empty',
      emptyKind: 'error',
      title: STATISTICS_ERROR_TITLE,
      text: null,
      failed: true,
      showRetry: true,
    })
  })

  it('keeps a distinct engine message under the fixed error title', () => {
    const view = statisticsScreenView(
      { kind: 'unavailable', message: 'History ownership could not be verified.' },
      false,
    )
    expect(view).toMatchObject({
      kind: 'empty',
      title: STATISTICS_ERROR_TITLE,
      text: 'History ownership could not be verified.',
    })
  })

  it('maps stale with fixture reason and Retry refresh, disabled while in flight', () => {
    const idle = statisticsScreenView(statisticsStaleLoad('30d'), false)
    expect(idle).toMatchObject({
      kind: 'populated',
      showRetry: true,
      retryLabel: STATISTICS_RETRY_REFRESH_LABEL,
      retryDisabled: false,
    })
    if (idle.kind !== 'populated') throw new Error('expected populated')
    expect(idle.staleBanner).toBe(
      `${STATISTICS_STALE_BANNER_LEAD}: ${STATISTICS_STALE_REASON}`,
    )
    expect(statisticsStaleBannerText('')).toBe(
      `${STATISTICS_STALE_BANNER_LEAD}.`,
    )
    expect(
      statisticsScreenView(statisticsStaleLoad('30d'), true),
    ).toMatchObject({ kind: 'populated', retryDisabled: true })
  })

  it('maps ready overview without a usage-accounting partial note', () => {
    const view = statisticsScreenView(statisticsLoadFor('30d'), false)
    expect(view).toMatchObject({
      kind: 'populated',
      staleBanner: null,
      showRetry: false,
      usageAccountingLine: null,
    })
  })
})

describe('statistics partial accounting', () => {
  it('keeps the partial cost sum and count; Unavailable only where nobody reported', () => {
    const load = statisticsPartialAccountingLoad('30d')
    expect(load.kind).toBe('ready')
    if (load.kind !== 'ready') throw new Error('expected ready')
    expect(isPartialAccounting(load.observation.accountingCoverage)).toBe(true)
    expect(load.observation.costCoverage).toEqual({
      availableExecutions: 148,
      eligibleExecutions: 284,
    })
    expect(load.observation.reportedCost).toEqual({
      kind: 'partial',
      amountUsd: 157.2,
      caption: PARTIAL_COST_HARNESS_NOTE,
    })
    const sanitized = sanitizeStatisticsObservation(load.observation)
    expect(sanitized.reportedCost).toEqual(load.observation.reportedCost)
    expect(statisticsCostValue(sanitized.reportedCost)).toBe('$157.20')
    expect(
      statisticsCostCaption(sanitized.reportedCost, sanitized.costCoverage),
    ).toBe(PARTIAL_COST_DRAWN_CAPTION)
    expect(statisticsCostValue(sanitized.reportedCost)).not.toBe(
      STATISTICS_COST_UNAVAILABLE,
    )

    const claude = sanitized.byHarness.find((r) => r.label === 'Claude Code')
    const opencode = sanitized.byHarness.find((r) => r.label === 'Opencode')
    const silent = sanitized.byHarness.filter(
      (r) =>
        r.label === 'Codex' ||
        r.label === 'Mistral Vibe' ||
        r.label === 'Antigravity',
    )
    expect(claude?.cost).toEqual({
      kind: 'partial',
      amountUsd: 104.9,
      availableExecutions: 118,
      eligibleExecutions: 130,
    })
    expect(opencode?.cost).toEqual({
      kind: 'partial',
      amountUsd: 52.3,
      availableExecutions: 30,
      eligibleExecutions: 38,
    })
    for (const row of silent) {
      expect(row.cost).toEqual({ kind: 'unavailable' })
    }

    const view = statisticsScreenView(
      { kind: 'ready', observation: sanitized },
      false,
    )
    expect(view).toMatchObject({ kind: 'populated' })
    if (view.kind !== 'populated') throw new Error('expected populated')
    expect(view.usageAccountingLine).toBe(
      'Retained history only. Usage accounting: Partial · 212 of 284 independent executions · 340 execution records.',
    )
  })

  it('forces Unavailable when cost_coverage available_executions is 0, never $0', () => {
    const load = statisticsPartialAccountingLoad('30d')
    if (load.kind !== 'ready') throw new Error('expected ready')
    const nobodyReported = sanitizeStatisticsObservation({
      ...load.observation,
      costCoverage: { availableExecutions: 0, eligibleExecutions: 284 },
      reportedCost: {
        kind: 'partial',
        amountUsd: 0,
        caption: 'poison: unknown must not draw as $0',
      },
    })
    expect(nobodyReported.reportedCost.kind).toBe('unavailable')
    expect(statisticsCostValue(nobodyReported.reportedCost)).toBe(
      STATISTICS_COST_UNAVAILABLE,
    )
    expect(statisticsCostValue(nobodyReported.reportedCost)).not.toContain('$')
    for (const row of nobodyReported.byHarness) {
      expect(row.cost).toEqual({ kind: 'unavailable' })
    }
  })

  it('forces a harness partial with availableExecutions 0 to Unavailable', () => {
    const load = statisticsPartialAccountingLoad('30d')
    if (load.kind !== 'ready') throw new Error('expected ready')
    const poisoned = sanitizeStatisticsObservation({
      ...load.observation,
      byHarness: load.observation.byHarness.map((row) =>
        row.label === 'Claude Code'
          ? {
              ...row,
              cost: {
                kind: 'partial' as const,
                amountUsd: 0,
                availableExecutions: 0,
                eligibleExecutions: 130,
              },
            }
          : row,
      ),
    })
    const claude = poisoned.byHarness.find((r) => r.label === 'Claude Code')
    expect(claude?.cost).toEqual({ kind: 'unavailable' })
    expect(poisoned.reportedCost.kind).toBe('partial')
    expect(statisticsCostValue(poisoned.reportedCost)).toBe('$157.20')
  })

  it('coerces a reported headline to partial when costCoverage is incomplete', () => {
    const load = statisticsLoadFor('30d')
    if (load.kind !== 'ready') throw new Error('expected ready')
    const coerced = sanitizeStatisticsObservation({
      ...load.observation,
      reportedCost: {
        kind: 'reported',
        amountUsd: 182.4,
        caption: "as reported by harness; 3 harnesses don't report cost",
      },
    })
    expect(coerced.reportedCost).toEqual({
      kind: 'partial',
      amountUsd: 182.4,
      caption: "as reported by harness; 3 harnesses don't report cost",
    })
    expect(
      statisticsCostCaption(coerced.reportedCost, coerced.costCoverage),
    ).toBe("as reported by harness; 3 harnesses don't report cost")
  })

  it('does not treat available 0 as Partial', () => {
    expect(
      isPartialAccounting({
        availableExecutions: 0,
        eligibleExecutions: 10,
        executionRecords: 10,
      }),
    ).toBe(false)
  })
})
