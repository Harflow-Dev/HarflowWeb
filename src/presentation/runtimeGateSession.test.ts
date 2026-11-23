import { describe, expect, it } from 'vitest'
import {
  createLoadRuntimeGateUseCase,
  createPerformRuntimeGateActionUseCase,
} from '../application'
import type { RuntimeGateActionOutcome, RuntimeGateLoad } from '../model'
import {
  flushMicrotasks,
  noopObservation,
  stubEnginePort,
} from '../test/stubEnginePort'
import { RuntimeGateSession } from './runtimeGateSession'

describe('RuntimeGateSession actions', () => {
  it('runs Install explicitly, disables while in flight, and retains failure', async () => {
    let resolveHeld: ((o: RuntimeGateActionOutcome) => void) | null = null
    let actionCount = 0
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate')
      },
      performRuntimeGateAction() {
        actionCount += 1
        return new Promise((resolve) => {
          resolveHeld = resolve
        })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    expect(session.getState().load.kind).toBe('gate')

    session.runAction('install')
    session.runAction('install')
    expect(actionCount).toBe(1)
    expect(session.getState().actionInFlight).toBe(true)

    push?.({
      kind: 'gate',
      state: {
        kind: 'failed',
        message: 'Package verification failed. No replacement was activated.',
      },
    })
    resolveHeld?.({
      kind: 'failed',
      message: 'Package verification failed. No replacement was activated.',
    })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().load).toEqual({
      kind: 'gate',
      state: {
        kind: 'failed',
        message: 'Package verification failed. No replacement was activated.',
      },
    })
  })

  it('keeps the runtime qualified after a listing failure', async () => {
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({
            kind: 'gate',
            state: { kind: 'listing', phase: 'pending', message: null },
          }),
        )
        return noopObservation('gate-listing')
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    push?.({
      kind: 'gate',
      state: {
        kind: 'listing',
        phase: 'failed',
        message: 'The public task listing is unavailable.',
      },
    })
    const load = session.getState().load
    expect(load.kind).toBe('gate')
    if (load.kind !== 'gate') throw new Error('gate')
    expect(load.state.kind).toBe('listing')
    if (load.state.kind !== 'listing') throw new Error('listing')
    expect(load.state.phase).toBe('failed')
  })

  it('ignores actions that the current gate does not offer', async () => {
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'checking' } }),
        )
        return noopObservation('gate-checking')
      },
      performRuntimeGateAction() {
        actionCount += 1
        return Promise.resolve({ kind: 'accepted' })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    expect(actionCount).toBe(0)
    expect(session.getState().actionInFlight).toBe(false)
  })
})
