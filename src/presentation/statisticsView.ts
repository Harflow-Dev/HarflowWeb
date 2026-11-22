import type {
  AccountingCoverage,
  CostHeadline,
  StatisticsLoad,
  StatisticsObservation,
} from '../model'
import {
  STATISTICS_COST_UNAVAILABLE,
  STATISTICS_EMPTY_TEXT,
  STATISTICS_EMPTY_TITLE,
  STATISTICS_ERROR_TITLE,
  STATISTICS_RETRY_LABEL,
  STATISTICS_RETRY_REFRESH_LABEL,
  STATISTICS_UNSUPPORTED_TEXT,
  STATISTICS_UNSUPPORTED_TITLE,
  statisticsStaleBannerText,
  statisticsUsageAccountingLine,
} from './statisticsCopy'

export type StatisticsEmptyKind = 'empty' | 'error' | 'unsupported'

export type StatisticsScreenView =
  | { readonly kind: 'loading' }
  | {
      readonly kind: 'empty'
      readonly emptyKind: StatisticsEmptyKind
      readonly title: string
      readonly text: string | null
      readonly failed: boolean
      readonly showRetry: boolean
      readonly retryLabel: string
      readonly retryDisabled: boolean
    }
  | {
      readonly kind: 'populated'
      readonly observation: StatisticsObservation
      readonly staleBanner: string | null
      readonly showRetry: boolean
      readonly retryLabel: string
      readonly retryDisabled: boolean
      readonly usageAccountingLine: string | null
      readonly showPartialAccountingNote: boolean
    }

export function statisticsScreenView(
  load: StatisticsLoad,
  retryInFlight: boolean,
): StatisticsScreenView {
  if (load.kind === 'loading') return { kind: 'loading' }
  if (load.kind === 'empty') {
    return {
      kind: 'empty',
      emptyKind: 'empty',
      title: STATISTICS_EMPTY_TITLE,
      text: STATISTICS_EMPTY_TEXT,
      failed: false,
      showRetry: false,
      retryLabel: STATISTICS_RETRY_LABEL,
      retryDisabled: retryInFlight,
    }
  }
  if (load.kind === 'unsupported') {
    return {
      kind: 'empty',
      emptyKind: 'unsupported',
      title: STATISTICS_UNSUPPORTED_TITLE,
      text: STATISTICS_UNSUPPORTED_TEXT,
      failed: false,
      showRetry: false,
      retryLabel: STATISTICS_RETRY_LABEL,
      retryDisabled: retryInFlight,
    }
  }
  if (load.kind === 'unavailable') {
    return {
      kind: 'empty',
      emptyKind: 'error',
      title: load.message.trim() || STATISTICS_ERROR_TITLE,
      text: null,
      failed: true,
      showRetry: true,
      retryLabel: STATISTICS_RETRY_LABEL,
      retryDisabled: retryInFlight,
    }
  }
  const partial = isPartialAccounting(load.observation.accountingCoverage)
  return {
    kind: 'populated',
    observation: load.observation,
    staleBanner:
      load.kind === 'stale' ? statisticsStaleBannerText(load.reason) : null,
    showRetry: load.kind === 'stale',
    retryLabel: STATISTICS_RETRY_REFRESH_LABEL,
    retryDisabled: retryInFlight,
    usageAccountingLine: partial
      ? statisticsUsageAccountingLine(load.observation.accountingCoverage)
      : null,
    showPartialAccountingNote: partial,
  }
}

/** Headline cost never draws $0 for unavailable/partial-accounting specimens. */
export function statisticsCostValue(cost: CostHeadline): string {
  if (cost.kind === 'unavailable') return STATISTICS_COST_UNAVAILABLE
  return `$${cost.amountUsd.toFixed(2)}`
}

export function statisticsCostValueIsUnavailable(cost: CostHeadline): boolean {
  return cost.kind === 'unavailable'
}

export function isPartialAccounting(coverage: AccountingCoverage): boolean {
  return (
    coverage.availableExecutions > 0 &&
    coverage.availableExecutions < coverage.eligibleExecutions
  )
}
