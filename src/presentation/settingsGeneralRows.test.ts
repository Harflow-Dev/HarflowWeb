import { describe, expect, it } from 'vitest'
import type { RuntimeFact, TaskStoreFact } from '../model'
import {
  SETTINGS_BACKUP_PATH,
  SETTINGS_PACKAGE_FAILURE,
  SETTINGS_RUNTIME_INSTALLED,
  SETTINGS_RUNTIME_REQUIRED,
  SETTINGS_STATE_ROOT,
} from '../adapters/mock/settingsGeneralFixtures'
import {
  SETTINGS_INTERRUPTED_NOTE,
  SETTINGS_STORE_WAITING_ROW,
  settingsRuntimeRow,
  settingsStoreRow,
  settingsStoreRowForRuntime,
} from './settingsGeneralRows'

describe('settingsGeneralRows', () => {
  it('maps every runtime fact', () => {
    expect(settingsRuntimeRow({ kind: 'checking' })).toMatchObject({
      glyph: 'busy',
      title: 'Checking Harflow runtime…',
      detail: 'Checking the managed installation on this Mac.',
      actionLabel: null,
    })
    expect(
      settingsRuntimeRow({
        kind: 'install_required',
        requiredVersion: SETTINGS_RUNTIME_REQUIRED,
      }),
    ).toMatchObject({
      glyph: 'none',
      title: 'Prepare Harflow',
      detail: `Install the components Harflow needs to run. Required runtime: ${SETTINGS_RUNTIME_REQUIRED}.`,
      actionLabel: 'Install required components',
    })
    expect(
      settingsRuntimeRow({
        kind: 'update_required',
        installedVersion: SETTINGS_RUNTIME_INSTALLED,
        requiredVersion: SETTINGS_RUNTIME_REQUIRED,
      }),
    ).toMatchObject({
      title: 'Update Harflow runtime',
      detail: `Installed runtime ${SETTINGS_RUNTIME_INSTALLED}. This app requires runtime ${SETTINGS_RUNTIME_REQUIRED}.`,
      actionLabel: 'Update required components',
    })
    expect(settingsRuntimeRow({ kind: 'installing' })).toMatchObject({
      glyph: 'busy',
      title: 'Preparing Harflow…',
      detail: 'Installing required components for this app.',
    })
    expect(
      settingsRuntimeRow({
        kind: 'updating',
        installedVersion: SETTINGS_RUNTIME_INSTALLED,
        requiredVersion: SETTINGS_RUNTIME_REQUIRED,
      }),
    ).toMatchObject({
      glyph: 'busy',
      title: 'Updating Harflow…',
      detail: `Installing the update from runtime ${SETTINGS_RUNTIME_INSTALLED} to ${SETTINGS_RUNTIME_REQUIRED}. Your task history is preserved during the update.`,
    })
    expect(
      settingsRuntimeRow({
        kind: 'update_failed',
        installedVersion: SETTINGS_RUNTIME_INSTALLED,
        requiredVersion: SETTINGS_RUNTIME_REQUIRED,
        message: SETTINGS_PACKAGE_FAILURE,
      }),
    ).toMatchObject({
      glyph: 'failed',
      title: 'Update did not finish',
      detail: `Installed runtime ${SETTINGS_RUNTIME_INSTALLED}; required runtime ${SETTINGS_RUNTIME_REQUIRED}. Your history and existing installation have been kept. ${SETTINGS_PACKAGE_FAILURE}`,
      actionLabel: 'Retry update',
    })
    expect(
      settingsRuntimeRow({
        kind: 'failed',
        message: SETTINGS_PACKAGE_FAILURE,
      }),
    ).toMatchObject({
      glyph: 'failed',
      title: 'Setup did not finish',
      detail: SETTINGS_PACKAGE_FAILURE,
      actionLabel: 'Retry installation',
    })
  })

  it('maps every store fact', () => {
    expect(settingsStoreRow({ kind: 'inspecting' })).toMatchObject({
      glyph: 'busy',
      title: 'Inspecting task store…',
      actionLabel: null,
      message:
        'Inspect the task store to check compatibility. Inspection does not reset history.',
    })
    const missing: TaskStoreFact = {
      kind: 'missing',
      message: 'State root has not been initialized',
      stateRoot: SETTINGS_STATE_ROOT,
      reason: 'missing_root',
    }
    expect(settingsStoreRow(missing)).toMatchObject({
      glyph: 'attention',
      title: 'Task store has not been created',
      message: missing.message,
      rows: [
        { label: 'State root', value: SETTINGS_STATE_ROOT },
        { label: 'Reason', value: 'missing_root' },
      ],
      actionLabel: 'Inspect task store',
    })
    const incompatible: TaskStoreFact = {
      kind: 'incompatible',
      message: 'Unmarked state root contains data',
      stateRoot: SETTINGS_STATE_ROOT,
      reason: 'unmarked_nonempty',
    }
    expect(settingsStoreRow(incompatible).rows).toEqual([
      { label: 'State root', value: SETTINGS_STATE_ROOT },
      { label: 'Reason', value: 'unmarked_nonempty' },
    ])
    const interrupted: TaskStoreFact = {
      kind: 'interrupted',
      message: 'Explicit recovery must be resumed',
      stateRoot: SETTINGS_STATE_ROOT,
      reason: 'recovery_interrupted',
      backupPath: SETTINGS_BACKUP_PATH,
      recoveryOperation: '3f9c1e07-5b2a-4d18-9a6e-1c0f2d7b8e45',
      phase: 'copying',
    }
    expect(settingsStoreRow(interrupted)).toMatchObject({
      title: 'Recovery was interrupted',
      note: SETTINGS_INTERRUPTED_NOTE,
      rows: [
        { label: 'State root', value: SETTINGS_STATE_ROOT },
        { label: 'Reason', value: 'recovery_interrupted' },
        { label: 'Backup path', value: SETTINGS_BACKUP_PATH },
        {
          label: 'Recovery operation',
          value: '3f9c1e07-5b2a-4d18-9a6e-1c0f2d7b8e45',
        },
        { label: 'Phase', value: 'copying' },
      ],
    })
    expect(
      settingsStoreRow({
        kind: 'inspect_failed',
        message:
          '`harflow-ctl state-inspect` exited 1 without a JSON answer.',
      }),
    ).toMatchObject({
      title: 'Task store needs attention',
      message: '`harflow-ctl state-inspect` exited 1 without a JSON answer.',
      rows: [],
    })
  })

  it('uses the waiting store row under every non-ready runtime fact', () => {
    const store: TaskStoreFact = { kind: 'compatible' }
    const nonReady: RuntimeFact[] = [
      { kind: 'checking' },
      { kind: 'install_required', requiredVersion: SETTINGS_RUNTIME_REQUIRED },
      {
        kind: 'update_required',
        installedVersion: SETTINGS_RUNTIME_INSTALLED,
        requiredVersion: SETTINGS_RUNTIME_REQUIRED,
      },
      { kind: 'installing' },
      {
        kind: 'updating',
        installedVersion: SETTINGS_RUNTIME_INSTALLED,
        requiredVersion: SETTINGS_RUNTIME_REQUIRED,
      },
      {
        kind: 'update_failed',
        installedVersion: SETTINGS_RUNTIME_INSTALLED,
        requiredVersion: SETTINGS_RUNTIME_REQUIRED,
        message: SETTINGS_PACKAGE_FAILURE,
      },
      { kind: 'failed', message: SETTINGS_PACKAGE_FAILURE },
    ]
    for (const runtime of nonReady) {
      expect(settingsStoreRowForRuntime(runtime, store)).toEqual(
        SETTINGS_STORE_WAITING_ROW,
      )
    }
  })

  it('leaves unknown runtime and store unchanged', () => {
    expect(settingsRuntimeRow({ kind: 'unknown' })).toMatchObject({
      glyph: 'none',
      title: 'Harflow runtime status is unknown',
    })
    expect(settingsStoreRow({ kind: 'unknown' })).toMatchObject({
      title: 'Task store compatibility is unknown',
      actionLabel: 'Inspect task store',
      disabled: false,
    })
    expect(
      settingsStoreRowForRuntime({ kind: 'unknown' }, { kind: 'compatible' }),
    ).toMatchObject({
      title: 'Task store is compatible',
      disabled: false,
    })
  })
})
