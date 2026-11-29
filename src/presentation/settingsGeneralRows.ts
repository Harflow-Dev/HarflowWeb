import type { RuntimeFact, TaskStoreFact } from '../model'
import {
  SETTINGS_STORE_WAITING_ROW,
  type SettingsGeneralRowView,
} from './settingsGeneralRowTypes'
import { settingsStoreRow } from './settingsStoreRow'

export {
  SETTINGS_BACKUP_PATH,
  SETTINGS_INTERRUPTED_NOTE,
  SETTINGS_PACKAGE_FAILURE,
  SETTINGS_RUNTIME_INSTALLED,
  SETTINGS_RUNTIME_REQUIRED,
  SETTINGS_STATE_ROOT,
  SETTINGS_STORE_WAITING_ROW,
  type SettingsGeneralDetailRow,
  type SettingsGeneralRowView,
  type SettingsRowGlyph,
} from './settingsGeneralRowTypes'
export { settingsRuntimeRow } from './settingsRuntimeRow'
export { settingsStoreRow } from './settingsStoreRow'

/**
 * Store row for Settings General. Non-ready / non-unknown runtime facts show
 * the disabled waiting row instead of the observed store fact.
 */
export function settingsStoreRowForRuntime(
  runtime: RuntimeFact,
  store: TaskStoreFact,
): SettingsGeneralRowView {
  if (runtime.kind !== 'ready' && runtime.kind !== 'unknown') {
    return SETTINGS_STORE_WAITING_ROW
  }
  return settingsStoreRow(store)
}
