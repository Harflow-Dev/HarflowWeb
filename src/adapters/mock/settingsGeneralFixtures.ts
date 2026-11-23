import type {
  SettingsGeneralLoad,
  SettingsGeneralObservation,
} from '../../model'

/**
 * Facts shown by the approved settings/general specimen (Design be5c743):
 * runtime ready (version retained on the fact, omitted from the ready-row
 * drawing) and the task store is compatible. Fixture copy, not a probe.
 */
export function populatedSettingsGeneralObservation(): SettingsGeneralObservation {
  return {
    runtime: { kind: 'ready', version: '0.9.3' },
    taskStore: { kind: 'compatible' },
  }
}

export function populatedSettingsGeneralLoad(): SettingsGeneralLoad {
  return {
    kind: 'ready',
    observation: populatedSettingsGeneralObservation(),
  }
}

export function unavailableSettingsGeneralLoad(): SettingsGeneralLoad {
  return {
    kind: 'unavailable',
    message: 'Settings facts are unavailable in this fixture.',
  }
}
