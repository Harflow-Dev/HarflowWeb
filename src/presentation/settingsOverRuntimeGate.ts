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
 * Settings over a runtime gate (Design `461e10c`, drawing `1b40c25`,
 * decision record v2/docs/decisions/settings-over-runtime-gate.md).
 *
 * The Harflow runtime row comes from the gate state alone: nothing reads
 * from or acts on the runtime behind the gate. Only gates with an approved
 * Settings row and the gate sidebar open Settings:
 * checking (and the unconfirmed start), install required, held task link
 * (the install-required gate plus a status line), update required,
 * installing and setup failed. Contract refused and capability missing stay
 * deferred (owner answer (c)); unavailable has no drawn row; listing,
 * updating and update failed keep their navigation and carry no runtime
 * versions for the approved rows, so Settings stays unreachable there.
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
    case 'listing':
    case 'updating':
    case 'update_failed':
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
  /** The gate's own action for the row button; null when the gate has none. */
  readonly runtimeAction: SettingsRuntimeRowAction | null
}

export function settingsOverRuntimeGateView(
  state: RuntimeGateScreenState,
): SettingsOverRuntimeGateView | null {
  const runtime = runtimeFactForGate(state)
  if (runtime === null) return null
  const view = runtimeGateScreenView(state)
  const runtimeAction =
    view.kind === 'gate' && view.action !== null
      ? { action: view.action, disabled: view.actionDisabled }
      : null
  return {
    general: { kind: 'ready', observation: { runtime } },
    taskStore: { kind: 'ready', fact: { kind: 'unknown' } },
    runtimeAction,
  }
}
