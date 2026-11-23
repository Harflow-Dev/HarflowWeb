import type { RuntimeGateAction, RuntimeGateLoad, RuntimeGateState } from '../model'
import {
  RUNTIME_GATE_ACTION_INSTALL,
  RUNTIME_GATE_ACTION_RETRY_LISTING,
  RUNTIME_GATE_ACTION_RETRY_SETUP,
  RUNTIME_GATE_ACTION_UPDATE,
  RUNTIME_GATE_BODY,
  RUNTIME_GATE_STATUS,
  RUNTIME_GATE_TITLE,
  RUNTIME_GATE_TOPBAR,
  runtimeGateUpdateRequiredBody,
} from './runtimeGateCopy'

/** Sidebar chrome while a gate is showing. */
export type RuntimeGateSidebarMode =
  | 'hidden'
  | 'gate_line'
  | 'nav_only'
  | 'populated'

export type RuntimeGateScreenView =
  | { readonly kind: 'hidden' }
  | {
      readonly kind: 'gate'
      readonly topbar: string
      readonly title: string
      readonly body: string
      readonly status: string | null
      readonly statusIsFailure: boolean
      readonly actionLabel: string | null
      readonly action: RuntimeGateAction | null
      readonly actionDisabled: boolean
      readonly sidebarMode: RuntimeGateSidebarMode
      readonly stateKind: RuntimeGateState['kind']
    }

type GateFields = {
  readonly title: string
  readonly body: string
  readonly status: string | null
  readonly statusIsFailure: boolean
  readonly actionLabel: string | null
  readonly action: RuntimeGateAction | null
  readonly sidebarMode: RuntimeGateSidebarMode
}

export function runtimeGateScreenView(
  load: RuntimeGateLoad,
  actionInFlight: boolean,
): RuntimeGateScreenView {
  if (load.kind === 'ready') return { kind: 'hidden' }
  const fields = gateFields(load.state)
  return {
    kind: 'gate',
    topbar: RUNTIME_GATE_TOPBAR,
    ...fields,
    actionDisabled: actionInFlight,
    stateKind: load.state.kind,
  }
}

function gateFields(state: RuntimeGateState): GateFields {
  switch (state.kind) {
    case 'checking':
      return plain('checking', RUNTIME_GATE_BODY.checking, 'gate_line')
    case 'install_required':
      return actioned(
        'install_required',
        RUNTIME_GATE_BODY.install_required,
        RUNTIME_GATE_ACTION_INSTALL,
        'install',
        'gate_line',
      )
    case 'update_required':
      return actioned(
        'update_required',
        runtimeGateUpdateRequiredBody(
          state.installedVersion,
          state.requiredVersion,
        ),
        RUNTIME_GATE_ACTION_UPDATE,
        'update',
        'gate_line',
      )
    case 'installing':
      return statused(
        'installing',
        RUNTIME_GATE_BODY.installing,
        RUNTIME_GATE_STATUS.installing,
        false,
        'gate_line',
      )
    case 'failed':
      return failure(
        'failed',
        RUNTIME_GATE_BODY.failed,
        state.message,
        'retry_setup',
        'gate_line',
      )
    case 'listing':
      return listingFields(state)
    case 'updating':
      return statused(
        'updating',
        RUNTIME_GATE_BODY.updating,
        RUNTIME_GATE_STATUS.updating,
        false,
        'populated',
      )
    case 'update_failed':
      return failure(
        'update_failed',
        RUNTIME_GATE_BODY.update_failed,
        state.message,
        'retry_setup',
        'populated',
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
      }
  }
}

function listingFields(
  state: Extract<RuntimeGateState, { kind: 'listing' }>,
): GateFields {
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
  }
}

function plain(
  titleKey: keyof typeof RUNTIME_GATE_TITLE,
  body: string,
  sidebarMode: RuntimeGateSidebarMode,
): GateFields {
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
): GateFields {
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
): GateFields {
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
): GateFields {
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

/** StatusRegion announcement for in-progress / failure status lines. */
export function runtimeGateAnnounceNote(
  view: RuntimeGateScreenView,
): string | null {
  if (view.kind !== 'gate') return null
  if (view.stateKind === 'checking') return view.title
  if (view.status !== null && view.status.length > 0) return view.status
  return null
}
