import type {
  SettingsGeneralLoad,
  SettingsGeneralObservation,
  TaskStoreFact,
} from '../../model'

/** Design specimen values (states-engine-runtime.js). */
export const SETTINGS_RUNTIME_INSTALLED = '0.0.7'
export const SETTINGS_RUNTIME_REQUIRED = '0.0.8'
export const SETTINGS_PACKAGE_FAILURE =
  'Package verification failed. No replacement was activated.'
export const SETTINGS_STATE_ROOT =
  '/Users/me/Library/Application Support/Harflow/State'
export const SETTINGS_BACKUP_PATH =
  '/Users/me/Library/Application Support/Harflow/State.harflow-backup-3f9c1e'

const INSTALLED = SETTINGS_RUNTIME_INSTALLED
const REQUIRED = SETTINGS_RUNTIME_REQUIRED
const PACKAGE_FAILURE = SETTINGS_PACKAGE_FAILURE
const STATE_ROOT = SETTINGS_STATE_ROOT
const BACKUP_PATH = SETTINGS_BACKUP_PATH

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

function readyLoad(
  observation: SettingsGeneralObservation,
): SettingsGeneralLoad {
  return { kind: 'ready', observation }
}

const compatibleStore: TaskStoreFact = { kind: 'compatible' }

export function settingsRuntimeCheckingLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'checking' },
    taskStore: compatibleStore,
  })
}

export function settingsRuntimeInstallRequiredLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: {
      kind: 'install_required',
      requiredVersion: REQUIRED,
    },
    taskStore: compatibleStore,
  })
}

export function settingsRuntimeUpdateRequiredLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: {
      kind: 'update_required',
      installedVersion: INSTALLED,
      requiredVersion: REQUIRED,
    },
    taskStore: compatibleStore,
  })
}

export function settingsRuntimeInstallingLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'installing' },
    taskStore: compatibleStore,
  })
}

export function settingsRuntimeUpdatingLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: {
      kind: 'updating',
      installedVersion: INSTALLED,
      requiredVersion: REQUIRED,
    },
    taskStore: compatibleStore,
  })
}

export function settingsRuntimeUpdateFailedLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: {
      kind: 'update_failed',
      installedVersion: INSTALLED,
      requiredVersion: REQUIRED,
      message: PACKAGE_FAILURE,
    },
    taskStore: compatibleStore,
  })
}

export function settingsRuntimeFailedLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'failed', message: PACKAGE_FAILURE },
    taskStore: compatibleStore,
  })
}

export function settingsStoreInspectingLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'ready', version: '0.9.3' },
    taskStore: { kind: 'inspecting' },
  })
}

export function settingsStoreMissingLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'ready', version: '0.9.3' },
    taskStore: {
      kind: 'missing',
      message: 'State root has not been initialized',
      stateRoot: STATE_ROOT,
      reason: 'missing_root',
    },
  })
}

export function settingsStoreIncompatibleLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'ready', version: '0.9.3' },
    taskStore: {
      kind: 'incompatible',
      message: 'Unmarked state root contains data',
      stateRoot: STATE_ROOT,
      reason: 'unmarked_nonempty',
    },
  })
}

export function settingsStoreInterruptedLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'ready', version: '0.9.3' },
    taskStore: {
      kind: 'interrupted',
      message: 'Explicit recovery must be resumed',
      stateRoot: STATE_ROOT,
      reason: 'recovery_interrupted',
      backupPath: BACKUP_PATH,
      recoveryOperation: '3f9c1e07-5b2a-4d18-9a6e-1c0f2d7b8e45',
      phase: 'copying',
    },
  })
}

export function settingsStoreInspectFailedLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'ready', version: '0.9.3' },
    taskStore: {
      kind: 'inspect_failed',
      message:
        '`harflow-ctl state-inspect` exited 1 without a JSON answer.',
    },
  })
}
