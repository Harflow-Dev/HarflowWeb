import type {
  RuntimeFact,
  RuntimeGateAction,
  SettingsGeneralLoad,
  TaskStoreLoad,
} from '../model'
import { runtimeGateBlocksWork } from './appSessionRuntimeGate'
import type { RuntimeGateScreenState } from './runtimeGateState'
import { runtimeGateScreenView } from './runtimeGateView'

/**
 * The gate keeps the gate sidebar (the setup line in place of the
 * navigation), so "Back to runtime setup" is the way back. Gates that keep
 * their navigation (listing, updating, update failed) use it instead.
 */
export function runtimeGateKeepsNavigation(
  state: RuntimeGateScreenState,
): boolean {
  const view = runtimeGateScreenView(state)
  return view.kind === 'gate' && view.sidebarMode !== 'gate_line'
}

/**
 * Settings over a runtime gate (Design `461e10c`, drawing `1b40c25`,
 * decision record v2/docs/decisions/settings-over-runtime-gate.md).
 *
 * The Harflow runtime row comes from the gate state alone: nothing reads
 * from or acts on the runtime behind the gate. Only gates with an approved
 * Settings row and the gate sidebar open Settings:
 * checking (and the unconfirmed start), install required, held task link
 * (the install-required gate plus a status line), update required,
 * installing and setup failed. Contract refused and capability missing stay
 * deferred (owner answer (c)); unavailable has no drawn row.
 *
 * Updating, update failed and listing keep their navigation, which is the
 * way back (decision record, "Decisions in the drawing"): updating and update
 * failed use the approved `settings/runtime-updating` and
 * `runtime-update-failed` rows; listing keeps a ready runtime and uses the
 * approved ready row of `settings/general`.
 */
export function runtimeFactForGate(
  state: RuntimeGateScreenState,
): RuntimeFact | null {
  if (!runtimeGateBlocksWork(state)) return null
  const { load } = state
  if (load.kind === 'loading' || load.kind === 'ready') {
    return { kind: 'checking' }
  }
  if (load.kind === 'unavailable') return null
  const gate = load.state
  switch (gate.kind) {
    case 'checking':
      return { kind: 'checking' }
    case 'install_required':
    case 'deep_link_held':
      return { kind: 'install_required', requiredVersion: null }
    case 'update_required':
      return {
        kind: 'update_required',
        installedVersion: gate.installedVersion,
        requiredVersion: gate.requiredVersion,
      }
    case 'installing':
      return { kind: 'installing' }
    case 'failed':
      return { kind: 'failed', message: gate.message }
    case 'updating':
      return {
        kind: 'updating',
        installedVersion: gate.installedVersion,
        requiredVersion: gate.requiredVersion,
      }
    case 'update_failed':
      return {
        kind: 'update_failed',
        installedVersion: gate.installedVersion,
        requiredVersion: gate.requiredVersion,
        message: gate.message,
      }
    case 'listing':
      return { kind: 'ready', version: null }
    case 'contract_refused':
    case 'capability_missing':
      return null
  }
}

/** A runtime gate shows and Settings may open over it. */
export function settingsOpensOverRuntimeGate(
  state: RuntimeGateScreenState,
): boolean {
  return runtimeFactForGate(state) !== null
}

export type SettingsRuntimeRowAction = {
  readonly action: RuntimeGateAction | 'recheck'
  readonly disabled: boolean
}

export type SettingsOverRuntimeGateView = {
  readonly general: SettingsGeneralLoad
  /**
   * The store is not read behind a runtime gate. Any fact gives the disabled
   * waiting row under a non-ready runtime; unknown says nothing was read.
   */
  readonly taskStore: TaskStoreLoad
  /**
   * The gate's own action for the row button; null when the gate has none
   * or the row has no button (the ready row under the listing gate).
   */
  readonly runtimeAction: SettingsRuntimeRowAction | null
  /**
   * The store row is the disabled waiting row even though the runtime row is
   * ready: under the listing gate the store is not read.
   */
  readonly storeWaiting: boolean
}

export function settingsOverRuntimeGateView(
  state: RuntimeGateScreenState,
): SettingsOverRuntimeGateView | null {
  const runtime = runtimeFactForGate(state)
  if (runtime === null) return null
  const view = runtimeGateScreenView(state)
  const rowHasButton = runtime.kind !== 'ready'
  const runtimeAction =
    rowHasButton && view.kind === 'gate' && view.action !== null
      ? { action: view.action, disabled: view.actionDisabled }
      : null
  return {
    general: { kind: 'ready', observation: { runtime, notifications: null } },
    taskStore: { kind: 'ready', fact: { kind: 'unknown' } },
    runtimeAction,
    storeWaiting: runtime.kind === 'ready',
  }
}
