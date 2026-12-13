import { describe, expect, it } from 'vitest'
import { createAppUseCases } from '../composition/createAppUseCases'
import {
  asObservationId,
  asParallelGroupId,
  asPendingLaunchId,
  asTaskId,
  asWorkflowId,
  asWorkflowRunId,
  type ObservationHandle,
  type RuntimeGateLoad,
  type TaskId,
  type TaskStoreLoad,
} from '../model'
import {
  flushMicrotasks,
  noopObservation,
  stubEnginePort,
} from '../test/stubEnginePort'
import { createAppPresenter } from './appPresenter'
import type { AppChildSessions } from './appChildSessions'
import {
  initialChildStartFlags,
  syncChildSessionsToGate,
} from './appChildSessionStart'

const compatible: TaskStoreLoad = { kind: 'ready', fact: { kind: 'compatible' } }
const incompatible: TaskStoreLoad = {
  kind: 'ready',
  fact: {
    kind: 'incompatible',
    message: 'bad',
    stateRoot: '/state',
    reason: 'foreign_store',
  },
}
const READY: RuntimeGateLoad = { kind: 'ready' }
const INSTALL: RuntimeGateLoad = {
  kind: 'gate',
  state: { kind: 'install_required' },
}
const INSTALLING: RuntimeGateLoad = {
  kind: 'gate',
  state: { kind: 'installing' },
}
const REFUSED: RuntimeGateLoad = {
  kind: 'gate',
  state: { kind: 'contract_refused', message: 'Refused' },
}

type Rig = {
  readonly presenter: ReturnType<typeof createAppPresenter>
  readonly store: (load: TaskStoreLoad) => void
  readonly gate: (load: RuntimeGateLoad) => void
  readonly observed: TaskId[]
  readonly counts: Record<string, number>
  readonly live: Record<string, number>
}

async function rig(
  initialGate: RuntimeGateLoad = READY,
  hooks: { onObserve?: (name: string) => void } = {},
): Promise<Rig> {
  const box: {
    store?: (load: TaskStoreLoad) => void
    gate?: (load: RuntimeGateLoad) => void
  } = {}
  const observed: TaskId[] = []
  const counts: Record<string, number> = {
    workflows: 0,
    resources: 0,
    statistics: 0,
  }
  const live: Record<string, number> = {}
  const track = (key: string): ObservationHandle => {
    live[key] = (live[key] ?? 0) + 1
    let open = true
    return {
      id: asObservationId(key),
      cancel() {
        if (!open) return
        open = false
        live[key] = (live[key] ?? 0) - 1
      },
    }
  }
  const port = stubEnginePort({
    observeHarnesses() {
      hooks.onObserve?.('harnesses')
      return track('harnesses')
    },
    observeSettingsGeneral() {
      hooks.onObserve?.('settingsGeneral')
      return track('settingsGeneral')
    },
    observeMessagingCapability(onUpdate) {
      hooks.onObserve?.('messaging')
      void onUpdate
      return track('messaging')
    },
    observeParallelGroup: (id) => track(`group:${id}`),
    observeWorkflowExecution: (id) => track(`run:${id}`),
    observeTask(taskId) {
      observed.push(taskId)
      return track(`task:${taskId}`)
    },
    observeTaskStore(onUpdate) {
      box.store = onUpdate
      onUpdate(compatible)
      return noopObservation('store')
    },
    observeRuntimeGate(onUpdate) {
      box.gate = onUpdate
      onUpdate(initialGate)
      return noopObservation('gate')
    },
    observeWorkflows() {
      counts.workflows = (counts.workflows ?? 0) + 1
      hooks.onObserve?.('workflows')
      return track('workflows')
    },
    observeResources() {
      counts.resources = (counts.resources ?? 0) + 1
      hooks.onObserve?.('resources')
      return track('resources')
    },
    observeStatistics() {
      counts.statistics = (counts.statistics ?? 0) + 1
      hooks.onObserve?.('statistics')
      return track('statistics')
    },
  })
  const presenter = createAppPresenter(createAppUseCases(port))
  presenter.start()
  await flushMicrotasks()
  return {
    presenter,
    store: (load) => box.store?.(load),
    gate: (load) => box.gate?.(load),
    observed,
    counts,
    live,
  }
}

