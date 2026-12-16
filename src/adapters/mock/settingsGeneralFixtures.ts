import type {
  NotificationPermissionFact,
  SettingsGeneralLoad,
  SettingsGeneralObservation,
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

/**
 * Facts shown by the approved settings/general specimen (Design be5c743):
 * runtime ready (version retained on the fact, omitted from the ready-row
 * drawing). Fixture copy, not a probe. Task store facts use taskStoreFixtures.
 */
export function populatedSettingsGeneralObservation(): SettingsGeneralObservation {
  return {
    runtime: { kind: 'ready', version: '0.9.3' },
    notifications: null,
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
  observation: Omit<SettingsGeneralObservation, 'notifications'>,
): SettingsGeneralLoad {
  return { kind: 'ready', observation: { ...observation, notifications: null } }
}

/**
 * settings/notifications-* (Design menu-bar-and-notifications.md, approved
 * 2026-11-23): the approved General page with one permission row.
 */
export function settingsNotificationsLoad(
  notifications: NotificationPermissionFact,
): SettingsGeneralLoad {
  return {
    kind: 'ready',
    observation: { ...populatedSettingsGeneralObservation(), notifications },
  }
}

export function settingsRuntimeCheckingLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'checking' },
  })
}

export function settingsRuntimeInstallRequiredLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: {
      kind: 'install_required',
      requiredVersion: REQUIRED,
    },
  })
}

export function settingsRuntimeUpdateRequiredLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: {
      kind: 'update_required',
      installedVersion: INSTALLED,
      requiredVersion: REQUIRED,
    },
  })
}

export function settingsRuntimeInstallingLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'installing' },
  })
}

export function settingsRuntimeUpdatingLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: {
      kind: 'updating',
      installedVersion: INSTALLED,
      requiredVersion: REQUIRED,
    },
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
  })
}

export function settingsRuntimeFailedLoad(): SettingsGeneralLoad {
  return readyLoad({
    runtime: { kind: 'failed', message: PACKAGE_FAILURE },
  })
}
