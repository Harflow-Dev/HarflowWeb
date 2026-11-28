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

describe('RuntimeGateSession', () => {
  it('starts loading and never defaults to ready before observation', () => {
    const port = stubEnginePort({
      observeRuntimeGate() {
        return noopObservation('gate-held')
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    expect(session.getState().load.kind).toBe('loading')
    expect(session.getState().observationConfirmed).toBe(false)
  })

  it('runs Install explicitly, disables while in flight, and retains failure from the action outcome', async () => {
    let resolveHeld: ((o: RuntimeGateActionOutcome) => void) | null = null
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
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

    resolveHeld?.({
      kind: 'failed',
      message: 'Package verification failed. No replacement was activated.',
    })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().retainedStatus).toBe(
      'Package verification failed. No replacement was activated.',
    )
    expect(session.getState().unknownBlocksRetry).toBe(false)
  })

  it('keeps action identity through installing progress then retains a failed outcome', async () => {
    let resolveHeld: ((o: RuntimeGateActionOutcome) => void) | null = null
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-progress-fail')
      },
      performRuntimeGateAction() {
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
    session.runAction('install')
    push?.({ kind: 'gate', state: { kind: 'installing' } })
    expect(session.getState().actionInFlight).toBe(true)
    resolveHeld?.({ kind: 'failed', message: 'disk full' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().retainedStatus).toBe('disk full')
    expect(session.getState().unknownBlocksRetry).toBe(false)
  })

  it('maps a rejected action after progress to unknown', async () => {
    let rejectHeld: ((reason?: unknown) => void) | null = null
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-progress-reject')
      },
      performRuntimeGateAction() {
        return new Promise((_resolve, reject) => {
          rejectHeld = reject
        })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    push?.({ kind: 'gate', state: { kind: 'installing' } })
    rejectHeld?.(new Error('boom'))
    await flushMicrotasks()
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe(
      'Runtime gate action failed unexpectedly.',
    )
  })

  it('keeps Install disabled across a same-state republish during a held action', async () => {
    let resolveHeld: ((o: RuntimeGateActionOutcome) => void) | null = null
    let actionCount = 0
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-same')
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
    session.runAction('install')
    expect(session.getState().actionInFlight).toBe(true)
    push?.({ kind: 'gate', state: { kind: 'install_required' } })
    expect(session.getState().actionInFlight).toBe(true)
    session.runAction('install')
    expect(actionCount).toBe(1)
    resolveHeld?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(true)
    push?.({ kind: 'gate', state: { kind: 'installing' } })
    expect(session.getState().actionInFlight).toBe(true)
    push?.({ kind: 'ready' })
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('after accepted keeps the action in flight until observation moves on', async () => {
    let resolveHeld: ((o: RuntimeGateActionOutcome) => void) | null = null
    let actionCount = 0
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-accepted-hold')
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
    session.runAction('install')
    push?.({ kind: 'gate', state: { kind: 'installing' } })
    resolveHeld?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(true)
    session.runAction('install')
    expect(actionCount).toBe(1)
    push?.({ kind: 'ready' })
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('shows a failed outcome message from the action', async () => {
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-fail')
      },
      performRuntimeGateAction() {
        return Promise.resolve({
          kind: 'failed',
          message: 'Install did not finish.',
        })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    await flushMicrotasks()
    expect(session.getState().retainedStatus).toBe('Install did not finish.')
    expect(session.getState().unknownBlocksRetry).toBe(false)
  })

  it('keeps unknown lock across a same-state republish and clears it only when the gate state changes', async () => {
    let push: ((load: RuntimeGateLoad) => void) | null = null
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-unknown')
      },
      performRuntimeGateAction() {
        actionCount += 1
        return Promise.resolve({
          kind: 'unknown',
          message: 'Outcome unclear.',
        })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    await flushMicrotasks()
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Outcome unclear.')
    session.runAction('install')
    expect(actionCount).toBe(1)
    push?.({ kind: 'gate', state: { kind: 'install_required' } })
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Outcome unclear.')
    push?.({ kind: 'gate', state: { kind: 'failed', message: 'moved' } })
    expect(session.getState().unknownBlocksRetry).toBe(false)
    expect(session.getState().retainedStatus).toBeNull()
    session.runAction('retry_setup')
    expect(actionCount).toBe(2)
  })

  it('keeps a failure message across a heartbeat republish', async () => {
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-heartbeat')
      },
      performRuntimeGateAction() {
        return Promise.resolve({
          kind: 'failed',
          message: 'disk full',
        })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    await flushMicrotasks()
    expect(session.getState().retainedStatus).toBe('disk full')
    push?.({ kind: 'gate', state: { kind: 'install_required' } })
    expect(session.getState().retainedStatus).toBe('disk full')
  })

  it('treats a rejected action promise as unknown', async () => {
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-reject')
      },
      performRuntimeGateAction() {
        return Promise.reject(new Error('boom'))
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    await flushMicrotasks()
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe(
      'Runtime gate action failed unexpectedly.',
    )
  })

  it('does not let a late old action clear a newer lock', async () => {
    const resolves: Array<(o: RuntimeGateActionOutcome) => void> = []
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-late')
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => {
          resolves.push(resolve)
        })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    expect(resolves.length).toBe(1)
    push?.({ kind: 'gate', state: { kind: 'failed', message: 'first' } })
    expect(session.getState().actionInFlight).toBe(false)
    session.runAction('retry_setup')
    expect(resolves.length).toBe(2)
    expect(session.getState().actionInFlight).toBe(true)
    resolves[0]?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(true)
    resolves[1]?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(true)
    push?.({ kind: 'gate', state: { kind: 'installing' } })
    expect(session.getState().actionInFlight).toBe(true)
    push?.({ kind: 'ready' })
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('blocks work after restart until the first observation is confirmed', async () => {
    let push: ((load: RuntimeGateLoad) => void) | null = null
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        push = onUpdate
        queueMicrotask(() => onUpdate({ kind: 'ready' }))
        return noopObservation('gate-restart')
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    expect(session.getState().load.kind).toBe('ready')
    expect(session.getState().observationConfirmed).toBe(true)
    session.dispose()
    session.start()
    expect(session.getState().load.kind).toBe('ready')
    expect(session.getState().observationConfirmed).toBe(false)
    await flushMicrotasks()
    expect(session.getState().observationConfirmed).toBe(true)
    expect(push).not.toBeNull()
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
