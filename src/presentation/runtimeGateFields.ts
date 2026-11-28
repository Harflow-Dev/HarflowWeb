import type { RuntimeGateAction, RuntimeGateLoad, RuntimeGateState } from '../model'
import {
  RUNTIME_GATE_ACTION_INSTALL,
  RUNTIME_GATE_ACTION_RETRY,
  RUNTIME_GATE_ACTION_RETRY_LISTING,
  RUNTIME_GATE_ACTION_RETRY_SETUP,
  RUNTIME_GATE_ACTION_UPDATE,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_STATUS,
  RUNTIME_GATE_TITLE,
  RUNTIME_GATE_UNAVAILABLE_BODY,
  RUNTIME_GATE_UNAVAILABLE_TITLE,
  runtimeGateUpdateRequiredBody,
} from './runtimeGateCopy'

/** Sidebar chrome while a gate is showing. */
export type RuntimeGateSidebarMode =
  | 'hidden'
  | 'gate_line'
  | 'nav_only'
  | 'populated'

export type RuntimeGateFields = {
  readonly title: string
  readonly body: string
  readonly status: string | null
  readonly statusIsFailure: boolean
  readonly actionLabel: string | null
  readonly action: RuntimeGateAction | null
  readonly sidebarMode: RuntimeGateSidebarMode
  readonly stateKind: RuntimeGateState['kind'] | 'loading' | 'unavailable'
}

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
  }
}

function setupGateFields(
  state: Extract<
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
  >,
): RuntimeGateFields {
  switch (state.kind) {
    case 'checking':
      return withKind(
        plain('checking', RUNTIME_GATE_BODY.checking, 'gate_line'),
        'checking',
      )
    case 'install_required':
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
    case 'update_required':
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
    case 'installing':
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
    case 'failed':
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
    case 'deep_link_held':
      return {
        title: RUNTIME_GATE_TITLE.deep_link_held,
        body: RUNTIME_GATE_BODY.deep_link_held,
        status: RUNTIME_GATE_STATUS.deep_link_held,
        statusIsFailure: false,
        actionLabel: RUNTIME_GATE_ACTION_INSTALL,
        action: 'install',
        sidebarMode: 'gate_line',
        stateKind: 'deep_link_held',
      }
  }
}

function progressGateFields(
  state: Extract<
    RuntimeGateState,
    { kind: 'listing' | 'updating' | 'update_failed' }
  >,
): RuntimeGateFields {
  switch (state.kind) {
    case 'listing': {
      const failed = state.phase === 'failed'
      return {
        title: RUNTIME_GATE_TITLE.listing,
        body: failed
          ? RUNTIME_GATE_BODY.listing_failed
          : RUNTIME_GATE_BODY.listing_pending,
        status: failed ? state.message : null,
        statusIsFailure: failed,
        actionLabel: failed ? RUNTIME_GATE_ACTION_RETRY_LISTING : null,
        action: failed ? 'retry_listing' : null,
        sidebarMode: 'nav_only',
        stateKind: 'listing',
      }
    }
    case 'updating':
      return withKind(
        statused(
          'updating',
          RUNTIME_GATE_BODY.updating,
          RUNTIME_GATE_STATUS.updating,
          false,
          'populated',
        ),
        'updating',
      )
    case 'update_failed':
      return withKind(
        failure(
          'update_failed',
          RUNTIME_GATE_BODY.update_failed,
          state.message,
          'retry_setup',
          'populated',
        ),
        'update_failed',
      )
  }
}

function withKind(
  fields: Omit<RuntimeGateFields, 'stateKind'>,
  stateKind: RuntimeGateFields['stateKind'],
): RuntimeGateFields {
  return { ...fields, stateKind }
}

function plain(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  sidebarMode: RuntimeGateSidebarMode,
): Omit<RuntimeGateFields, 'stateKind'> {
  return {
    title: RUNTIME_GATE_TITLE[titleKey],
    body,
    status: null,
    statusIsFailure: false,
    actionLabel: null,
    action: null,
    sidebarMode,
  }
}

function actioned(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  actionLabel: string,
  action: RuntimeGateAction,
  sidebarMode: RuntimeGateSidebarMode,
): Omit<RuntimeGateFields, 'stateKind'> {
  return {
    title: RUNTIME_GATE_TITLE[titleKey],
    body,
    status: null,
    statusIsFailure: false,
    actionLabel,
    action,
    sidebarMode,
  }
}

function statused(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  status: string,
  statusIsFailure: boolean,
  sidebarMode: RuntimeGateSidebarMode,
): Omit<RuntimeGateFields, 'stateKind'> {
  return {
    title: RUNTIME_GATE_TITLE[titleKey],
    body,
    status,
    statusIsFailure,
    actionLabel: null,
    action: null,
    sidebarMode,
  }
}

function failure(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  message: string,
  action: 'retry_setup',
  sidebarMode: RuntimeGateSidebarMode,
): Omit<RuntimeGateFields, 'stateKind'> {
  return {
    title: RUNTIME_GATE_TITLE[titleKey],
    body,
    status: message,
    statusIsFailure: true,
    actionLabel: RUNTIME_GATE_ACTION_RETRY_SETUP,
    action,
    sidebarMode,
  }
}
