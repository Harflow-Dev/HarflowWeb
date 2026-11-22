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
import {
  STATISTICS_COST_UNAVAILABLE,
  STATISTICS_EMPTY_TITLE,
  STATISTICS_ERROR_TITLE,
  STATISTICS_RETRY_REFRESH_LABEL,
  STATISTICS_STALE_BANNER_PREFIX,
  STATISTICS_UNSUPPORTED_TITLE,
} from './statisticsCopy'
import {
  isPartialAccounting,
  statisticsCostValue,
  statisticsScreenView,
} from './statisticsView'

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
    expect(statisticsScreenView(statisticsErrorLoad('30d'), false)).toMatchObject({
      kind: 'empty',
      emptyKind: 'error',
      title: STATISTICS_ERROR_TITLE,
      failed: true,
      showRetry: true,
      retryDisabled: false,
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
      STATISTICS_STALE_BANNER_PREFIX + STATISTICS_STALE_REASON,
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
      showPartialAccountingNote: false,
    })
  })
})

describe('statistics partial accounting', () => {
  it('never shows $0 for unavailable reported cost and draws the Partial line', () => {
    const load = statisticsPartialAccountingLoad('30d')
    expect(load.kind).toBe('ready')
    if (load.kind !== 'ready') throw new Error('expected ready')
    expect(isPartialAccounting(load.observation.accountingCoverage)).toBe(true)
    expect(statisticsCostValue(load.observation.reportedCost)).toBe(
      STATISTICS_COST_UNAVAILABLE,
    )
    expect(statisticsCostValue(load.observation.reportedCost)).not.toContain('$')
    const view = statisticsScreenView(load, false)
    expect(view).toMatchObject({
      kind: 'populated',
      showPartialAccountingNote: true,
    })
    if (view.kind !== 'populated') throw new Error('expected populated')
    expect(view.usageAccountingLine).toBe(
      'Retained history only. Usage accounting: Partial · 212 of 284 independent executions · 340 execution records.',
    )
  })
})