describe('route surface start under a mid-start refusal', () => {
  it('begins no observe after the refusal, and each surface once after it clears', async () => {
    const log: { name: string; refused: boolean }[] = []
    const holder: { r?: Rig; refused: boolean; armed: boolean } = {
      refused: false,
      armed: false,
    }
    const r = await rig(INSTALL, {
      onObserve: (name) => {
        log.push({ name, refused: holder.refused })
        // The refusal arrives while the first route surface is observing.
        if (holder.armed && name === 'workflows') {
          holder.armed = false
          holder.refused = true
          holder.r?.store(incompatible)
        }
      },
    })
    holder.r = r
    holder.armed = true
    r.gate(READY)
    await flushMicrotasks()
    expect(r.presenter.getState().taskStore.retainedRefusal).not.toBeNull()
    expect(log.filter((entry) => entry.refused)).toEqual([])
    const afterRefusal = log.length
    r.store(compatible)
    await flushMicrotasks()
    const later = log.slice(afterRefusal).map((entry) => entry.name)
    for (const name of ['workflows', 'resources', 'statistics']) {
      expect(later.filter((n) => n === name)).toHaveLength(1)
    }
    r.presenter.dispose()
  })

  it('abandons the pass after a step that changes the generation', () => {
    const started: string[] = []
    const mark = (name: string) => () => {
      started.push(name)
    }
    const child = (name: string) => ({
      start: mark(name),
      resume: mark(name),
      dispose: () => undefined,
      suspend: () => undefined,
    })
    let generation = 0
    const children = {
      runtimeGate: {
        getState: () => ({
          observationConfirmed: true,
          load: { kind: 'ready' },
        }),
      },
      taskStore: {
        getState: () => ({ load: { kind: 'loading' }, retainedRefusal: null }),
        start: () => undefined,
        dispose: () => undefined,
      },
      task: { ...child('task'), holdSelection: () => undefined },
      newTask: child('newTask'),
      needsYou: child('needsYou'),
      workflows: {
        ...child('workflows'),
        start: () => {
          started.push('workflows')
          generation += 1
        },
      },
      resources: child('resources'),
      statistics: child('statistics'),
      workflowEditor: child('workflowEditor'),
      workflowExecution: child('workflowExecution'),
      parallelGroup: child('parallelGroup'),
      pendingLaunches: child('pendingLaunches'),
      harnesses: child('harnesses'),
      settingsGeneral: child('settingsGeneral'),
    } as unknown as AppChildSessions
    const flags = initialChildStartFlags()
    const continued = syncChildSessionsToGate({
      children,
      flags,
      getReconcileGeneration: () => generation,
      getHeldTaskId: () => null,
      getIncomingTaskLinkId: () => null,
    })
    expect(continued).toBe(false)
    expect(started).not.toContain('resources')
    expect(started).not.toContain('statistics')
    expect(flags.routeSteps).toBe(3)
  })
})

describe('settings start under a refusal', () => {
  it('begins no observe after a refusal published by the first settings child', async () => {
    const log: { name: string; refused: boolean }[] = []
    const holder: { r?: Rig; refused: boolean; armed: boolean } = {
      refused: false,
      armed: false,
    }
    const r = await rig(INSTALL, {
      onObserve: (name) => {
        log.push({ name, refused: holder.refused })
        if (holder.armed && name === 'harnesses') {
          holder.armed = false
          holder.refused = true
          holder.r?.store(incompatible)
        }
      },
    })
    holder.r = r
    holder.armed = true
    r.gate(READY)
    await flushMicrotasks()
    expect(r.presenter.getState().taskStore.retainedRefusal).not.toBeNull()
    const late = log.filter((entry) => entry.refused).map((e) => e.name)
    // Under the store gate only listing and settings children may run.
    expect(late).not.toContain('messaging')
    expect(late).not.toContain('workflows')
    expect(late).not.toContain('resources')
    expect(late).not.toContain('statistics')
    r.presenter.dispose()
  })
})

