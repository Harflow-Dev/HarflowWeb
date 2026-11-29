import { describe, expect, it } from 'vitest'
import {
  createInspectTaskStoreUseCase,
  createLoadTaskStoreUseCase,
} from '../application'
import type { ObservationHandle, TaskStoreLoad } from '../model'
import {
  flushMicrotasks,
  noopObservation,
  stubEnginePort,
} from '../test/stubEnginePort'
import { TaskStoreSession } from './taskStoreSession'

type PushBox = { push?: (load: TaskStoreLoad) => void }

const incompatible: Extract<
  import('../model').TaskStoreFact,
  { kind: 'incompatible' }
> = {
  kind: 'incompatible',
  message: 'bad',
  stateRoot: '/state',
  reason: 'foreign_store',
}

describe('TaskStoreSession', () => {
  it('never observes until start; dispose resets refusal', async () => {
    let observes = 0
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        observes += 1
        queueMicrotask(() =>
          onUpdate({ kind: 'ready', fact: incompatible }),
        )
        return noopObservation('store')
      },
    })
    const session = new TaskStoreSession(
      createLoadTaskStoreUseCase(port),
      createInspectTaskStoreUseCase(port),
    )
    expect(observes).toBe(0)
    session.start()
    expect(observes).toBe(1)
    await flushMicrotasks()
    expect(session.getState().retainedRefusal?.kind).toBe('incompatible')
    session.dispose()
    expect(session.getState().retainedRefusal).toBeNull()
    expect(session.getState().load.kind).toBe('loading')
  })

  it('sync incompatible on observe skips loading listener notify', () => {
    const loads: string[] = []
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        onUpdate({ kind: 'ready', fact: incompatible })
        return noopObservation('store')
      },
    })
    const session = new TaskStoreSession(
      createLoadTaskStoreUseCase(port),
      createInspectTaskStoreUseCase(port),
    )
    session.subscribe((state) => {
      if (state.load.kind === 'loading') loads.push('loading')
      else loads.push(state.load.fact.kind)
    })
    // subscribe pushes current loading once; start must not push loading again
    loads.length = 0
    session.start()
    expect(loads).toEqual(['incompatible'])
    expect(session.getState().retainedRefusal?.kind).toBe('incompatible')
    session.dispose()
  })

  it('clears sticky refusal on unknown; keeps through inspecting', async () => {
    const box: PushBox = {}
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        box.push = onUpdate
        return noopObservation('store')
      },
    })
    const session = new TaskStoreSession(
      createLoadTaskStoreUseCase(port),
      createInspectTaskStoreUseCase(port),
    )
    session.start()
    box.push?.({ kind: 'ready', fact: incompatible })
    expect(session.getState().retainedRefusal?.kind).toBe('incompatible')
    box.push?.({ kind: 'ready', fact: { kind: 'inspecting' } })
    expect(session.getState().retainedRefusal?.kind).toBe('incompatible')
    box.push?.({ kind: 'ready', fact: { kind: 'unknown' } })
    expect(session.getState().retainedRefusal).toBeNull()
  })

  it('inspect is single-flight and drops late answers after dispose', async () => {
    let inspectCount = 0
    let inspectCancel = 0
    const box: PushBox = {}
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        box.push = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'ready', fact: { kind: 'compatible' } }),
        )
        return noopObservation('store')
      },
      inspectTaskStore(): ObservationHandle {
        inspectCount += 1
        return {
          id: 'insp' as never,
          cancel() {
            inspectCancel += 1
          },
        }
      },
    })
    const session = new TaskStoreSession(
      createLoadTaskStoreUseCase(port),
      createInspectTaskStoreUseCase(port),
    )
    session.start()
    await flushMicrotasks()
    session.inspect()
    session.inspect()
    expect(inspectCount).toBe(1)
    expect(session.getState().inspectInFlight).toBe(true)
    session.dispose()
    box.push?.({ kind: 'ready', fact: incompatible })
    expect(session.getState().retainedRefusal).toBeNull()
    expect(inspectCancel).toBeGreaterThanOrEqual(1)
  })

  it('restart during inspection begins at loading with no gate', async () => {
    const box: PushBox = {}
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        box.push = onUpdate
        return noopObservation('store')
      },
      inspectTaskStore() {
        return noopObservation('insp')
      },
    })
    const session = new TaskStoreSession(
      createLoadTaskStoreUseCase(port),
      createInspectTaskStoreUseCase(port),
    )
    session.start()
    box.push?.({ kind: 'ready', fact: incompatible })
    session.inspect()
    expect(session.getState().inspectInFlight).toBe(true)
    session.dispose()
    session.start()
    expect(session.getState().load.kind).toBe('loading')
    expect(session.getState().retainedRefusal).toBeNull()
    expect(session.getState().inspectInFlight).toBe(false)
  })

  it('dispose from the inspecting notification never calls the port', () => {
    let inspects = 0
    const port = stubEnginePort({
      observeTaskStore: () => noopObservation('store'),
      inspectTaskStore() {
        inspects += 1
        return noopObservation('inspect')
      },
    })
    const session = new TaskStoreSession(
      createLoadTaskStoreUseCase(port),
      createInspectTaskStoreUseCase(port),
    )
    session.start()
    session.subscribe((state) => {
      if (state.inspectInFlight) session.dispose()
    })
    session.inspect()
    expect(inspects).toBe(0)
  })

  it('cancels a handle returned after dispose during synchronous delivery', () => {
    let cancelled = 0
    const holder: { session?: TaskStoreSession } = {}
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        onUpdate({ kind: 'ready', fact: incompatible })
        holder.session?.dispose()
        return {
          ...noopObservation('store'),
          cancel() {
            cancelled += 1
          },
        }
      },
    })
    const session = new TaskStoreSession(
      createLoadTaskStoreUseCase(port),
      createInspectTaskStoreUseCase(port),
    )
    holder.session = session
    session.start()
    expect(cancelled).toBe(1)
  })

  it('cancels an inspect handle returned after dispose', () => {
    let cancelled = 0
    const holder: { session?: TaskStoreSession } = {}
    const port = stubEnginePort({
      observeTaskStore: () => noopObservation('store'),
      inspectTaskStore() {
        holder.session?.dispose()
        return {
          ...noopObservation('inspect'),
          cancel() {
            cancelled += 1
          },
        }
      },
    })
    const session = new TaskStoreSession(
      createLoadTaskStoreUseCase(port),
      createInspectTaskStoreUseCase(port),
    )
    holder.session = session
    session.start()
    session.inspect()
    expect(cancelled).toBe(1)
  })
})
