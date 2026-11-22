/**
 * Resources capacity-state copy (Design be78fa4 resources/*).
 * Presentation only — model load kinds stay field-shaped.
 */

export const RESOURCES_NOT_ENABLED_TITLE = 'Resource slots are not enabled'
export const RESOURCES_NOT_ENABLED_TEXT =
  'The selected runtime has not enabled phase slots.'

export const RESOURCES_UNSUPPORTED_TITLE = 'Resource slots are unsupported'
export const RESOURCES_UNSUPPORTED_TEXT =
  'The selected runtime does not support phase-slots.v1.'

export const RESOURCES_UNAVAILABLE_TITLE = 'Resource slots are unavailable'
export const RESOURCES_UNAVAILABLE_DEFAULT_TEXT =
  'The engine did not provide qualified resource observations.'

export const RESOURCES_EMPTY_TITLE = 'No resource slots'
export const RESOURCES_EMPTY_TEXT =
  'No configured names or active reservations were reported in these observations.'

export const RESOURCES_STALE_BANNER_PREFIX =
  'Showing the last successful observations. '
export const RESOURCES_STALE_BANNER_DEFAULT_REASON = 'Refresh failed.'

export const RESOURCES_RETRY_LABEL = 'Retry'

export const RESOURCES_ABOVE_CAPACITY_SUFFIX = ' · above capacity'
export const RESOURCES_OVERCOMMITTED_NOTE = 'Phase capacity is overcommitted'

export function resourcesStaleBannerText(reason: string): string {
  const trimmed = reason.trim()
  return (
    RESOURCES_STALE_BANNER_PREFIX +
    (trimmed.length > 0 ? trimmed : RESOURCES_STALE_BANNER_DEFAULT_REASON)
  )
}

export function resourcesUnavailableMessage(engineMessage: string): string {
  const trimmed = engineMessage.trim()
  return trimmed.length > 0 ? trimmed : RESOURCES_UNAVAILABLE_DEFAULT_TEXT
}
