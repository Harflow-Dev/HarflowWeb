import type { RuntimeFact, TaskStoreFact } from '../model'
import {
  SETTINGS_STORE_WAITING_ROW,
  type SettingsGeneralRowView,
} from './settingsGeneralRowTypes'
import { settingsStoreRow } from './settingsStoreRow'

export {
  SETTINGS_INTERRUPTED_NOTE,
  SETTINGS_STORE_WAITING_ROW,
  type SettingsGeneralDetailRow,
  type SettingsGeneralRowView,
  type SettingsRowGlyph,
} from './settingsGeneralRowTypes'
export { settingsRuntimeRow } from './settingsRuntimeRow'
export { settingsStoreRow } from './settingsStoreRow'

/**
 * Store row for Settings General. Non-ready / non-unknown runtime facts show
 * the disabled waiting row instead of the observed store fact, and so does
 * `storeWaiting` (Settings over the listing gate, where the store is not
 * read although the runtime is ready).
 */
export function settingsStoreRowForRuntime(
  runtime: RuntimeFact,
  store: TaskStoreFact,
  storeWaiting = false,
): SettingsGeneralRowView {
  if (storeWaiting || (runtime.kind !== 'ready' && runtime.kind !== 'unknown')) {
    return SETTINGS_STORE_WAITING_ROW
  }
  return settingsStoreRow(store)
}
