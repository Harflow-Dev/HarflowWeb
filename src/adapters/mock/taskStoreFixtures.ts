import type { TaskStoreFact, TaskStoreLoad } from '../../model'
import {
  SETTINGS_BACKUP_PATH,
  SETTINGS_STATE_ROOT,
} from './settingsGeneralFixtures'

const STATE_ROOT = SETTINGS_STATE_ROOT
const BACKUP_PATH = SETTINGS_BACKUP_PATH

export function compatibleTaskStoreFact(): TaskStoreFact {
  return { kind: 'compatible' }
}

export function compatibleTaskStoreLoad(): TaskStoreLoad {
  return { kind: 'ready', fact: compatibleTaskStoreFact() }
}

export function inspectingTaskStoreLoad(): TaskStoreLoad {
  return { kind: 'ready', fact: { kind: 'inspecting' } }
}

export function missingTaskStoreLoad(): TaskStoreLoad {
  return {
    kind: 'ready',
    fact: {
      kind: 'missing',
      message: 'State root has not been initialized',
      stateRoot: STATE_ROOT,
      reason: 'missing_root',
    },
  }
}

export function incompatibleTaskStoreLoad(): TaskStoreLoad {
  return {
    kind: 'ready',
    fact: {
      kind: 'incompatible',
      message: 'Unmarked state root contains data',
      stateRoot: STATE_ROOT,
      reason: 'unmarked_nonempty',
    },
  }
}

/** Design store-unusable specimen (foreign_store, Design 09fd1d6). */
export function storeUnusableTaskStoreLoad(): TaskStoreLoad {
  return {
    kind: 'ready',
    fact: {
      kind: 'incompatible',
      message:
        'Unsupported state root: foreign store marker; inspect state or select a fresh state root',
      stateRoot: STATE_ROOT,
      reason: 'foreign_store',
    },
  }
}

export function interruptedTaskStoreLoad(): TaskStoreLoad {
  return {
    kind: 'ready',
    fact: {
      kind: 'interrupted',
      message: 'Explicit recovery must be resumed',
      stateRoot: STATE_ROOT,
      reason: 'recovery_interrupted',
      backupPath: BACKUP_PATH,
      recoveryOperation: '3f9c1e07-5b2a-4d18-9a6e-1c0f2d7b8e45',
      phase: 'copying',
    },
  }
}

export function inspectFailedTaskStoreLoad(): TaskStoreLoad {
  return {
    kind: 'ready',
    fact: {
      kind: 'inspect_failed',
      message:
        '`harflow-ctl state-inspect` exited 1 without a JSON answer.',
    },
  }
}
