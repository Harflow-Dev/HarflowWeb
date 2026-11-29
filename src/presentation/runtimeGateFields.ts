import type { RuntimeGateLoad, RuntimeGateState } from '../model'
import {
  RUNTIME_GATE_ACTION_RETRY,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_UNAVAILABLE_BODY,
  RUNTIME_GATE_UNAVAILABLE_TITLE,
} from './runtimeGateCopy'
import { engineGateFields } from './runtimeGateFieldsEngine'
import { progressGateFields } from './runtimeGateFieldsProgress'
import {
  plain,
  type RuntimeGateFields,
  type RuntimeGateSidebarMode,
} from './runtimeGateFieldsShared'
import { setupGateFields } from './runtimeGateFieldsSetup'

export type { RuntimeGateFields, RuntimeGateSidebarMode }

export function loadingGateFields(): RuntimeGateFields {
  return {
    ...plain('checking', RUNTIME_GATE_BODY.checking, 'gate_line'),
    stateKind: 'loading',
  }
}

export function unavailableGateFields(
  load: Extract<RuntimeGateLoad, { kind: 'unavailable' }>,
): RuntimeGateFields {
  return {
    title: RUNTIME_GATE_UNAVAILABLE_TITLE,
    body: RUNTIME_GATE_UNAVAILABLE_BODY,
    status: load.message,
    statusIsFailure: true,
    actionLabel: RUNTIME_GATE_ACTION_RETRY,
    action: 'retry_setup',
    sidebarMode: 'gate_line',
    stateKind: 'unavailable',
    rows: [],
    engineStyle: false,
  }
}

export function gateFields(state: RuntimeGateState): RuntimeGateFields {
  switch (state.kind) {
    case 'checking':
    case 'install_required':
    case 'update_required':
    case 'installing':
    case 'failed':
    case 'deep_link_held':
      return setupGateFields(state)
    case 'listing':
    case 'updating':
    case 'update_failed':
      return progressGateFields(state)
    case 'contract_refused':
    case 'capability_missing':
      return engineGateFields(state)
  }
}
