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
    }

export function statisticsScreenView(
  load: StatisticsLoad,
  retryInFlight: boolean,
): StatisticsScreenView {
  if (load.kind === 'loading') return { kind: 'loading' }
  if (load.kind === 'empty') return emptyHistoryView(retryInFlight)
  if (load.kind === 'unsupported') return unsupportedView(retryInFlight)
  if (load.kind === 'unavailable') {
    return errorView(load.message, retryInFlight)
  }
  return populatedView(load, retryInFlight)
}

function emptyHistoryView(retryInFlight: boolean): StatisticsScreenView {
  return emptyView(
    'empty',
    STATISTICS_EMPTY_TITLE,
    STATISTICS_EMPTY_TEXT,
    false,
    false,
    retryInFlight,
  )
}

function unsupportedView(retryInFlight: boolean): StatisticsScreenView {
  return emptyView(
    'unsupported',
    STATISTICS_UNSUPPORTED_TITLE,
    STATISTICS_UNSUPPORTED_TEXT,
    false,
    false,
    retryInFlight,
  )
}

function errorView(
  message: string,
  retryInFlight: boolean,
): StatisticsScreenView {
  const trimmed = message.trim()
  const text =
    trimmed.length > 0 && trimmed !== STATISTICS_ERROR_TITLE ? trimmed : null
  return emptyView(
    'error',
    STATISTICS_ERROR_TITLE,
    text,
    true,
    true,
    retryInFlight,
  )
}

function populatedView(
  load: Extract<StatisticsLoad, { kind: 'ready' | 'stale' }>,
  retryInFlight: boolean,
): StatisticsScreenView {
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
  }
}

function emptyView(
  emptyKind: StatisticsEmptyKind,
  title: string,
  text: string | null,
  failed: boolean,
  showRetry: boolean,
  retryInFlight: boolean,
): StatisticsScreenView {
  return {
    kind: 'empty',
    emptyKind,
    title,
    text,
    failed,
    showRetry,
    retryLabel: STATISTICS_RETRY_LABEL,
    retryDisabled: retryInFlight,
  }
}

/** Headline cost never draws $0 for unavailable/partial-accounting specimens. */
export function statisticsCostValue(cost: CostHeadline): string {
  if (cost.kind === 'unavailable') return STATISTICS_COST_UNAVAILABLE
  return `$${cost.amountUsd.toFixed(2)}`
}

/**
 * True only when some, but not all, eligible executions reported accounting.
 * `available 0 / eligible > 0` is not Partial — no usage-accounting line is drawn.
 */
export function isPartialAccounting(coverage: AccountingCoverage): boolean {
  return (
    coverage.availableExecutions > 0 &&
    coverage.availableExecutions < coverage.eligibleExecutions
  )
}
