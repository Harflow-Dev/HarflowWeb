/**
 * Statistics capacity-state copy (Design be78fa4 statistics/*).
 * Presentation only — model load kinds stay field-shaped.
 */

export const STATISTICS_EMPTY_TITLE =
  'No finished work in this retained history.'
export const STATISTICS_EMPTY_TEXT =
  'Choose another range to look for retained finished work.'

export const STATISTICS_ERROR_TITLE =
  'History is incomplete or unavailable. No totals are shown.'

export const STATISTICS_UNSUPPORTED_TITLE =
  'Statistics are unavailable in this runtime'
export const STATISTICS_UNSUPPORTED_TEXT =
  'The installed runtime does not provide the statistics history. Update the Harflow runtime.'

export const STATISTICS_STALE_BANNER_PREFIX =
  'Showing the last complete snapshot. Refresh failed: '
export const STATISTICS_RETRY_LABEL = 'Retry'
export const STATISTICS_RETRY_REFRESH_LABEL = 'Retry refresh'

export const STATISTICS_COST_UNAVAILABLE = 'Unavailable'
export const STATISTICS_RETAINED_HISTORY_ONLY = 'Retained history only.'
export const STATISTICS_USAGE_ACCOUNTING_LABEL = 'Usage accounting'

export function statisticsStaleBannerText(reason: string): string {
  return STATISTICS_STALE_BANNER_PREFIX + reason
}

/** Mac/design: Complete | Partial | Unavailable from available vs eligible. */
export function statisticsAccountingState(
  available: number,
  eligible: number,
): 'Complete' | 'Partial' | 'Unavailable' {
  if (available <= 0) return 'Unavailable'
  if (available >= eligible) return 'Complete'
  return 'Partial'
}

export function statisticsUsageAccountingLine(args: {
  readonly availableExecutions: number
  readonly eligibleExecutions: number
  readonly executionRecords: number
}): string {
  const state = statisticsAccountingState(
    args.availableExecutions,
    args.eligibleExecutions,
  )
  return (
    `${STATISTICS_RETAINED_HISTORY_ONLY} ${STATISTICS_USAGE_ACCOUNTING_LABEL}: ` +
    `${state} · ${args.availableExecutions} of ${args.eligibleExecutions} ` +
    `independent executions · ${args.executionRecords} execution records.`
  )
}
