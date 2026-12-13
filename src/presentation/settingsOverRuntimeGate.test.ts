import { describe, expect, it } from 'vitest'
import type { RuntimeGateLoad, RuntimeGateState } from '../model'
import { initialRuntimeGateState, type RuntimeGateScreenState } from './runtimeGateState'
import {
  runtimeFactForGate,
  settingsOpensOverRuntimeGate,
  settingsOverRuntimeGateView,
} from './settingsOverRuntimeGate'
import { asTaskId } from '../model'

function confirmed(load: RuntimeGateLoad): RuntimeGateScreenState {
  return { ...initialRuntimeGateState(), load, observationConfirmed: true }
}

function gate(state: RuntimeGateState): RuntimeGateScreenState {
  return confirmed({ kind: 'gate', state })
}

describe('settingsOverRuntimeGate (Design 461e10c)', () => {
  it('maps the approved gates to their Settings rows', () => {
    expect(runtimeFactForGate(gate({ kind: 'checking' }))).toEqual({ kind: 'checking' })
    expect(runtimeFactForGate(gate({ kind: 'install_required' }))).toEqual({
      kind: 'install_required',
      requiredVersion: null,
    })
    expect(
      runtimeFactForGate(
        gate({ kind: 'deep_link_held', heldTaskId: asTaskId('held') }),
      ),
    ).toEqual({ kind: 'install_required', requiredVersion: null })
    expect(
      runtimeFactForGate(
        gate({ kind: 'update_required', installedVersion: '0.0.7', requiredVersion: '0.0.8' }),
      ),
    ).toEqual({ kind: 'update_required', installedVersion: '0.0.7', requiredVersion: '0.0.8' })
    expect(runtimeFactForGate(gate({ kind: 'installing' }))).toEqual({ kind: 'installing' })
    expect(runtimeFactForGate(gate({ kind: 'failed', message: 'No.' }))).toEqual({
      kind: 'failed',
      message: 'No.',
    })
  })

  it('treats the unconfirmed start as checking', () => {
    expect(runtimeFactForGate(initialRuntimeGateState())).toEqual({ kind: 'checking' })
  })

  it('keeps Settings closed where no row is approved or versions are missing', () => {
    const closed: RuntimeGateScreenState[] = [
      confirmed({ kind: 'ready' }),
      confirmed({ kind: 'unavailable', message: 'Unknown' }),
      gate({ kind: 'contract_refused', message: 'x' }),
      gate({ kind: 'capability_missing', message: 'x', code: 'c' }),
      gate({ kind: 'listing', phase: 'pending', message: null }),
      gate({ kind: 'updating' }),
      gate({ kind: 'update_failed', message: 'x' }),
    ]
    for (const state of closed) {
      expect(settingsOpensOverRuntimeGate(state)).toBe(false)
      expect(settingsOverRuntimeGateView(state)).toBeNull()
    }
  })

  it('gives the row the gate action and its disabled state', () => {
    const view = settingsOverRuntimeGateView(gate({ kind: 'install_required' }))
    expect(view?.runtimeAction).toEqual({ action: 'install', disabled: false })
    expect(view?.taskStore).toEqual({ kind: 'ready', fact: { kind: 'unknown' } })
    const busy = settingsOverRuntimeGateView({
      ...gate({ kind: 'install_required' }),
      actionInFlight: true,
    })
    expect(busy?.runtimeAction?.disabled).toBe(true)
  })
})
