import type { RuntimeFact } from '../model'
import type { SettingsGeneralRowView } from './settingsGeneralRowTypes'

type ReadyOrUnknown = Extract<RuntimeFact, { kind: 'ready' | 'unknown' }>

export function settingsRuntimeReadyRow(
  runtime: ReadyOrUnknown,
): SettingsGeneralRowView {
  if (runtime.kind === 'ready') {
    return {
      glyph: 'done',
      title: 'Harflow runtime is ready',
      detail: 'MCP registrations are managed separately in Harnesses.',
      actionLabel: null,
      disabled: false,
      message: null,
      rows: [],
      note: null,
    }
  }
  return {
    glyph: 'none',
    title: 'Harflow runtime status is unknown',
    detail: null,
    actionLabel: null,
    disabled: false,
    message: null,
    rows: [],
    note: null,
  }
}
