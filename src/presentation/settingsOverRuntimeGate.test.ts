import { describe, expect, it } from 'vitest'
import type { RuntimeGateLoad, RuntimeGateState } from '../model'
import { initialRuntimeGateState, type RuntimeGateScreenState } from './runtimeGateState'
import {
  runtimeFactForGate,
  runtimeGateKeepsNavigation,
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

  it('keeps Settings closed where no row is approved', () => {
    const closed: RuntimeGateScreenState[] = [
      confirmed({ kind: 'ready' }),
      confirmed({ kind: 'unavailable', message: 'Unknown' }),
      gate({ kind: 'contract_refused', message: 'x' }),
      gate({ kind: 'capability_missing', message: 'x', code: 'c' }),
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

  it('maps updating and update failed to their approved rows with both versions', () => {
    const versions = { installedVersion: '0.0.7', requiredVersion: '0.0.8' }
    expect(runtimeFactForGate(gate({ kind: 'updating', ...versions }))).toEqual({
      kind: 'updating',
      ...versions,
    })
    expect(
      runtimeFactForGate(gate({ kind: 'update_failed', ...versions, message: 'No.' })),
    ).toEqual({ kind: 'update_failed', ...versions, message: 'No.' })
  })

  it('gives updating no row action and update failed the gate Retry', () => {
    const versions = { installedVersion: '0.0.7', requiredVersion: '0.0.8' }
    const updating = settingsOverRuntimeGateView(gate({ kind: 'updating', ...versions }))
    expect(updating?.runtimeAction).toBeNull()
    expect(updating?.storeWaiting).toBe(false)
    const failed = settingsOverRuntimeGateView(
      gate({ kind: 'update_failed', ...versions, message: 'No.' }),
    )
    expect(failed?.runtimeAction).toEqual({ action: 'retry_setup', disabled: false })
    expect(failed?.storeWaiting).toBe(false)
  })

  it('maps both listing phases to the ready row with no action and a waiting store', () => {
    for (const listing of [
      gate({ kind: 'listing', phase: 'pending', message: null }),
      gate({ kind: 'listing', phase: 'failed', message: 'Listing failed.' }),
    ]) {
      expect(runtimeFactForGate(listing)).toEqual({ kind: 'ready', version: null })
      const view = settingsOverRuntimeGateView(listing)
      expect(view?.runtimeAction).toBeNull()
      expect(view?.storeWaiting).toBe(true)
    }
  })

  it('says which gates keep their navigation as the way back', () => {
    const versions = { installedVersion: '0.0.7', requiredVersion: '0.0.8' }
    expect(runtimeGateKeepsNavigation(gate({ kind: 'updating', ...versions }))).toBe(true)
    expect(
      runtimeGateKeepsNavigation(gate({ kind: 'update_failed', ...versions, message: 'x' })),
    ).toBe(true)
    expect(
      runtimeGateKeepsNavigation(gate({ kind: 'listing', phase: 'pending', message: null })),
    ).toBe(true)
    expect(runtimeGateKeepsNavigation(gate({ kind: 'install_required' }))).toBe(false)
    expect(runtimeGateKeepsNavigation(gate({ kind: 'checking' }))).toBe(false)
  })
})