describe('dispose during reconciliation', () => {
  it('starts no child after dispose, and start() afterwards works normally', async () => {
    const log: { name: string; disposed: boolean }[] = []
    const holder: { r?: Rig; disposed: boolean; armed: boolean } = {
      disposed: false,
      armed: false,
    }
    const r = await rig(INSTALL, {
      onObserve: (name) => {
        log.push({ name, disposed: holder.disposed })
        if (holder.armed && name === 'workflows') {
          holder.armed = false
          holder.disposed = true
          holder.r?.presenter.dispose()
        }
      },
    })
    holder.r = r
    holder.armed = true
    r.gate(READY)
    await flushMicrotasks()
    expect(log.filter((entry) => entry.disposed)).toEqual([])
    // Observes minus cancels: nothing stays live after dispose.
    expect(Object.values(r.live).filter((n) => n !== 0)).toEqual([])
    holder.disposed = false
    log.length = 0
    r.presenter.start()
    r.gate(READY)
    await flushMicrotasks()
    const names = log.map((entry) => entry.name)
    expect(names).toContain('workflows')
    expect(names).toContain('resources')
    expect(names).toContain('statistics')
    r.presenter.dispose()
  })
})

describe('openSettingsOverGate guard', () => {
  it('without a store gate it navigates to ordinary Settings', async () => {
    const r = await rig()
    r.presenter.openSettingsOverGate('harnesses')
    const state = r.presenter.getState()
    expect(state.settingsOverGate).toBe(false)
    expect(state.route).toBe('settings')
    expect(state.settingsSection).toBe('harnesses')
    r.presenter.dispose()
  })

  it('does nothing under a runtime gate without an approved Settings row', async () => {
    const r = await rig(REFUSED)
    r.presenter.openSettingsOverGate('harnesses')
    const state = r.presenter.getState()
    expect(state.settingsOverGate).toBe(false)
    expect(state.route).toBe('new-task')
    r.presenter.dispose()
  })
})

