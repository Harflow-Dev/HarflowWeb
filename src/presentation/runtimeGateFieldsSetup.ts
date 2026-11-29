import type { RuntimeGateState } from '../model'
import {
  RUNTIME_GATE_ACTION_INSTALL,
  RUNTIME_GATE_ACTION_UPDATE,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_STATUS,
  RUNTIME_GATE_TITLE,
  runtimeGateUpdateRequiredBody,
} from './runtimeGateCopy'
import {
  actioned,
  failure,
  plain,
  statused,
  withKind,
  type RuntimeGateFields,
} from './runtimeGateFieldsShared'

type SetupState = Extract<
  RuntimeGateState,
  {
    kind:
      | 'checking'
      | 'install_required'
      | 'update_required'
      | 'installing'
      | 'failed'
      | 'deep_link_held'
  }
>

export function setupGateFields(state: SetupState): RuntimeGateFields {
  switch (state.kind) {
    case 'checking':
      return checkingFields()
    case 'install_required':
      return installRequiredFields()
    case 'update_required':
      return updateRequiredFields(state)
    case 'installing':
      return installingFields()
    case 'failed':
      return failedFields(state)
    case 'deep_link_held':
      return deepLinkHeldFields()
  }
}

function checkingFields(): RuntimeGateFields {
  return withKind(
    plain('checking', RUNTIME_GATE_BODY.checking, 'gate_line'),
    'checking',
  )
}

function installRequiredFields(): RuntimeGateFields {
  return withKind(
    actioned(
      'install_required',
      RUNTIME_GATE_BODY.install_required,
      RUNTIME_GATE_ACTION_INSTALL,
      'install',
      'gate_line',
    ),
    'install_required',
  )
}

function updateRequiredFields(
  state: Extract<RuntimeGateState, { kind: 'update_required' }>,
): RuntimeGateFields {
  return withKind(
    actioned(
      'update_required',
      runtimeGateUpdateRequiredBody(
        state.installedVersion,
        state.requiredVersion,
      ),
      RUNTIME_GATE_ACTION_UPDATE,
      'update',
      'gate_line',
    ),
    'update_required',
  )
}

function installingFields(): RuntimeGateFields {
  return withKind(
    statused(
      'installing',
      RUNTIME_GATE_BODY.installing,
      RUNTIME_GATE_STATUS.installing,
      false,
      'gate_line',
    ),
    'installing',
  )
}

function failedFields(
  state: Extract<RuntimeGateState, { kind: 'failed' }>,
): RuntimeGateFields {
  return withKind(
    failure(
      'failed',
      RUNTIME_GATE_BODY.failed,
      state.message,
      'retry_setup',
      'gate_line',
    ),
    'failed',
  )
}

function deepLinkHeldFields(): RuntimeGateFields {
  return {
    title: RUNTIME_GATE_TITLE.deep_link_held,
    body: RUNTIME_GATE_BODY.deep_link_held,
    status: RUNTIME_GATE_STATUS.deep_link_held,
    statusIsFailure: false,
    actionLabel: RUNTIME_GATE_ACTION_INSTALL,
    action: 'install',
    sidebarMode: 'gate_line',
    stateKind: 'deep_link_held',
    rows: [],
    engineStyle: true,
  }
}
