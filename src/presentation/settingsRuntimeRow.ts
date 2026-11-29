import type { RuntimeFact } from '../model'
import type { SettingsGeneralRowView } from './settingsGeneralRowTypes'
import { settingsRuntimeProgressRow } from './settingsRuntimeRowProgress'
import { settingsRuntimeReadyRow } from './settingsRuntimeRowReady'

export function settingsRuntimeRow(runtime: RuntimeFact): SettingsGeneralRowView {
  switch (runtime.kind) {
    case 'ready':
    case 'unknown':
      return settingsRuntimeReadyRow(runtime)
    case 'checking':
    case 'install_required':
    case 'update_required':
    case 'installing':
    case 'updating':
    case 'update_failed':
    case 'failed':
      return settingsRuntimeProgressRow(runtime)
  }
}
