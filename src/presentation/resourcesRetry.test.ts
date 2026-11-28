import { describe, expect, it } from 'vitest'
import {
  resourcesStaleLoad,
  resourcesUnavailableLoad,
} from '../adapters/mock/resourceCapacityFixtures'
import { populatedResourcesLoad } from '../adapters/mock/resourceFixtures'
import { createLoadResourcesUseCase } from '../application'
import type { ResourcesLoad } from '../model'
import {
  flushMicrotasks,
  noopObservation,
  stubEnginePort,
} from '../test/stubEnginePort'
import { ResourcesSession } from './resourcesSession'

type LoadBox = { resolve?: (load: ResourcesLoad) => void }
type PushBox = { push?: (load: ResourcesLoad) => void }

describe('ResourcesSession retry', () => {
  it('is explicit, calls observe once on double Retry, and keeps stale data on failure', async () => {
    const stale = resourcesStaleLoad()
    let first = true
    const held: LoadBox = {}
    let observeCount = 0
    const port = stubEnginePort({
      observeResources(onUpdate) {
        observeCount += 1
        if (first) {
          first = false
          queueMicrotask(() => onUpdate(stale))
          return noopObservation('res-first')
        }
        let active = true
        void new Promise<ResourcesLoad>((resolve) => {
          held.resolve = resolve
        }).then((load) => {
          if (active) onUpdate(load)
        })
        return {
          id: noopObservation('res-held').id,
          cancel() {
            active = false
          },
        }
      },
    })
    const session = new ResourcesSession(createLoadResourcesUseCase(port))
    session.start()
    await flushMicrotasks()
    expect(session.getState().load.kind).toBe('stale')
    const loadBefore = session.getState().load
    if (loadBefore.kind !== 'stale') throw new Error('stale')
    const holdersBefore = loadBefore.observation.harnesses
    expect(observeCount).toBe(1)

    session.retry()
    session.retry()
    expect(observeCount).toBe(2)
    expect(session.getState().retryInFlight).toBe(true)

    held.resolve?.(resourcesUnavailableLoad())
    await flushMicrotasks()
    expect(session.getState().retryInFlight).toBe(false)
    expect(session.getState().load.kind).toBe('stale')
    const loadAfter = session.getState().load
    if (loadAfter.kind !== 'stale') throw new Error('stale')
    expect(loadAfter.observation.harnesses).toEqual(holdersBefore)
  })

  it('ignores loading mid-retry and keeps stale data until a result', async () => {
    const stale = resourcesStaleLoad()
    const box: PushBox = {}
    let first = true
    const port = stubEnginePort({
      observeResources(onUpdate) {
        if (first) {
          first = false
          queueMicrotask(() => onUpdate(stale))
          return noopObservation('res-first')
        }
        box.push = onUpdate
        return noopObservation('res-retry')
      },
    })
    const session = new ResourcesSession(createLoadResourcesUseCase(port))
    session.start()
    await flushMicrotasks()
    session.retry()
    expect(session.getState().retryInFlight).toBe(true)
    box.push?.({ kind: 'loading' })
    expect(session.getState().retryInFlight).toBe(true)
    expect(session.getState().load.kind).toBe('stale')
    box.push?.(resourcesUnavailableLoad())
    expect(session.getState().retryInFlight).toBe(false)
    expect(session.getState().load.kind).toBe('stale')
  })

  it('replaces unavailable with ready after a successful Retry', async () => {
    const sequence = [resourcesUnavailableLoad(), populatedResourcesLoad()]
    let index = 0
    const port = stubEnginePort({
      observeResources(onUpdate) {
        const load = sequence[Math.min(index, sequence.length - 1)]!
        index += 1
        queueMicrotask(() => onUpdate(load))
        return noopObservation(`res-seq-${index}`)
      },
    })
    const session = new ResourcesSession(createLoadResourcesUseCase(port))
    session.start()
    await flushMicrotasks()
    expect(session.getState().load.kind).toBe('unavailable')
    session.retry()
    await flushMicrotasks()
    expect(index).toBe(2)
    expect(session.getState().load.kind).toBe('ready')
    expect(session.getState().retryInFlight).toBe(false)
  })

  it('ignores a late retry answer after dispose', async () => {
    const stale = resourcesStaleLoad()
    const box: PushBox = {}
    let first = true
    const port = stubEnginePort({
      observeResources(onUpdate) {
        if (first) {
          first = false
          queueMicrotask(() => onUpdate(stale))
          return noopObservation('res-first')
        }
        box.push = onUpdate
        return noopObservation('res-retry')
      },
    })
    const session = new ResourcesSession(createLoadResourcesUseCase(port))
    session.start()
    await flushMicrotasks()
    session.retry()
    expect(session.getState().retryInFlight).toBe(true)
    session.dispose()
    box.push?.(populatedResourcesLoad())
    expect(session.getState().load.kind).toBe('stale')
  })
})
