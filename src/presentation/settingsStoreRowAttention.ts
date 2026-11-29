import type { TaskStoreFact } from '../model'
import {
  SETTINGS_INTERRUPTED_NOTE,
  STORE_INSPECT_LABEL,
  type SettingsGeneralRowView,
} from './settingsGeneralRowTypes'

type AttentionStore = Extract<
  TaskStoreFact,
  { kind: 'missing' | 'incompatible' | 'interrupted' }
>

export function settingsStoreAttentionRow(
  store: AttentionStore,
): SettingsGeneralRowView {
  switch (store.kind) {
    case 'missing':
      return attention(
        'Task store has not been created',
        store.message,
        [
          { label: 'State root', value: store.stateRoot },
          { label: 'Reason', value: store.reason },
        ],
        null,
      )
    case 'incompatible':
      return attention(
        'Task store needs attention',
        store.message,
        [
          { label: 'State root', value: store.stateRoot },
          { label: 'Reason', value: store.reason },
        ],
        null,
      )
    case 'interrupted':
      return attention(
        'Recovery was interrupted',
        store.message,
        [
          { label: 'State root', value: store.stateRoot },
          { label: 'Reason', value: store.reason },
          { label: 'Backup path', value: store.backupPath },
          { label: 'Recovery operation', value: store.recoveryOperation },
          { label: 'Phase', value: store.phase },
        ],
        SETTINGS_INTERRUPTED_NOTE,
      )
  }
}

function attention(
  title: string,
  message: string,
  rows: SettingsGeneralRowView['rows'],
  note: string | null,
): SettingsGeneralRowView {
  return {
    glyph: 'attention',
    title,
    detail: null,
    actionLabel: STORE_INSPECT_LABEL,
    disabled: false,
    message,
    rows,
    note,
  }
}
