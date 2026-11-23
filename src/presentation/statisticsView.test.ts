import { describe, expect, it } from 'vitest'
import {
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
import { statisticsCostValue, statisticsScreenView } from './statisticsView'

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
  it('sanitizes a partial $0 headline to Unavailable and draws the Partial line', () => {
    const load = statisticsPartialAccountingLoad('30d')
    expect(load.kind).toBe('ready')
    if (load.kind !== 'ready') throw new Error('expected ready')
    expect(isPartialAccounting(load.observation.accountingCoverage)).toBe(true)
    expect(load.observation.reportedCost).toEqual({
      kind: 'partial',
      amountUsd: 0,
      caption:
        'reported by 2 of 5 harnesses; the rest are left out, not counted as zero',
    })
    const sanitized = sanitizeStatisticsObservation(load.observation)
    expect(sanitized.reportedCost.kind).toBe('unavailable')
    expect(statisticsCostValue(sanitized.reportedCost)).toBe(
      STATISTICS_COST_UNAVAILABLE,
    )
    expect(statisticsCostValue(sanitized.reportedCost)).not.toContain('$')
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
