/** Design copy for harness-runtime gates (HarflowDesign be5c743). */

export const RUNTIME_GATE_TOPBAR = 'Harflow · Runtime setup'

export const RUNTIME_GATE_SIDEBAR_LINE =
  'Runtime setup required before creating or loading work.'

/**
 * Sidebar and rail item while Settings is open over a runtime gate
 * (HarflowDesign `461e10c`, owner answer (a)).
 */
export const RUNTIME_GATE_BACK_LABEL = 'Back to runtime setup'

export const RUNTIME_GATE_INSTALLING_BODY =
  'Preparing and verifying the required runtime…'

export const RUNTIME_GATE_PACKAGE_FAILURE =
  'Package verification failed. No replacement was activated.'

export const RUNTIME_GATE_LISTING_FAILURE_MESSAGE =
  'The public task listing is unavailable.'

export const RUNTIME_GATE_ACTION_INSTALL = 'Install runtime'
export const RUNTIME_GATE_ACTION_UPDATE = 'Update runtime'
export const RUNTIME_GATE_ACTION_RETRY_SETUP = 'Retry setup'
export const RUNTIME_GATE_ACTION_RETRY_LISTING = 'Retry loading work'
export const RUNTIME_GATE_ACTION_RETRY = 'Retry'

/** Neutral unavailable copy — no approved drawing; recorded in review-notes. */
export const RUNTIME_GATE_UNAVAILABLE_TITLE = 'Runtime unavailable'
export const RUNTIME_GATE_UNAVAILABLE_BODY =
  'Harflow could not check the managed runtime. Review the message and retry when ready.'

export const RUNTIME_GATE_TITLE = {
  checking: 'Checking Harflow runtime',
  install_required: 'Set up Harflow',
  update_required: 'Update required',
  installing: 'Installing runtime',
  failed: 'Setup could not finish',
  listing: 'Runtime ready',
  updating: 'Updating runtime',
  update_failed: 'Update could not finish',
  deep_link_held: 'Set up Harflow',
  contract_refused: "This Harflow runtime doesn't match the app",
  capability_missing:
    'This Harflow runtime is missing a feature the app needs',
} as const

export const RUNTIME_GATE_BODY = {
  checking: 'Checking the managed runtime before loading your work.',
  install_required: 'The required runtime is not installed.',
  installing: RUNTIME_GATE_INSTALLING_BODY,
  failed:
    'The previous usable runtime is preserved. Review the failure and retry when ready.',
  listing_pending: 'Loading your work for the first time…',
  listing_failed: 'Your runtime is ready. Recent work could not be loaded.',
  updating: RUNTIME_GATE_INSTALLING_BODY,
  update_failed:
    'The installed runtime was kept. Review the failure and retry when ready.',
  deep_link_held: 'The required runtime is not installed.',
  contract_refused:
    'Update the Harflow app to a version that matches this runtime.',
  capability_missing:
    'Update the Harflow app to get a runtime that has it.',
} as const

export const RUNTIME_GATE_STATUS = {
  installing: 'Installation in progress',
  updating: 'Update in progress',
  deep_link_held: 'After setup, Harflow opens the task you linked to.',
} as const

export function runtimeGateUpdateRequiredBody(
  installedVersion: string,
  requiredVersion: string,
): string {
  return `Installed ${installedVersion} · required ${requiredVersion}`
}
