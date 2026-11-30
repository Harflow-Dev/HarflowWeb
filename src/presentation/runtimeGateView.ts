import type { RuntimeGateAction, RuntimeGateState } from '../model'
import { RUNTIME_GATE_TOPBAR } from './runtimeGateCopy'
import {
  gateFields,
  loadingGateFields,
  unavailableGateFields,
  type RuntimeGateSidebarMode,
} from './runtimeGateFields'
import type { RuntimeGateDetailRow } from './runtimeGateFieldsShared'
import type { RuntimeGateScreenState } from './runtimeGateState'
import { stripCodeSpanMarks } from './splitCodeSpans'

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
      readonly action: RuntimeGateAction | 'recheck' | null
      readonly actionDisabled: boolean
      readonly sidebarMode: RuntimeGateSidebarMode
      readonly stateKind: RuntimeGateState['kind'] | 'loading' | 'unavailable'
      readonly rows: readonly RuntimeGateDetailRow[]
      readonly engineStyle: boolean
      /** Carried for announce-key freshness after recheck. */
      readonly recheckGeneration: number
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
  // Retained failures keep the state's own action only (unavailable / failed /
  // update_failed / listing-failed). Never inject Retry into progress states.
  const action = fields.action
  const actionLabel = fields.actionLabel
  const observationOnlyAction = action === 'recheck' ||
    (load.kind === 'unavailable' && action === 'retry_setup')
  const actionDisabled =
    !state.observationConfirmed ||
    actionInFlight ||
    (unknownBlocksRetry && !observationOnlyAction) ||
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
    rows: fields.rows,
    engineStyle: fields.engineStyle,
    recheckGeneration: state.recheckGeneration,
  }
}

/** Ephemeral StatusRegion announce text for a gate transition (not loadingNote). */
export function runtimeGateAnnounceText(
  view: RuntimeGateScreenView,
): string | null {
  if (view.kind !== 'gate') return null
  if (view.status !== null) return stripCodeSpanMarks(view.status)
  return stripCodeSpanMarks(`${view.title}. ${view.body}`)
}

export function runtimeGateAnnounceKey(
  view: RuntimeGateScreenView,
): string | null {
  if (view.kind !== 'gate') return null
  const parts = [
    view.stateKind,
    view.title,
    view.body,
    view.status ?? '',
    view.actionLabel ?? '',
  ]
  if (
    view.stateKind === 'contract_refused' ||
    view.stateKind === 'capability_missing'
  ) {
    parts.push(String(view.recheckGeneration))
  }
  return parts.join('\0')
}
