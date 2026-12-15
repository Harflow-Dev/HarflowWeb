import { describe, expect, it } from 'vitest'
import { asTaskId, type RuntimeGateLoad, type TaskStoreFact } from '../model'
import {
  runtimeGateAllowsSidebarListing,
  runtimeGateBlocksWork,
} from './appSessionRuntimeGate'
import {
  allowsSidebarRetry,
  routeWorkBlocked,
  settingsBlocked,
} from './appSessionGatePolicy'
import {
  storeAttentionShows,
  storeAttentionShowsForFact,
  storeGateShows,
} from './storeGate'
import {
  initialRuntimeGateState,
  type RuntimeGateScreenState,
} from './runtimeGateState'
import {
  initialTaskStoreState,
  type TaskStoreScreenState,
} from './taskStoreState'

function runtimeReady(): RuntimeGateScreenState {
  return {
    ...initialRuntimeGateState(),
    load: { kind: 'ready' },
    observationConfirmed: true,
  }
}

function runtimeFor(load: RuntimeGateLoad): RuntimeGateScreenState {
  return {
    ...initialRuntimeGateState(),
    load,
    observationConfirmed: true,
  }
}

function storeWith(
  partial: Partial<TaskStoreScreenState>,
): TaskStoreScreenState {
  return { ...initialTaskStoreState(), ...partial }
}

const incompatible: Extract<TaskStoreFact, { kind: 'incompatible' }> = {
  kind: 'incompatible',
  message: 'bad',
  stateRoot: '/state',
  reason: 'foreign_store',
}

const interrupted: Extract<TaskStoreFact, { kind: 'interrupted' }> = {
  kind: 'interrupted',
  message: 'paused',
  stateRoot: '/state',
  reason: 'recovery_interrupted',
  backupPath: '/backup',
  recoveryOperation: 'op',
  phase: 'copying',
}

const GATE_KINDS: RuntimeGateLoad[] = [
  { kind: 'loading' },
  { kind: 'unavailable', message: 'down' },
  { kind: 'gate', state: { kind: 'checking' } },
  { kind: 'gate', state: { kind: 'install_required' } },
  { kind: 'gate', state: { kind: 'installing' } },
  {
    kind: 'gate',
    state: {
      kind: 'update_required',
      installedVersion: '0.0.7',
      requiredVersion: '0.0.8',
    },
  },
  { kind: 'gate', state: { kind: 'updating', installedVersion: '0.0.7', requiredVersion: '0.0.8' } },
  { kind: 'gate', state: { kind: 'update_failed', installedVersion: '0.0.7', requiredVersion: '0.0.8', message: 'fail' } },
  { kind: 'gate', state: { kind: 'failed', message: 'fail' } },
  {
    kind: 'gate',
    state: { kind: 'listing', phase: 'pending', message: null },
  },
  {
    kind: 'gate',
    state: { kind: 'listing', phase: 'failed', message: 'list fail' },
  },
  {
    kind: 'gate',
    state: { kind: 'deep_link_held', heldTaskId: asTaskId('t1') },
  },
  {
    kind: 'gate',
    state: { kind: 'contract_refused', message: 'contract' },
  },
  {
    kind: 'gate',
    state: {
      kind: 'capability_missing',
      message: 'cap',
      code: 'missing_capability',
    },
  },
]

describe('storeGate precedence', () => {
  it('hides store gate and attention for every non-ready runtime load', () => {
    const store = storeWith({
      load: { kind: 'ready', fact: incompatible },
      retainedRefusal: incompatible,
    })
    for (const load of GATE_KINDS) {
      const runtime = runtimeFor(load)
      expect(storeGateShows(runtime, store)).toBe(false)
      expect(storeAttentionShows(runtime, store)).toBe(false)
    }
  })

  it('hides store gate while TaskStoreLoad is loading under ready runtime', () => {
    expect(
      storeGateShows(
        runtimeReady(),
        storeWith({ load: { kind: 'loading' }, retainedRefusal: null }),
      ),
    ).toBe(false)
  })
})

describe('storeGate sticky and attention', () => {
  it('shows for incompatible/interrupted and sticky inspecting/inspect_failed', () => {
    const runtime = runtimeReady()
    expect(
      storeGateShows(
        runtime,
        storeWith({
          load: { kind: 'ready', fact: incompatible },
          retainedRefusal: incompatible,
        }),
      ),
    ).toBe(true)
    expect(
      storeGateShows(
        runtime,
        storeWith({
          load: { kind: 'ready', fact: { kind: 'inspecting' } },
          retainedRefusal: incompatible,
        }),
      ),
    ).toBe(true)
    expect(
      storeGateShows(
        runtime,
        storeWith({
          load: {
            kind: 'ready',
            fact: { kind: 'inspect_failed', message: 'x' },
          },
          retainedRefusal: interrupted,
        }),
      ),
    ).toBe(true)
  })

  it('clears on compatible and missing', () => {
    expect(
      storeGateShows(
        runtimeReady(),
        storeWith({
          load: { kind: 'ready', fact: { kind: 'compatible' } },
          retainedRefusal: null,
        }),
      ),
    ).toBe(false)
    expect(
      storeGateShows(
        runtimeReady(),
        storeWith({
          load: {
            kind: 'ready',
            fact: {
              kind: 'missing',
              message: 'm',
              stateRoot: '/s',
              reason: 'r',
            },
          },
          retainedRefusal: null,
        }),
      ),
    ).toBe(false)
  })

  it('attention for every fact kind', () => {
    const facts: TaskStoreFact[] = [
      { kind: 'compatible' },
      { kind: 'unknown' },
      { kind: 'inspecting' },
      {
        kind: 'missing',
        message: 'm',
        stateRoot: '/s',
        reason: 'r',
      },
      incompatible,
      interrupted,
      { kind: 'inspect_failed', message: 'x' },
    ]
    expect(storeAttentionShowsForFact(facts[0]!)).toBe(false)
    expect(storeAttentionShowsForFact(facts[1]!)).toBe(false)
    expect(storeAttentionShowsForFact(facts[2]!)).toBe(true)
    expect(storeAttentionShowsForFact(facts[3]!)).toBe(false)
    expect(storeAttentionShowsForFact(facts[4]!)).toBe(true)
    expect(storeAttentionShowsForFact(facts[5]!)).toBe(true)
    expect(storeAttentionShowsForFact(facts[6]!)).toBe(true)
  })
})

describe('combined gate policy', () => {
  it('routeWorkBlocked includes store gate; settingsBlocked is runtime only', () => {
    const runtime = runtimeReady()
    const store = storeWith({
      load: { kind: 'ready', fact: incompatible },
      retainedRefusal: incompatible,
    })
    expect(routeWorkBlocked({ runtime, store })).toBe(true)
    expect(settingsBlocked({ runtime, store })).toBe(false)
    expect(allowsSidebarRetry({ runtime, store })).toBe(true)
  })

  it('allows sidebar retry under update_failed listing', () => {
    const runtime = runtimeFor({
      kind: 'gate',
      state: { kind: 'update_failed', installedVersion: '0.0.7', requiredVersion: '0.0.8', message: 'fail' },
    })
    expect(runtimeGateBlocksWork(runtime)).toBe(true)
    expect(runtimeGateAllowsSidebarListing(runtime.load)).toBe(true)
    expect(
      allowsSidebarRetry({ runtime, store: initialTaskStoreState() }),
    ).toBe(true)
  })
})