describe('Settings over the store gate', () => {
  it('rule 2: gate rising on ordinary Settings keeps the previous route underneath', async () => {
    const r = await rig()
    r.presenter.navigate('workflows')
    r.presenter.navigate('settings')
    r.store(incompatible)
    const state = r.presenter.getState()
    expect(state.settingsOverGate).toBe(true)
    expect(state.route).toBe('workflows')
    r.presenter.dispose()
  })

  it('rule 2: falls back to new-task when no earlier route exists', async () => {
    const r = await rig()
    r.presenter.navigate('settings')
    r.store(incompatible)
    expect(r.presenter.getState().settingsOverGate).toBe(true)
    expect(r.presenter.getState().route).toBe('new-task')
    r.presenter.dispose()
  })

  it('rule 4: gate clearing converts the overlay to ordinary Settings', async () => {
    const r = await rig()
    r.presenter.navigate('workflows')
    r.store(incompatible)
    r.presenter.openSettingsOverGate('general')
    expect(r.presenter.getState().settingsOverGate).toBe(true)
    r.store(compatible)
    const state = r.presenter.getState()
    expect(state.settingsOverGate).toBe(false)
    expect(state.route).toBe('settings')
    r.presenter.dispose()
  })

  it('rule 4: a pending link wins and clears the overlay', async () => {
    const r = await rig()
    const link = asTaskId('link-task')
    r.store(incompatible)
    r.presenter.openTask(link, 'link')
    r.presenter.openSettingsOverGate('general')
    r.store(compatible)
    await flushMicrotasks()
    const state = r.presenter.getState()
    expect(state.settingsOverGate).toBe(false)
    expect(state.route).toBe('task')
    expect(state.task.selectedTaskId).toBe(link)
    expect(r.observed.filter((id) => id === link)).toHaveLength(1)
    r.presenter.dispose()
  })

  it('rule 3: a deferred runtime gate clears the overlay', async () => {
    const r = await rig()
    r.store(incompatible)
    r.presenter.openSettingsOverGate('general')
    expect(r.presenter.getState().settingsOverGate).toBe(true)
    r.gate(REFUSED)
    await flushMicrotasks()
    expect(r.presenter.getState().settingsOverGate).toBe(false)
    r.presenter.dispose()
  })

  it('rule 3: a sidebar task-row exit leaves incoming links untouched', async () => {
    const r = await rig()
    const link = asTaskId('link-task')
    const other = asTaskId('other-task')
    r.store(incompatible)
    r.presenter.openTask(link, 'link')
    r.presenter.openSettingsOverGate('general')
    r.presenter.openTask(other, 'sidebar')
    expect(r.presenter.getState().settingsOverGate).toBe(false)
    r.store(compatible)
    await flushMicrotasks()
    expect(r.presenter.getState().task.selectedTaskId).toBe(link)
    expect(r.observed).not.toContain(other)
    r.presenter.dispose()
  })

  it('keeps workflow run, parallel group and pending launch across open and exit', async () => {
    const r = await rig()
    const wf = asWorkflowId('wf-1')
    r.presenter.openWorkflowRun(wf)
    r.store(incompatible)
    r.presenter.openSettingsOverGate('general')
    r.presenter.closeSettingsOverGate()
    expect(r.presenter.getState().route).toBe('workflows')
    expect(r.presenter.getState().workflows.runWorkflowId).toBe(wf)
    r.store(compatible)

    const group = asParallelGroupId('g-1')
    r.presenter.openParallelGroup(group)
    r.store(incompatible)
    r.presenter.openSettingsOverGate('general')
    r.presenter.closeSettingsOverGate()
    expect(r.presenter.getState().route).toBe('parallel-group')
    expect(r.presenter.getState().parallelGroup.groupId).toBe(group)
    r.store(compatible)

    const launch = asPendingLaunchId('pl-1')
    r.presenter.openPendingLaunch(launch)
    r.store(incompatible)
    r.presenter.openSettingsOverGate('general')
    r.presenter.closeSettingsOverGate()
    expect(r.presenter.getState().route).toBe('pending-launches')
    expect(r.presenter.getState().pendingLaunches.selectedLaunchId).toBe(launch)
    r.presenter.dispose()
  })

  it('runtime gate then ready: newer incoming link opens once, old task not observed', async () => {
    const r = await rig()
    const oldId = asTaskId('old-task')
    const incomingId = asTaskId('incoming-task')
    r.presenter.openTask(oldId, 'link')
    await flushMicrotasks()
    r.gate(INSTALL)
    await flushMicrotasks()
    r.observed.length = 0
    r.presenter.openTask(incomingId, 'link')
    r.gate(READY)
    await flushMicrotasks()
    expect(r.observed).toEqual([incomingId])
    r.presenter.dispose()
  })
})

describe('link release after a runtime gate leaves no stale reads', () => {
  it('parallel group is not observed once the held link replaces it', async () => {
    const r = await rig()
    r.presenter.openParallelGroup(asParallelGroupId('g1'))
    await flushMicrotasks()
    r.gate(INSTALL)
    await flushMicrotasks()
    r.presenter.openTask(asTaskId('t1'), 'link')
    r.gate(READY)
    await flushMicrotasks()
    await flushMicrotasks()
    expect(r.presenter.getState().route).toBe('task')
    expect(r.live['group:g1'] ?? 0).toBe(0)
    expect(r.live['task:t1']).toBe(1)
    r.presenter.dispose()
  })

  it('workflow execution is not observed once the held link replaces it', async () => {
    const r = await rig()
    r.presenter.openWorkflowExecution(asWorkflowRunId('w1'))
    await flushMicrotasks()
    r.gate(INSTALL)
    await flushMicrotasks()
    r.presenter.openTask(asTaskId('t1'), 'link')
    r.gate(READY)
    await flushMicrotasks()
    await flushMicrotasks()
    expect(r.presenter.getState().route).toBe('task')
    expect(r.live['run:w1'] ?? 0).toBe(0)
    expect(r.live['task:t1']).toBe(1)
    r.presenter.dispose()
  })
})

