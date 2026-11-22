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

/** Lead before optional ": {reason}"; bare form ends with a period. */
export const STATISTICS_STALE_BANNER_LEAD =
  'Showing the last complete snapshot. Refresh failed'
export const STATISTICS_STALE_BANNER_DEFAULT = `${STATISTICS_STALE_BANNER_LEAD}.`

export const STATISTICS_RETRY_LABEL = 'Retry'
export const STATISTICS_RETRY_REFRESH_LABEL = 'Retry refresh'

export const STATISTICS_COST_UNAVAILABLE = 'Unavailable'
export const STATISTICS_RETAINED_HISTORY_ONLY = 'Retained history only.'
export const STATISTICS_USAGE_ACCOUNTING_LABEL = 'Usage accounting'

export function statisticsStaleBannerText(reason: string): string {
  const trimmed = reason.trim()
  if (trimmed.length === 0) return STATISTICS_STALE_BANNER_DEFAULT
  return `${STATISTICS_STALE_BANNER_LEAD}: ${trimmed}`
}

/**
 * Reason kept on a failed stale refresh. Empty / error-title messages fall back
 * to the default banner reason (no dangling "Refresh failed: ").
 */
export function statisticsStaleRetryReason(engineMessage: string): string {
  const trimmed = engineMessage.trim()
  if (trimmed.length === 0 || trimmed === STATISTICS_ERROR_TITLE) return ''
  return trimmed
}

/** Drawn only when isPartialAccounting is true, so the state word is always Partial. */
export function statisticsUsageAccountingLine(args: {
  readonly availableExecutions: number
  readonly eligibleExecutions: number
  readonly executionRecords: number
}): string {
  return (
    `${STATISTICS_RETAINED_HISTORY_ONLY} ${STATISTICS_USAGE_ACCOUNTING_LABEL}: ` +
    `Partial · ${args.availableExecutions} of ${args.eligibleExecutions} ` +
    `independent executions · ${args.executionRecords} execution records.`
  )
}
