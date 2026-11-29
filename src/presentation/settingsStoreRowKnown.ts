import type { TaskStoreFact } from '../model'
import {
  STORE_INSPECT_LABEL,
  STORE_INSPECT_MESSAGE,
  type SettingsGeneralRowView,
} from './settingsGeneralRowTypes'

type KnownStore = Extract<
  TaskStoreFact,
  { kind: 'compatible' | 'unknown' | 'inspecting' | 'inspect_failed' }
>

export function settingsStoreKnownRow(store: KnownStore): SettingsGeneralRowView {
  switch (store.kind) {
    case 'compatible':
      return {
        glyph: 'done',
        title: 'Task store is compatible',
        detail: null,
        actionLabel: STORE_INSPECT_LABEL,
        disabled: false,
        message: null,
        rows: [],
        note: null,
      }
    case 'unknown':
      return {
        glyph: 'none',
        title: 'Task store compatibility is unknown',
        detail: null,
        actionLabel: STORE_INSPECT_LABEL,
        disabled: false,
        message: null,
        rows: [],
        note: null,
      }
    case 'inspecting':
      return {
        glyph: 'busy',
        title: 'Inspecting task store…',
        detail: null,
        actionLabel: null,
        disabled: false,
        message: STORE_INSPECT_MESSAGE,
        rows: [],
        note: null,
      }
    case 'inspect_failed':
      return {
        glyph: 'attention',
        title: 'Task store needs attention',
        detail: null,
        actionLabel: STORE_INSPECT_LABEL,
        disabled: false,
        message: store.message,
        rows: [],
        note: null,
      }
  }
}
