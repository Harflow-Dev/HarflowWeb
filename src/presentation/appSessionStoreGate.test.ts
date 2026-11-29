import { describe, expect, it } from 'vitest'
import { createAppUseCases } from '../composition/createAppUseCases'
import type { TaskId, TaskStoreLoad } from '../model'
import { asTaskId } from '../model'
import {
  flushMicrotasks,
  noopObservation,
  stubEnginePort,
} from '../test/stubEnginePort'
import { createAppPresenter } from './appPresenter'

const incompatible: TaskStoreLoad = {
  kind: 'ready',
  fact: {
    kind: 'incompatible',
    message: 'bad',
    stateRoot: '/state',
    reason: 'foreign_store',
  },
}

describe('AppSession store gate sync (Rule 5)', () => {
  it('sync incompatible on observe → zero route-surface obs; held link kept', async () => {
    let workflows = 0
    let resources = 0
    let statistics = 0
    let tasks = 0
    let storePush: ((load: TaskStoreLoad) => void) | undefined
    const held = asTaskId('held-task')
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        storePush = onUpdate
        onUpdate(incompatible)
        return noopObservation('store-sync')
      },
      observeWorkflows() {
        workflows += 1
        return noopObservation('wf')
      },
      observeResources() {
        resources += 1
        return noopObservation('res')
      },
      observeStatistics() {
        statistics += 1
        return noopObservation('stats')
      },
      observeTask(taskId, onUpdate) {
        tasks += 1
        queueMicrotask(() =>
          onUpdate({ kind: 'unavailable', message: String(taskId) }),
        )
        return noopObservation('task')
      },
      observeContext(onUpdate) {
        queueMicrotask(() => onUpdate({ kind: 'loading' }))
        return noopObservation('ctx')
      },
    })
    const presenter = createAppPresenter(createAppUseCases(port))
    presenter.start()
    presenter.openTask(held, 'link')
    await flushMicrotasks()
    await flushMicrotasks()
    expect(workflows).toBe(0)
    expect(resources).toBe(0)
    expect(statistics).toBe(0)
    expect(tasks).toBe(0)
    expect(presenter.getState().taskStore.retainedRefusal?.kind).toBe(
      'incompatible',
    )
    // Clear store gate → retained link opens exactly once.
    tasks = 0
    storePush?.({ kind: 'ready', fact: { kind: 'compatible' } })
    await flushMicrotasks()
    expect(tasks).toBe(1)
    expect(presenter.getState().task.selectedTaskId).toBe(held)
    presenter.dispose()
  })

  it('ready transition with selected task + newer incoming → one open of incoming', async () => {
    const oldId = asTaskId('old-task')
    const incomingId = asTaskId('incoming-task')
    const observed: TaskId[] = []
    let storePush: ((load: TaskStoreLoad) => void) | undefined
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        storePush = onUpdate
        queueMicrotask(() =>
          onUpdate({ kind: 'ready', fact: { kind: 'compatible' } }),
        )
        return noopObservation('store')
      },
      observeTask(taskId, onUpdate) {
        observed.push(taskId)
        queueMicrotask(() =>
          onUpdate({
            kind: 'unavailable',
            message: `task ${taskId}`,
          }),
        )
        return noopObservation(`task-${taskId}`)
      },
      observeContext(onUpdate) {
        queueMicrotask(() => onUpdate({ kind: 'loading' }))
        return noopObservation('ctx')
      },
    })
    const presenter = createAppPresenter(createAppUseCases(port))
    presenter.start()
    await flushMicrotasks()
    await flushMicrotasks()
    presenter.openTask(oldId, 'link')
    await flushMicrotasks()
    observed.length = 0
    storePush?.(incompatible)
    await flushMicrotasks()
    presenter.openTask(incomingId, 'link')
    storePush?.({ kind: 'ready', fact: { kind: 'compatible' } })
    await flushMicrotasks()
    expect(observed).toEqual([incomingId])
    presenter.dispose()
  })

  it('under store gate listing/NeedsYou/harnesses/settingsGeneral run', async () => {
    let harnesses = 0
    let settings = 0
    let needs = 0
    let context = 0
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        onUpdate(incompatible)
        return noopObservation('store')
      },
      observeHarnesses() {
        harnesses += 1
        return noopObservation('harnesses')
      },
      observeSettingsGeneral() {
        settings += 1
        return noopObservation('settings')
      },
      observeNeedsYou() {
        needs += 1
        return noopObservation('needs')
      },
      observeContext() {
        context += 1
        return noopObservation('ctx')
      },
      observeWorkflows() {
        throw new Error('workflows must not start under store gate')
      },
    })
    const presenter = createAppPresenter(createAppUseCases(port))
    presenter.start()
    await flushMicrotasks()
    await flushMicrotasks()
    expect(harnesses).toBeGreaterThanOrEqual(1)
    expect(settings).toBeGreaterThanOrEqual(1)
    expect(needs).toBeGreaterThanOrEqual(1)
    expect(context).toBeGreaterThanOrEqual(1)
    presenter.dispose()
  })

  it('settingsOverGate open/exit keeps underlying route', async () => {
    const port = stubEnginePort({
      observeTaskStore(onUpdate) {
        onUpdate(incompatible)
        return noopObservation('store')
      },
    })
    const presenter = createAppPresenter(createAppUseCases(port))
    presenter.start()
    await flushMicrotasks()
    await flushMicrotasks()
    const routeBefore = presenter.getState().route
    presenter.openSettingsOverGate('general')
    expect(presenter.getState().settingsOverGate).toBe(true)
    expect(presenter.getState().settingsSection).toBe('general')
    expect(presenter.getState().route).toBe(routeBefore)
    presenter.closeSettingsOverGate()
    expect(presenter.getState().settingsOverGate).toBe(false)
    expect(presenter.getState().route).toBe(routeBefore)
    presenter.dispose()
  })
})
