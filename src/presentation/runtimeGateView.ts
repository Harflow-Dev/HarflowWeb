import type { RuntimeGateAction, RuntimeGateState } from '../model'
import {
  RUNTIME_GATE_ACTION_RETRY_SETUP,
  RUNTIME_GATE_TOPBAR,
} from './runtimeGateCopy'
import {
  gateFields,
  loadingGateFields,
  unavailableGateFields,
  type RuntimeGateSidebarMode,
} from './runtimeGateFields'
import type { RuntimeGateScreenState } from './runtimeGateState'

export type { RuntimeGateSidebarMode }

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
      readonly stateKind: RuntimeGateState['kind'] | 'loading' | 'unavailable'
    }

export function runtimeGateScreenView(
  state: RuntimeGateScreenState,
): RuntimeGateScreenView {
  const { load, actionInFlight, retainedStatus, unknownBlocksRetry } = state
  if (load.kind === 'ready') return { kind: 'hidden' }
  const fields =
    load.kind === 'loading'
      ? loadingGateFields()
      : load.kind === 'unavailable'
        ? unavailableGateFields(load)
        : gateFields(load.state)
  const status = retainedStatus !== null ? retainedStatus : fields.status
  const statusIsFailure =
    retainedStatus !== null ? true : fields.statusIsFailure
  const retainedRetry =
    retainedStatus !== null && !unknownBlocksRetry && fields.action === null
  const action = retainedRetry ? 'retry_setup' : fields.action
  const actionLabel = retainedRetry
    ? RUNTIME_GATE_ACTION_RETRY_SETUP
    : fields.actionLabel
  const actionDisabled =
    actionInFlight ||
    unknownBlocksRetry ||
    (action !== null && load.kind === 'loading')
  return {
    kind: 'gate',
    topbar: RUNTIME_GATE_TOPBAR,
    title: fields.title,
    body: fields.body,
    status,
    statusIsFailure,
    actionLabel,
    action,
    actionDisabled,
    sidebarMode: fields.sidebarMode,
    stateKind: fields.stateKind,
  }
}

/** Ephemeral StatusRegion announce text for a gate transition (not loadingNote). */
export function runtimeGateAnnounceText(
  view: RuntimeGateScreenView,
): string | null {
  if (view.kind !== 'gate') return null
  if (view.status !== null) return view.status
  return `${view.title}. ${view.body}`
}

export function runtimeGateAnnounceKey(
  view: RuntimeGateScreenView,
): string | null {
  if (view.kind !== 'gate') return null
  return [
    view.stateKind,
    view.title,
    view.body,
    view.status ?? '',
    view.actionLabel ?? '',
  ].join('\0')
}
