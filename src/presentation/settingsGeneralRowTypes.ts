/** Design specimen constants (states-engine-runtime.js). */
export const SETTINGS_RUNTIME_INSTALLED = '0.0.7'
export const SETTINGS_RUNTIME_REQUIRED = '0.0.8'
export const SETTINGS_PACKAGE_FAILURE =
  'Package verification failed. No replacement was activated.'
export const SETTINGS_STATE_ROOT =
  '/Users/me/Library/Application Support/Harflow/State'
export const SETTINGS_BACKUP_PATH =
  '/Users/me/Library/Application Support/Harflow/State.harflow-backup-3f9c1e'
export const SETTINGS_INTERRUPTED_NOTE =
  'Inspect again before retrying. Any reported backup evidence is retained; the operation may have partially completed.'

export const STORE_INSPECT_MESSAGE =
  'Inspect the task store to check compatibility. Inspection does not reset history.'
export const STORE_INSPECT_LABEL = 'Inspect task store'

export type SettingsRowGlyph =
  | 'done'
  | 'busy'
  | 'failed'
  | 'attention'
  | 'none'

export type SettingsGeneralDetailRow = {
  readonly label: string
  readonly value: string
}

export type SettingsGeneralRowView = {
  readonly glyph: SettingsRowGlyph
  readonly title: string
  readonly detail: string | null
  readonly actionLabel: string | null
  readonly disabled: boolean
  readonly message: string | null
  readonly rows: readonly SettingsGeneralDetailRow[]
  readonly note: string | null
}

/** Waiting store row under every non-ready / non-unknown runtime fact. */
export const SETTINGS_STORE_WAITING_ROW: SettingsGeneralRowView = {
  glyph: 'none',
  title: 'Task store',
  detail: null,
  actionLabel: STORE_INSPECT_LABEL,
  disabled: true,
  message: STORE_INSPECT_MESSAGE,
  rows: [],
  note: null,
}
