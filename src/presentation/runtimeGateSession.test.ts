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
import {
  runtimeGateAnnounceKey,
  runtimeGateAnnounceText,
  runtimeGateScreenView,
} from './runtimeGateView'

type OutcomeBox = {
  resolve?: (o: RuntimeGateActionOutcome) => void
  reject?: (reason?: unknown) => void
}
type PushBox = { push?: (load: RuntimeGateLoad) => void }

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
    const held: OutcomeBox = {}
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
          held.resolve = resolve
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

    held.resolve?.({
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
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-progress-fail')
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => {
          held.resolve = resolve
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
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    expect(session.getState().actionInFlight).toBe(true)
    held.resolve?.({ kind: 'failed', message: 'disk full' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().retainedStatus).toBe('disk full')
    expect(session.getState().unknownBlocksRetry).toBe(false)
  })

  it('maps a rejected action after progress to unknown', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-progress-reject')
      },
      performRuntimeGateAction() {
        return new Promise((_resolve, reject) => {
          held.reject = reject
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
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    held.reject?.(new Error('boom'))
    await flushMicrotasks()
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe(
      'Runtime gate action failed unexpectedly.',
    )
  })

  it('keeps Install disabled across a same-state republish during a held action', async () => {
    const held: OutcomeBox = {}
    let actionCount = 0
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-same')
      },
      performRuntimeGateAction() {
        actionCount += 1
        return new Promise((resolve) => {
          held.resolve = resolve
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
    gate.push?.({ kind: 'gate', state: { kind: 'install_required' } })
    expect(session.getState().actionInFlight).toBe(true)
    session.runAction('install')
    expect(actionCount).toBe(1)
    held.resolve?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(true)
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    expect(session.getState().actionInFlight).toBe(true)
    gate.push?.({ kind: 'ready' })
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('after accepted keeps the action in flight until observation moves on', async () => {
    const held: OutcomeBox = {}
    let actionCount = 0
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-accepted-hold')
      },
      performRuntimeGateAction() {
        actionCount += 1
        return new Promise((resolve) => {
          held.resolve = resolve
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
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    held.resolve?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(true)
    session.runAction('install')
    expect(actionCount).toBe(1)
    gate.push?.({ kind: 'ready' })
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
    const gate: PushBox = {}
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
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
    gate.push?.({ kind: 'gate', state: { kind: 'install_required' } })
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Outcome unclear.')
    gate.push?.({ kind: 'gate', state: { kind: 'failed', message: 'moved' } })
    expect(session.getState().unknownBlocksRetry).toBe(false)
    expect(session.getState().retainedStatus).toBeNull()
    session.runAction('retry_setup')
    expect(actionCount).toBe(2)
  })

  it('keeps a failure message across a heartbeat republish', async () => {
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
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
    gate.push?.({ kind: 'gate', state: { kind: 'install_required' } })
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

  it('keeps one action in flight when a terminal observation arrives before settlement', async () => {
    const resolves: Array<(o: RuntimeGateActionOutcome) => void> = []
    const gate: PushBox = {}
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-late')
      },
      performRuntimeGateAction() {
        actionCount += 1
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
    gate.push?.({ kind: 'gate', state: { kind: 'failed', message: 'first' } })
    session.runAction('retry_setup')
    expect(resolves.length).toBe(1)
    expect(actionCount).toBe(1)
    expect(session.getState().actionInFlight).toBe(true)
    resolves[0]?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('keeps the action locked through inconclusive observations and a same-state heartbeat', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() => onUpdate({ kind: 'gate', state: { kind: 'install_required' } }))
        return noopObservation('gate-inconclusive')
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => { held.resolve = resolve })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    gate.push?.({ kind: 'loading' })
    expect(session.getState().actionInFlight).toBe(true)
    gate.push?.({ kind: 'unavailable', message: 'Observation unavailable.' })
    expect(session.getState().actionInFlight).toBe(true)
    gate.push?.({ kind: 'gate', state: { kind: 'install_required' } })
    expect(session.getState().actionInFlight).toBe(true)
    held.resolve?.({ kind: 'unknown', message: 'Outcome unclear.' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Outcome unclear.')
  })

  it('uses the latest confirmed state when a terminal observation regresses before settlement', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() => onUpdate({ kind: 'gate', state: { kind: 'install_required' } }))
        return noopObservation('gate-terminal-regression')
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => { held.resolve = resolve })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    gate.push?.({ kind: 'gate', state: { kind: 'failed', message: 'setup failed' } })
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    held.resolve?.({ kind: 'unknown', message: 'Outcome unclear.' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Outcome unclear.')
  })

  it('retains accepted work across a confirmed origin return after matching progress', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() => onUpdate({ kind: 'gate', state: { kind: 'install_required' } }))
        return noopObservation('gate-return-origin')
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => { held.resolve = resolve })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    gate.push?.({ kind: 'gate', state: { kind: 'install_required' } })
    expect(session.getState().actionInFlight).toBe(true)
    held.resolve?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('does not treat an origin return as proof when the action outcome is unknown', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() => onUpdate({ kind: 'gate', state: { kind: 'install_required' } }))
        return noopObservation('gate-origin-unknown')
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => { held.resolve = resolve })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    gate.push?.({ kind: 'gate', state: { kind: 'install_required' } })
    held.resolve?.({ kind: 'unknown', message: 'Outcome unclear.' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Outcome unclear.')
  })

  it('releases an accepted action when progress returns to its origin after settlement', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() => onUpdate({ kind: 'gate', state: { kind: 'install_required' } }))
        return noopObservation('gate-origin-after-accepted')
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => { held.resolve = resolve })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    held.resolve?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(true)
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    gate.push?.({ kind: 'gate', state: { kind: 'install_required' } })
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('keeps a pending action and blocks stale gate controls during an observation restart', async () => {
    const held: OutcomeBox = {}
    const gates: Array<(load: RuntimeGateLoad) => void> = []
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gates.push(onUpdate)
        queueMicrotask(() => onUpdate({ kind: 'gate', state: { kind: 'install_required' } }))
        return noopObservation('gate-pending-restart')
      },
      performRuntimeGateAction() {
        actionCount += 1
        return new Promise((resolve) => { held.resolve = resolve })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    session.start()
    expect(session.getState().observationConfirmed).toBe(false)
    expect(session.getState().actionInFlight).toBe(true)
    session.runAction('install')
    expect(actionCount).toBe(1)
    await flushMicrotasks()
    expect(session.getState().observationConfirmed).toBe(true)
    expect(session.getState().actionInFlight).toBe(true)
    held.resolve?.({ kind: 'failed', message: 'Install did not finish.' })
    await flushMicrotasks()
    expect(session.getState().retainedStatus).toBe('Install did not finish.')
    expect(gates).toHaveLength(2)
  })

  it('blocks work after restart until the first observation is confirmed', async () => {
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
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
    expect(gate.push).not.toBeUndefined()
  })

  it('keeps the runtime qualified after a listing failure', async () => {
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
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
    gate.push?.({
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

  it('keeps unknown lock across restart when the first answer is identical', async () => {
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-restart-unknown')
      },
      performRuntimeGateAction() {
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
    session.dispose()
    session.start()
    expect(session.getState().observationConfirmed).toBe(false)
    await flushMicrotasks()
    expect(session.getState().load.kind).toBe('gate')
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Outcome unclear.')
    session.runAction('install')
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('retains retry_listing failure through listing-pending progress', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({
            kind: 'gate',
            state: {
              kind: 'listing',
              phase: 'failed',
              message: 'The public task listing is unavailable.',
            },
          }),
        )
        return noopObservation('gate-listing-fail')
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => {
          held.resolve = resolve
        })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('retry_listing')
    expect(session.getState().actionInFlight).toBe(true)
    gate.push?.({
      kind: 'gate',
      state: { kind: 'listing', phase: 'pending', message: null },
    })
    expect(session.getState().actionInFlight).toBe(true)
    held.resolve?.({ kind: 'failed', message: 'Retry loading failed.' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().retainedStatus).toBe('Retry loading failed.')
    expect(session.getState().unknownBlocksRetry).toBe(false)
  })

  it('maps a rejected retry_listing after listing-pending to unknown', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({
            kind: 'gate',
            state: {
              kind: 'listing',
              phase: 'failed',
              message: 'The public task listing is unavailable.',
            },
          }),
        )
        return noopObservation('gate-listing-reject')
      },
      performRuntimeGateAction() {
        return new Promise((_resolve, reject) => {
          held.reject = reject
        })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('retry_listing')
    gate.push?.({
      kind: 'gate',
      state: { kind: 'listing', phase: 'pending', message: null },
    })
    expect(session.getState().actionInFlight).toBe(true)
    held.reject?.(new Error('boom'))
    await flushMicrotasks()
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe(
      'Runtime gate action failed unexpectedly.',
    )
  })

  it('does not allow retained retry_setup in progress states', async () => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation('gate-no-retained-retry')
      },
      performRuntimeGateAction() {
        actionCount += 1
        return new Promise((resolve) => {
          held.resolve = resolve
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
    gate.push?.({ kind: 'gate', state: { kind: 'installing' } })
    held.resolve?.({ kind: 'failed', message: 'disk full' })
    await flushMicrotasks()
    expect(session.getState().retainedStatus).toBe('disk full')
    expect(actionCount).toBe(1)
    session.runAction('retry_setup')
    expect(actionCount).toBe(1)
    expect(session.getState().actionInFlight).toBe(false)
  })

  it('recheck: Retry → checking → same refusal → Retry enabled; second Retry while pending ignored', async () => {
    const message =
      '`harflow-ctl` answered with contract version 2; this app understands version 1. Update the app or harflow so they match.'
    let observeCount = 0
    const gate: PushBox = {}
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        observeCount += 1
        gate.push = onUpdate
        queueMicrotask(() =>
          onUpdate({
            kind: 'gate',
            state: { kind: 'contract_refused', message },
          }),
        )
        return noopObservation(`gate-recheck-${observeCount}`)
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    expect(session.getState().load).toEqual({
      kind: 'gate',
      state: { kind: 'contract_refused', message },
    })
    expect(observeCount).toBe(1)

    session.recheck()
    expect(session.getState().load.kind).toBe('loading')
    expect(observeCount).toBe(2)
    session.recheck()
    expect(observeCount).toBe(2)

    await flushMicrotasks()
    expect(session.getState().load).toEqual({
      kind: 'gate',
      state: { kind: 'contract_refused', message },
    })
    const view = runtimeGateScreenView(session.getState())
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.action).toBe('recheck')
    expect(view.actionDisabled).toBe(false)
  })

  it('recheck is ignored when disposed, loading, or on the wrong gate', async () => {
    let observeCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        observeCount += 1
        queueMicrotask(() =>
          onUpdate({ kind: 'gate', state: { kind: 'install_required' } }),
        )
        return noopObservation(`gate-recheck-guard-${observeCount}`)
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    expect(observeCount).toBe(1)
    session.recheck()
    expect(observeCount).toBe(1)

    const heldPort = stubEnginePort({
      observeRuntimeGate() {
        observeCount += 1
        return noopObservation('gate-recheck-loading')
      },
    })
    const loadingSession = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(heldPort),
      createPerformRuntimeGateActionUseCase(heldPort),
    )
    loadingSession.start()
    expect(loadingSession.getState().load.kind).toBe('loading')
    const before = observeCount
    loadingSession.recheck()
    expect(observeCount).toBe(before)

    const refusedPort = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        observeCount += 1
        queueMicrotask(() =>
          onUpdate({
            kind: 'gate',
            state: { kind: 'contract_refused', message: 'x' },
          }),
        )
        return noopObservation(`gate-recheck-disposed-${observeCount}`)
      },
    })
    const disposedSession = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(refusedPort),
      createPerformRuntimeGateActionUseCase(refusedPort),
    )
    disposedSession.start()
    await flushMicrotasks()
    const afterReady = observeCount
    disposedSession.dispose()
    disposedSession.recheck()
    expect(observeCount).toBe(afterReady)
  })

  it.each([
    {
      label: 'contract refusal',
      next: { kind: 'gate', state: { kind: 'contract_refused', message: 'Version mismatch.' } } as RuntimeGateLoad,
    },
    {
      label: 'missing capability',
      next: { kind: 'gate', state: { kind: 'capability_missing', message: 'No install capability.', code: 'missing' } } as RuntimeGateLoad,
    },
  ])('allows Re-check after accepted Install reaches $label, once its promise settles', async ({ next }) => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    let observeCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        observeCount += 1
        gate.push = onUpdate
        queueMicrotask(() => onUpdate(
          observeCount === 1
            ? { kind: 'gate', state: { kind: 'install_required' } }
            : next,
        ))
        return noopObservation(`gate-install-recheck-${observeCount}`)
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => { held.resolve = resolve })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    gate.push?.(next)
    expect(session.getState().actionInFlight).toBe(true)
    session.recheck()
    expect(observeCount).toBe(1)

    held.resolve?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    session.recheck()
    expect(observeCount).toBe(2)
    await flushMicrotasks()
    expect(session.getState().load).toEqual(next)
  })

  it.each([
    {
      label: 'contract refusal',
      next: { kind: 'gate', state: { kind: 'contract_refused', message: 'Version mismatch.' } } as RuntimeGateLoad,
    },
    {
      label: 'missing capability',
      next: { kind: 'gate', state: { kind: 'capability_missing', message: 'Install unavailable.', code: 'missing' } } as RuntimeGateLoad,
    },
  ])('retains a late unknown Install outcome under $label while allowing observation-only Re-check', async ({ next }) => {
    const held: OutcomeBox = {}
    const gate: PushBox = {}
    let observeCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        observeCount += 1
        queueMicrotask(() => onUpdate(
          observeCount === 1
            ? { kind: 'gate', state: { kind: 'install_required' } }
            : next,
        ))
        return noopObservation(`gate-refusal-late-unknown-${observeCount}`)
      },
      performRuntimeGateAction() {
        return new Promise((resolve) => { held.resolve = resolve })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('install')
    gate.push?.(next)
    held.resolve?.({ kind: 'unknown', message: 'Install outcome unclear.' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Install outcome unclear.')

    const view = runtimeGateScreenView(session.getState())
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.action).toBe('recheck')
    expect(view.actionDisabled).toBe(false)
    session.recheck()
    expect(observeCount).toBe(2)
    await flushMicrotasks()
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Install outcome unclear.')
  })

  it('allows Retry to reobserve unavailable state without clearing an unknown action lock', async () => {
    const gate: PushBox = {}
    let observeCount = 0
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        observeCount += 1
        gate.push = onUpdate
        queueMicrotask(() => onUpdate(
          observeCount === 1
            ? { kind: 'gate', state: { kind: 'install_required' } }
            : { kind: 'unavailable', message: 'Observation unavailable.' },
        ))
        return noopObservation(`gate-unavailable-unknown-${observeCount}`)
      },
      performRuntimeGateAction() {
        actionCount += 1
        return Promise.resolve({ kind: 'unknown', message: 'Install outcome unclear.' })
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
    gate.push?.({ kind: 'unavailable', message: 'Observation unavailable.' })
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Install outcome unclear.')

    const view = runtimeGateScreenView(session.getState())
    expect(view.kind).toBe('gate')
    if (view.kind !== 'gate') throw new Error('gate')
    expect(view.action).toBe('retry_setup')
    expect(view.actionDisabled).toBe(false)
    session.runAction('retry_setup')
    expect(observeCount).toBe(2)
    await flushMicrotasks()
    expect(actionCount).toBe(1)
    expect(session.getState().unknownBlocksRetry).toBe(true)
    expect(session.getState().retainedStatus).toBe('Install outcome unclear.')
  })

  it.each([
    {
      label: 'failed',
      next: { kind: 'gate', state: { kind: 'failed', message: 'Setup failed.' } } as RuntimeGateLoad,
      followup: 'retry_setup' as const,
    },
    {
      label: 'install required',
      next: { kind: 'gate', state: { kind: 'install_required' } } as RuntimeGateLoad,
      followup: 'install' as const,
    },
  ])('allows a distinct follow-up operation after accepted Update reaches $label', async ({ next, followup }) => {
    const held: Array<(outcome: RuntimeGateActionOutcome) => void> = []
    const gate: PushBox = {}
    let actionCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        gate.push = onUpdate
        queueMicrotask(() => onUpdate({
          kind: 'gate',
          state: { kind: 'update_required', installedVersion: '0.0.7', requiredVersion: '0.0.8' },
        }))
        return noopObservation('gate-update-followup')
      },
      performRuntimeGateAction() {
        actionCount += 1
        return new Promise((resolve) => { held.push(resolve) })
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.runAction('update')
    gate.push?.(next)
    expect(session.getState().actionInFlight).toBe(true)
    session.runAction(followup)
    expect(actionCount).toBe(1)

    held[0]?.({ kind: 'accepted' })
    await flushMicrotasks()
    expect(session.getState().actionInFlight).toBe(false)
    session.runAction(followup)
    expect(actionCount).toBe(2)
    expect(session.getState().actionInFlight).toBe(true)
  })

  it('announces again after recheck returns the same refusal (fold 3)', async () => {
    const message = '`harflow-ctl` refused'
    let observeCount = 0
    const port = stubEnginePort({
      observeRuntimeGate(onUpdate) {
        observeCount += 1
        queueMicrotask(() =>
          onUpdate({
            kind: 'gate',
            state: { kind: 'contract_refused', message },
          }),
        )
        return noopObservation(`gate-announce-${observeCount}`)
      },
    })
    const session = new RuntimeGateSession(
      createLoadRuntimeGateUseCase(port),
      createPerformRuntimeGateActionUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    const first = runtimeGateScreenView(session.getState())
    const firstKey = runtimeGateAnnounceKey(first)
    const firstText = runtimeGateAnnounceText(first)
    expect(firstText).toBe('harflow-ctl refused')

    session.recheck()
    const loading = runtimeGateScreenView(session.getState())
    expect(loading.kind).toBe('gate')
    if (loading.kind !== 'gate') throw new Error('gate')
    expect(loading.stateKind).toBe('loading')
    expect(runtimeGateAnnounceKey(loading)).not.toBe(firstKey)

    await flushMicrotasks()
    const second = runtimeGateScreenView(session.getState())
    expect(runtimeGateAnnounceKey(second)).not.toBe(firstKey)
    expect(runtimeGateAnnounceText(second)).toBe(firstText)
  })
})
