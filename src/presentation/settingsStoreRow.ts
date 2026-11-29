import type { TaskStoreFact } from '../model'
import type { SettingsGeneralRowView } from './settingsGeneralRowTypes'
import { settingsStoreAttentionRow } from './settingsStoreRowAttention'
import { settingsStoreKnownRow } from './settingsStoreRowKnown'

export function settingsStoreRow(store: TaskStoreFact): SettingsGeneralRowView {
  switch (store.kind) {
    case 'compatible':
    case 'unknown':
    case 'inspecting':
    case 'inspect_failed':
      return settingsStoreKnownRow(store)
    case 'missing':
    case 'incompatible':
    case 'interrupted':
      return settingsStoreAttentionRow(store)
  }
}
