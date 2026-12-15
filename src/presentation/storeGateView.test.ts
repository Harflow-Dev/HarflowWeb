import { describe, expect, it } from 'vitest'
import type { TaskStoreLoad } from '../model'
import { initialRuntimeGateState } from './runtimeGateState'
import {
  storeGateAnnounceKey,
  storeGateAnnounceText,
  storeGateChrome,
  storeGateScreenView,
} from './storeGateView'
import { initialTaskStoreState, type TaskStoreScreenState } from './taskStoreState'

const incompatible: TaskStoreLoad = {
  kind: 'ready',
  fact: {
    kind: 'incompatible',
    message: 'Unsupported state root: foreign store marker',
    stateRoot: '/tmp/state',
    reason: 'foreign_store',
  },
}

function storeWithRefusal(): TaskStoreScreenState {
  if (incompatible.kind !== 'ready') throw new Error('expected ready')
  const fact = incompatible.fact
  if (fact.kind !== 'incompatible') throw new Error('expected incompatible')
  return {
    load: incompatible,
    retainedRefusal: fact,
    inspectInFlight: false,
  }
}

describe('storeGateChrome', () => {
  it('keeps Settings enabled under the store gate without overlay', () => {
    const chrome = storeGateChrome(
      { ...initialRuntimeGateState(), load: { kind: 'ready' }, observationConfirmed: true },
      storeWithRefusal(),
      false,
      false,
    )
    expect(chrome.storeGate.kind).toBe('gate')
    expect(chrome.navigationDisabled).toBe(true)
    expect(chrome.settingsNavigationDisabled).toBe(false)
    expect(chrome.attentionVisible).toBe(true)
  })

  it('keeps Settings enabled under a runtime gate with an approved row', () => {
    const chrome = storeGateChrome(
      {
        ...initialRuntimeGateState(),
        load: {
          kind: 'gate',
          state: { kind: 'install_required' },
        },
        observationConfirmed: true,
      },
      initialTaskStoreState(),
      false,
      true,
    )
    expect(chrome.settingsNavigationDisabled).toBe(false)
    expect(chrome.navigationDisabled).toBe(true)
    expect(chrome.backToRuntimeSetup).toBe(false)
  })

  it('shows the way back while Settings is open over a runtime gate', () => {
    const chrome = storeGateChrome(
      {
        ...initialRuntimeGateState(),
        load: { kind: 'gate', state: { kind: 'installing' } },
        observationConfirmed: true,
      },
      initialTaskStoreState(),
      true,
      true,
    )
    expect(chrome.backToRuntimeSetup).toBe(true)
    expect(chrome.navigationDisabled).toBe(true)
  })

  it('uses the navigation as the way back over gates that keep it', () => {
    const chrome = storeGateChrome(
      {
        ...initialRuntimeGateState(),
        load: {
          kind: 'gate',
          state: {
            kind: 'update_failed',
            installedVersion: '0.0.7',
            requiredVersion: '0.0.8',
            message: 'fail',
          },
        },
        observationConfirmed: true,
      },
      initialTaskStoreState(),
      true,
      true,
    )
    expect(chrome.settingsNavigationDisabled).toBe(false)
    expect(chrome.backToRuntimeSetup).toBe(false)
    expect(chrome.navigationDisabled).toBe(false)
    const closed = storeGateChrome(
      {
        ...initialRuntimeGateState(),
        load: { kind: 'gate', state: { kind: 'listing', phase: 'pending', message: null } },
        observationConfirmed: true,
      },
      initialTaskStoreState(),
      false,
      true,
    )
    expect(closed.settingsNavigationDisabled).toBe(false)
    expect(closed.navigationDisabled).toBe(true)
  })

  it('disables Settings under a deferred runtime gate', () => {
    const chrome = storeGateChrome(
      {
        ...initialRuntimeGateState(),
        load: {
          kind: 'gate',
          state: { kind: 'contract_refused', message: 'Refused' },
        },
        observationConfirmed: true,
      },
      initialTaskStoreState(),
      false,
      true,
    )
    expect(chrome.settingsNavigationDisabled).toBe(true)
  })

  it('drops nav disabled while settingsOverGate', () => {
    const chrome = storeGateChrome(
      { ...initialRuntimeGateState(), load: { kind: 'ready' }, observationConfirmed: true },
      storeWithRefusal(),
      true,
      false,
    )
    expect(chrome.navigationDisabled).toBe(false)
    expect(chrome.settingsNavigationDisabled).toBe(false)
  })
})

describe('storeGate announce', () => {
  it('keys on gate kind and title only, so inspecting does not re-announce', () => {
    const view = storeGateScreenView(storeWithRefusal())
    expect(storeGateAnnounceText(view)).toContain('Task store needs attention')
    const key = storeGateAnnounceKey(view)
    expect(key).toContain('Task store needs attention')
    const inspecting = storeGateScreenView({
      ...storeWithRefusal(),
      load: { kind: 'ready', fact: { kind: 'inspecting' } },
      inspectInFlight: true,
    })
    expect(storeGateAnnounceKey(inspecting)).toBe(key)
  })
})