describe('openSettingsOverGate section change on Settings', () => {
  it('publishes the new section when already on ordinary Settings', async () => {
    const r = await rig()
    r.presenter.navigate('settings')
    expect(r.presenter.getState().settingsSection).toBe('general')
    r.presenter.openSettingsOverGate('harnesses')
    expect(r.presenter.getState().settingsSection).toBe('harnesses')
    expect(r.presenter.getState().route).toBe('settings')
    r.presenter.dispose()
  })
})

describe('Settings over a runtime gate (Design 461e10c)', () => {
  it('opens over an install-required gate and keeps the underlying route', async () => {
    const r = await rig(INSTALL)
    r.presenter.navigate('settings')
    const state = r.presenter.getState()
    expect(state.settingsOverGate).toBe(true)
    expect(state.route).toBe('new-task')
    r.presenter.dispose()
  })

  it('reads nothing behind the gate while Settings is open', async () => {
    const r = await rig(INSTALL)
    r.presenter.openSettingsOverGate('general')
    r.presenter.selectSettingsSection('harnesses')
    await flushMicrotasks()
    expect(r.presenter.getState().settingsSection).toBe('harnesses')
    expect(r.live.harnesses ?? 0).toBe(0)
    expect(r.live.settingsGeneral ?? 0).toBe(0)
    r.presenter.dispose()
  })

  it('keeps the overlay while the gate moves between approved rows', async () => {
    const r = await rig(INSTALL)
    r.presenter.openSettingsOverGate('general')
    r.gate(INSTALLING)
    await flushMicrotasks()
    expect(r.presenter.getState().settingsOverGate).toBe(true)
    r.presenter.dispose()
  })

  it('clears the overlay when the gate turns to a deferred state', async () => {
    const r = await rig(INSTALL)
    r.presenter.openSettingsOverGate('general')
    r.gate(REFUSED)
    await flushMicrotasks()
    expect(r.presenter.getState().settingsOverGate).toBe(false)
    r.presenter.dispose()
  })

  it('closes back to the gate from any other route', async () => {
    const r = await rig(INSTALL)
    r.presenter.openSettingsOverGate('general')
    r.presenter.navigate('workflows')
    const state = r.presenter.getState()
    expect(state.settingsOverGate).toBe(false)
    expect(state.route).toBe('new-task')
    r.presenter.dispose()
  })

  it('becomes ordinary Settings when the runtime goes ready', async () => {
    const r = await rig(INSTALL)
    r.presenter.openSettingsOverGate('general')
    r.gate(READY)
    await flushMicrotasks()
    const state = r.presenter.getState()
    expect(state.settingsOverGate).toBe(false)
    expect(state.route).toBe('settings')
    r.presenter.dispose()
  })

  it('stays over the store gate when the runtime goes ready into a refusal', async () => {
    const r = await rig(INSTALL)
    r.presenter.openSettingsOverGate('general')
    r.gate(READY)
    r.store(incompatible)
    await flushMicrotasks()
    const state = r.presenter.getState()
    expect(state.taskStore.retainedRefusal).not.toBeNull()
    expect(state.settingsOverGate).toBe(true)
    expect(state.route).toBe('new-task')
    r.presenter.dispose()
  })

  it('does not inspect the task store behind a runtime gate', async () => {
    const r = await rig(INSTALL)
    r.presenter.openSettingsOverGate('general')
    r.presenter.inspectTaskStore()
    expect(r.presenter.getState().taskStore.inspectInFlight).toBe(false)
    r.presenter.dispose()
  })
})
