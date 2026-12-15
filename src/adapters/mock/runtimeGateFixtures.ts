import { asTaskId, type RuntimeGateLoad, type TaskId } from '../../model'

/** Design specimen versions (proposed example values, not a product pin). */
export const RUNTIME_GATE_INSTALLED_VERSION = '0.0.7'
export const RUNTIME_GATE_REQUIRED_VERSION = '0.0.8'

export const RUNTIME_GATE_PACKAGE_FAILURE =
  'Package verification failed. No replacement was activated.'

export const RUNTIME_GATE_LISTING_FAILURE =
  'The public task listing is unavailable.'

/** Unique held-task id for harness-runtime/deep-link-held. */
export const RUNTIME_GATE_HELD_TASK_ID: TaskId = asTaskId(
  'task-runtime-deep-link-held',
)

export function runtimeGateReadyLoad(): RuntimeGateLoad {
  return { kind: 'ready' }
}

export function runtimeGateCheckingLoad(): RuntimeGateLoad {
  return { kind: 'gate', state: { kind: 'checking' } }
}

export function runtimeGateInstallRequiredLoad(): RuntimeGateLoad {
  return { kind: 'gate', state: { kind: 'install_required' } }
}

export function runtimeGateUpdateRequiredLoad(): RuntimeGateLoad {
  return {
    kind: 'gate',
    state: {
      kind: 'update_required',
      installedVersion: RUNTIME_GATE_INSTALLED_VERSION,
      requiredVersion: RUNTIME_GATE_REQUIRED_VERSION,
    },
  }
}

export function runtimeGateInstallingLoad(): RuntimeGateLoad {
  return { kind: 'gate', state: { kind: 'installing' } }
}

export function runtimeGateFailedLoad(
  message: string = RUNTIME_GATE_PACKAGE_FAILURE,
): RuntimeGateLoad {
  return { kind: 'gate', state: { kind: 'failed', message } }
}

export function runtimeGateListingPendingLoad(): RuntimeGateLoad {
  return {
    kind: 'gate',
    state: { kind: 'listing', phase: 'pending', message: null },
  }
}

export function runtimeGateListingFailedLoad(
  message: string = RUNTIME_GATE_LISTING_FAILURE,
): RuntimeGateLoad {
  return {
    kind: 'gate',
    state: { kind: 'listing', phase: 'failed', message },
  }
}

export function runtimeGateUpdatingLoad(
  installedVersion: string = RUNTIME_GATE_INSTALLED_VERSION,
  requiredVersion: string = RUNTIME_GATE_REQUIRED_VERSION,
): RuntimeGateLoad {
  return {
    kind: 'gate',
    state: { kind: 'updating', installedVersion, requiredVersion },
  }
}

export function runtimeGateUpdateFailedLoad(
  message: string = RUNTIME_GATE_PACKAGE_FAILURE,
  installedVersion: string = RUNTIME_GATE_INSTALLED_VERSION,
  requiredVersion: string = RUNTIME_GATE_REQUIRED_VERSION,
): RuntimeGateLoad {
  return {
    kind: 'gate',
    state: { kind: 'update_failed', installedVersion, requiredVersion, message },
  }
}

export function runtimeGateDeepLinkHeldLoad(
  heldTaskId: TaskId = RUNTIME_GATE_HELD_TASK_ID,
): RuntimeGateLoad {
  return { kind: 'gate', state: { kind: 'deep_link_held', heldTaskId } }
}

export function runtimeGateContractRefusedLoad(
  message = '`harflow-ctl` answered with contract version 2; this app understands version 1. Update the app or harflow so they match.',
): RuntimeGateLoad {
  return { kind: 'gate', state: { kind: 'contract_refused', message } }
}

export function runtimeGateCapabilityMissingLoad(
  message = 'Incompatible Harflow runtime: missing required events.v1 contract/capability',
  code = 'incompatible_runtime',
): RuntimeGateLoad {
  return {
    kind: 'gate',
    state: { kind: 'capability_missing', message, code },
  }
}
